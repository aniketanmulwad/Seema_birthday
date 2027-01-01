import React, { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { AmbientOverlay } from './AmbientOverlay';
import { PasswordGate } from './PasswordGate';
import type { BirthdayContent } from '../data/birthdayContent';

type AuthenticatedComponent = React.ComponentType<{
  initialContent: BirthdayContent;
  onLock: () => void;
}>;

export const AuthGate: React.FC = () => {
  const [status, setStatus] = useState<'checking' | 'locked' | 'loading' | 'unlocked'>(
    'checking'
  );
  const [configured, setConfigured] = useState(true);
  const [content, setContent] = useState<BirthdayContent | null>(null);
  const [LoadedApp, setLoadedApp] = useState<AuthenticatedComponent | null>(null);

  const loadProtectedExperience = useCallback(async (): Promise<boolean> => {
    setStatus('loading');
    try {
      const [contentRes, appModule] = await Promise.all([
        fetch('/api/content', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        }),
        import('../AuthenticatedApp'),
      ]);

      if (!contentRes.ok) {
        setContent(null);
        setLoadedApp(null);
        setStatus('locked');
        return false;
      }

      const payload = (await contentRes.json()) as { content: BirthdayContent };
      setContent(payload.content);
      setLoadedApp(() => appModule.default);
      setStatus('unlocked');
      return true;
    } catch {
      setContent(null);
      setLoadedApp(null);
      setStatus('locked');
      return false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/status', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!active) return;
        if (!res.ok) {
          setStatus('locked');
          return;
        }
        const payload = (await res.json()) as {
          authenticated?: boolean;
          configured?: boolean;
        };
        setConfigured(Boolean(payload.configured));
        if (payload.authenticated) {
          await loadProtectedExperience();
        } else {
          setStatus('locked');
        }
      } catch {
        if (active) setStatus('locked');
      }
    };
    void checkAuth();
    return () => {
      active = false;
    };
  }, [loadProtectedExperience]);

  const handleLock = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-Requested-With': 'fetch',
        },
      });
    } catch {
      // Clear local authenticated view even if network drops
    }
    setContent(null);
    setLoadedApp(null);
    setStatus('locked');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (status === 'unlocked' && LoadedApp && content) {
    return <LoadedApp initialContent={content} onLock={handleLock} />;
  }

  if (status === 'locked') {
    return (
      <PasswordGate
        configured={configured}
        onUnlockSuccess={async () => {
          await loadProtectedExperience();
        }}
      />
    );
  }

  // Soft minimal loading state while verifying cookie or loading protected bundle
  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-x-clip px-6 text-[#3a1d27]">
      <AmbientOverlay mode="soft" />
      <div className="relative z-10 flex flex-col items-center gap-3 text-center">
        <Heart
          className="h-7 w-7 animate-pulse fill-[#e78ea9] text-[#c95376]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="font-serif text-[22px] italic text-[#6b4250]">
          {status === 'loading' ? 'Opening our little world…' : 'Just a moment…'}
        </p>
      </div>
    </div>
  );
};
