import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { birthdayContent } from './src/data/birthdayContent.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
const HOST = '0.0.0.0';
const DIST_DIR = path.resolve(__dirname, 'dist');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const SRC_ASSETS_DIR = path.resolve(__dirname, 'src', 'assets');
const DIST_SRC_ASSETS_DIR = path.resolve(DIST_DIR, 'src', 'assets');

// Treat `npm run dev` or explicit NODE_ENV=development as dev mode (Vite middleware).
// Production (Render / `npm run start` / NODE_ENV=production) serves built dist/ assets.
const IS_DEV =
  process.env.NODE_ENV === 'development' ||
  (process.env.npm_lifecycle_event === 'dev' &&
    process.env.NODE_ENV !== 'production');

// Session configuration (defaults to 24 hours; bounded to 1–720 hours).
const rawTtlHours = Number.parseFloat(process.env.SESSION_TTL_HOURS ?? '24');
const SESSION_TTL_HOURS =
  Number.isFinite(rawTtlHours) && rawTtlHours >= 1 && rawTtlHours <= 720
    ? rawTtlHours
    : 24;
const SESSION_TTL_MS = Math.round(SESSION_TTL_HOURS * 60 * 60 * 1000);
const SESSION_MAX_AGE_SECONDS = Math.round(SESSION_TTL_MS / 1000);

const SESSION_COOKIE_NAME = 'seema_session';
const MAX_SESSIONS = 1000;

// Rate-limiting configuration for password attempts.
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_PER_IP = 5;
const MAX_FAILED_GLOBAL = 40;
const MIN_FAILED_DELAY_MS = 260;

// Ephemeral fallback ensures session signing works securely even if SESSION_SECRET is omitted.
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

// Per-process salt for constant-time scrypt password verification.
const PASSWORD_SALT = crypto.randomBytes(16);
let cachedPasswordRaw: string | null = null;
let cachedPasswordHash: Buffer | null = null;
let cachedPasswordFingerprint: string | null = null;

interface SessionRecord {
  createdAt: number;
  expiresAt: number;
  lastSeenAt: number;
  passwordFingerprint: string;
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const sessions = new Map<string, SessionRecord>();
const ipRateLimits = new Map<string, RateLimitRecord>();
let globalRateLimit: RateLimitRecord = {
  count: 0,
  resetAt: Date.now() + RATE_LIMIT_WINDOW_MS,
};

function getConfiguredPassword(): string | null {
  const raw = process.env.SITE_PASSWORD;
  if (typeof raw !== 'string' || raw.length === 0) {
    return null;
  }
  return raw;
}

function getPasswordCredentials(): {
  hash: Buffer;
  fingerprint: string;
} | null {
  const configured = getConfiguredPassword();
  if (configured === null) {
    return null;
  }
  if (
    cachedPasswordRaw !== configured ||
    cachedPasswordHash === null ||
    cachedPasswordFingerprint === null
  ) {
    cachedPasswordRaw = configured;
    cachedPasswordHash = crypto.scryptSync(configured, PASSWORD_SALT, 32);
    cachedPasswordFingerprint = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(configured)
      .digest('hex');
  }
  return {
    hash: cachedPasswordHash,
    fingerprint: cachedPasswordFingerprint,
  };
}

function verifyPassword(candidate: string): boolean {
  const creds = getPasswordCredentials();
  if (!creds) return false;
  const candidateHash = crypto.scryptSync(candidate, PASSWORD_SALT, 32);
  if (candidateHash.length !== creds.hash.length) return false;
  return crypto.timingSafeEqual(candidateHash, creds.hash);
}

function hashSessionToken(token: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(token)
    .digest('hex');
}

function parseCookies(headerValue: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!headerValue) return cookies;
  for (const part of headerValue.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const rawVal = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

function getSessionFromRequest(
  req: Request
): { tokenHash: string; record: SessionRecord } | null {
  const creds = getPasswordCredentials();
  if (!creds) return null;

  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken || rawToken.length < 32 || rawToken.length > 128) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const record = sessions.get(tokenHash);
  if (!record) return null;

  const now = Date.now();
  if (
    record.expiresAt <= now ||
    record.passwordFingerprint !== creds.fingerprint
  ) {
    sessions.delete(tokenHash);
    return null;
  }

  record.lastSeenAt = now;
  return { tokenHash, record };
}

function createSession(): { token: string; expiresAt: number } {
  const creds = getPasswordCredentials();
  if (!creds) {
    throw new Error('SITE_PASSWORD is not configured');
  }

  // Enforce bounded session map size by evicting expired/oldest entries.
  const now = Date.now();
  if (sessions.size >= MAX_SESSIONS) {
    for (const [key, val] of sessions.entries()) {
      if (val.expiresAt <= now) {
        sessions.delete(key);
      }
    }
    if (sessions.size >= MAX_SESSIONS) {
      const oldestKey = sessions.keys().next().value;
      if (oldestKey) sessions.delete(oldestKey);
    }
  }

  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashSessionToken(token);
  const expiresAt = now + SESSION_TTL_MS;
  sessions.set(tokenHash, {
    createdAt: now,
    expiresAt,
    lastSeenAt: now,
    passwordFingerprint: creds.fingerprint,
  });
  return { token, expiresAt };
}

function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === 'https' || req.secure) {
    return true;
  }
  const host = (req.get('x-forwarded-host') || req.get('host') || '')
    .split(',')[0]
    ?.trim()
    .toLowerCase();
  const isLocalHost =
    host.startsWith('localhost') ||
    host.startsWith('127.0.0.1') ||
    host.startsWith('[::1]');
  return !isLocalHost && process.env.NODE_ENV === 'production';
}

function buildSessionCookieHeader(
  req: Request,
  token: string,
  maxAgeSeconds: number
): string {
  const encoded = encodeURIComponent(token);
  const base = `${SESSION_COOKIE_NAME}=${encoded}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly`;
  if (isHttpsRequest(req)) {
    return `${base}; Secure; SameSite=None; Partitioned`;
  }
  return `${base}; SameSite=Lax`;
}

function clearSessionCookie(req: Request, res: Response): void {
  res.setHeader('Set-Cookie', buildSessionCookieHeader(req, '', 0));
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  res.setHeader(
    'Set-Cookie',
    buildSessionCookieHeader(req, token, SESSION_MAX_AGE_SECONDS)
  );
}

function hasValidCsrfOrigin(req: Request): boolean {
  // Custom request header added by our client fetch calls blocks simple cross-site form posts.
  if (req.get('x-requested-with') === 'fetch') {
    const originHeader = req.get('origin');
    if (!originHeader) return true;
    try {
      const originHost = new URL(originHeader).host.toLowerCase();
      const requestHost = (req.get('x-forwarded-host') || req.get('host') || '')
        .split(',')[0]
        ?.trim()
        .toLowerCase();
      if (requestHost && originHost === requestHost) {
        return true;
      }
      if (process.env.APP_URL) {
        const appHost = new URL(process.env.APP_URL).host.toLowerCase();
        if (originHost === appHost) return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  const originHeader = req.get('origin');
  if (!originHeader) return false;
  try {
    const originHost = new URL(originHeader).host.toLowerCase();
    const requestHost = (req.get('x-forwarded-host') || req.get('host') || '')
      .split(',')[0]
      ?.trim()
      .toLowerCase();
    if (requestHost && originHost === requestHost) {
      return true;
    }
    if (process.env.APP_URL) {
      const appHost = new URL(process.env.APP_URL).host.toLowerCase();
      if (originHost === appHost) return true;
    }
  } catch {
    return false;
  }
  return false;
}

function getClientIp(req: Request): string {
  return (req.ip || req.socket.remoteAddress || 'unknown').slice(0, 128);
}

function checkRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  if (globalRateLimit.resetAt <= now) {
    globalRateLimit = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }
  if (globalRateLimit.count >= MAX_FAILED_GLOBAL) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((globalRateLimit.resetAt - now) / 1000)
      ),
    };
  }

  const record = ipRateLimits.get(ip);
  if (record && record.resetAt > now && record.count >= MAX_FAILED_PER_IP) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  if (globalRateLimit.resetAt <= now) {
    globalRateLimit = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
  }
  globalRateLimit.count += 1;

  const existing = ipRateLimits.get(ip);
  if (!existing || existing.resetAt <= now) {
    // Keep rate limit map bounded.
    if (ipRateLimits.size > 5000) {
      for (const [key, val] of ipRateLimits.entries()) {
        if (val.resetAt <= now) ipRateLimits.delete(key);
      }
      if (ipRateLimits.size > 5000) {
        const oldestKey = ipRateLimits.keys().next().value;
        if (oldestKey) ipRateLimits.delete(oldestKey);
      }
    }
    ipRateLimits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  ipRateLimits.delete(ip);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function safeNormalizeRequestPath(rawUrlPath: string): string | null {
  let decoded = rawUrlPath;
  try {
    // Decode up to two passes to block double-encoded traversal/bypass attempts.
    for (let i = 0; i < 2; i += 1) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch {
    return null;
  }
  if (decoded.includes('\0') || decoded.includes('\\')) {
    return null;
  }
  const normalized = path.posix.normalize(decoded);
  if (!normalized.startsWith('/') || normalized.includes('/../')) {
    return null;
  }
  return normalized;
}

function isProtectedAssetPath(normalizedPath: string, isDev: boolean): boolean {
  const lower = normalizedPath.toLowerCase();

  // Always protect private media, uploaded assets, JSON exports, and protected JS chunks.
  if (
    lower === '/photos' ||
    lower.startsWith('/photos/') ||
    lower === '/audio' ||
    lower.startsWith('/audio/') ||
    lower === '/assets/aistudio' ||
    lower.startsWith('/assets/aistudio/') ||
    lower === '/src/assets' ||
    lower.startsWith('/src/assets/') ||
    lower.startsWith('/assets/protected-')
  ) {
    return true;
  }

  // Block direct access to protected source modules in Vite dev mode too.
  if (isDev) {
    if (
      lower.startsWith('/src/data/') ||
      lower.startsWith('/src/components/screens/') ||
      lower.startsWith('/src/components/editor/') ||
      lower.startsWith('/src/context/') ||
      lower === '/src/app.tsx' ||
      lower === '/src/authenticatedapp.tsx' ||
      lower === '/src/utils/audiocontroller.ts' ||
      (lower.startsWith('/@fs/') &&
        (lower.includes('/src/data/') ||
          lower.includes('/src/assets/') ||
          lower.includes('/public/photos/') ||
          lower.includes('/public/audio/') ||
          lower.includes('/public/assets/aistudio/') ||
          lower.includes('/src/components/screens/') ||
          lower.includes('/src/components/editor/') ||
          lower.includes('/src/context/')))
    ) {
      return true;
    }
  }

  return false;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const session = getSessionFromRequest(req);
  if (!session) {
    res.setHeader('Cache-Control', 'private, no-store');
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

function sendProtectedStaticFile(
  baseDir: string,
  relativeSubPath: string,
  res: Response,
  next: NextFunction
): void {
  const cleanRelative = relativeSubPath.replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, cleanRelative);
  if (!resolved.startsWith(baseDir + path.sep)) {
    res.status(400).json({ error: 'Invalid path.' });
    return;
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    next();
    return;
  }
  res.setHeader('Cache-Control', 'private, max-age=300, must-revalidate');
  res.setHeader('Vary', 'Cookie');
  res.sendFile(resolved, (err) => {
    if (err && !res.headersSent) {
      next();
    }
  });
}

// Periodically purge expired sessions and rate limit records.
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, record] of sessions.entries()) {
    if (record.expiresAt <= now) sessions.delete(key);
  }
  for (const [key, record] of ipRateLimits.entries()) {
    if (record.resetAt <= now) ipRateLimits.delete(key);
  }
}, 10 * 60 * 1000);
cleanupTimer.unref();

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers (intentionally omits X-Frame-Options for preview iframe support).
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '4kb' }));

  // Lightweight health endpoint for Render (exposes no secrets or private content).
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ ok: true });
  });

  // Check current authentication status without leaking secrets.
  app.get('/api/auth/status', (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'Cookie');
    const configured = getConfiguredPassword() !== null;
    const authenticated = configured && getSessionFromRequest(req) !== null;
    res.status(200).json({ authenticated, configured });
  });

  // Real server-side password verification + session creation + rate limiting.
  app.post('/api/auth/login', async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'Cookie');

    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Request origin could not be verified.' });
      return;
    }

    if (getConfiguredPassword() === null) {
      res.status(503).json({
        configured: false,
        error:
          'This keepsake is not ready to unlock yet. Please configure SITE_PASSWORD in the server environment variables.',
      });
      return;
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSeconds));
      res.status(429).json({
        error: 'Too many tries right now. Please wait a few minutes and try again.',
        retryAfterSeconds: limit.retryAfterSeconds,
      });
      return;
    }

    const body = req.body as { password?: unknown } | undefined;
    const submitted = typeof body?.password === 'string' ? body.password : '';
    if (!submitted || submitted.length > 256) {
      recordFailedAttempt(ip);
      await sleep(MIN_FAILED_DELAY_MS);
      res.status(401).json({ error: 'That password did not match. Please try again.' });
      return;
    }

    const startedAt = Date.now();
    const isValid = verifyPassword(submitted);
    if (!isValid) {
      recordFailedAttempt(ip);
      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_FAILED_DELAY_MS) {
        await sleep(MIN_FAILED_DELAY_MS - elapsed);
      }
      res.status(401).json({ error: 'That password did not match. Please try again.' });
      return;
    }

    // Revoke any previous session token before issuing a fresh rotated session.
    const existing = getSessionFromRequest(req);
    if (existing) {
      sessions.delete(existing.tokenHash);
    }
    clearFailedAttempts(ip);

    const { token } = createSession();
    setSessionCookie(req, res, token);
    res.status(200).json({ ok: true, authenticated: true });
  });

  // Logout / Lock: revoke server session immediately and clear HTTP-only cookie.
  app.post('/api/auth/logout', (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'Cookie');

    if (!hasValidCsrfOrigin(req)) {
      res.status(403).json({ error: 'Request origin could not be verified.' });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[SESSION_COOKIE_NAME];
    if (rawToken) {
      sessions.delete(hashSessionToken(rawToken));
    }

    clearSessionCookie(req, res);
    res.status(200).json({ ok: true, authenticated: false });
  });

  // Protected birthday content API — never baked into unauthenticated frontend bundles.
  app.get('/api/content', requireAuth, (_req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Vary', 'Cookie');
    res.status(200).json({ content: birthdayContent });
  });

  // Return 404 for unknown API paths instead of falling back to index.html.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // Gate all protected media, uploaded JSON, protected source modules, and protected bundles.
  app.use((req, res, next) => {
    const normalizedPath = safeNormalizeRequestPath(req.path);
    if (normalizedPath === null) {
      res.status(400).json({ error: 'Invalid path.' });
      return;
    }

    if (isProtectedAssetPath(normalizedPath, IS_DEV)) {
      const session = getSessionFromRequest(req);
      if (!session) {
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('Vary', 'Cookie');
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      if (!IS_DEV) {
        res.setHeader('Cache-Control', 'private, max-age=300, must-revalidate');
        res.setHeader('Vary', 'Cookie');
      }
    }

    next();
  });

  if (IS_DEV) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Double-check protected static folders in dev so they always require a session.
    app.use('/photos', requireAuth, (req, res, next) => {
      sendProtectedStaticFile(path.join(PUBLIC_DIR, 'photos'), req.path, res, next);
    });
    app.use('/audio', requireAuth, (req, res, next) => {
      sendProtectedStaticFile(path.join(PUBLIC_DIR, 'audio'), req.path, res, next);
    });
    app.use('/assets/aistudio', requireAuth, (req, res, next) => {
      sendProtectedStaticFile(
        path.join(PUBLIC_DIR, 'assets', 'aistudio'),
        req.path,
        res,
        next
      );
    });
    app.use('/src/assets', requireAuth, (req, res, next) => {
      sendProtectedStaticFile(SRC_ASSETS_DIR, req.path, res, next);
    });

    app.use(vite.middlewares);
  } else {
    // Production: Serve ONLY explicitly allowed public shell assets without auth.
    // All private photos, audio, uploaded JSONs, and protected-*.js chunks already passed requireAuth above.
    app.use('/photos', requireAuth, (req, res, next) => {
      const distPhotos = path.join(DIST_DIR, 'photos');
      const base = fs.existsSync(distPhotos)
        ? distPhotos
        : path.join(PUBLIC_DIR, 'photos');
      sendProtectedStaticFile(base, req.path, res, next);
    });

    app.use('/audio', requireAuth, (req, res, next) => {
      const distAudio = path.join(DIST_DIR, 'audio');
      const base = fs.existsSync(distAudio)
        ? distAudio
        : path.join(PUBLIC_DIR, 'audio');
      sendProtectedStaticFile(base, req.path, res, next);
    });

    app.use('/assets/aistudio', requireAuth, (req, res, next) => {
      const distAiStudio = path.join(DIST_DIR, 'assets', 'aistudio');
      const base = fs.existsSync(distAiStudio)
        ? distAiStudio
        : path.join(PUBLIC_DIR, 'assets', 'aistudio');
      sendProtectedStaticFile(base, req.path, res, next);
    });

    app.use('/src/assets', requireAuth, (req, res, next) => {
      const base = fs.existsSync(DIST_SRC_ASSETS_DIR)
        ? DIST_SRC_ASSETS_DIR
        : SRC_ASSETS_DIR;
      sendProtectedStaticFile(base, req.path, res, next);
    });

    // Public Vite bundle assets (index-*.js, index-*.css). Any protected-*.js already passed requireAuth above.
    app.use(
      '/assets',
      express.static(path.join(DIST_DIR, 'assets'), {
        dotfiles: 'ignore',
        index: false,
        maxAge: '1d',
      })
    );

    // SPA shell fallback: only returns the minimal public HTML entry point (zero protected data).
    app.get('*', (req, res) => {
      const indexFile = path.join(DIST_DIR, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(503).send('Application build not found.');
        return;
      }
      // Never serve index.html for missing static asset URLs.
      const lowerPath = req.path.toLowerCase();
      if (
        lowerPath.startsWith('/photos/') ||
        lowerPath.startsWith('/audio/') ||
        lowerPath.startsWith('/assets/') ||
        lowerPath.startsWith('/src/')
      ) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(indexFile);
    });
  }

  app.listen(PORT, HOST, () => {
    const mode = IS_DEV ? 'development' : 'production';
    const configured = getConfiguredPassword() !== null;
    console.log(
      `Seema birthday server running on http://${HOST}:${PORT} (${mode}) — password configured: ${configured ? 'yes' : 'no'}`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
