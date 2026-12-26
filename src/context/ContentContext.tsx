import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  birthdayContent as defaultContent,
  BirthdayContent,
  LittleReason,
  MemoryPhoto,
  UsPhotoSlot,
} from '../data/birthdayContent';

const DRAFT_STORAGE_KEY = 'seema-birthday-text-draft-v1';

interface StoredDraftPayload {
  savedAt: string;
  content: BirthdayContent;
}

export interface ImportResult {
  ok: boolean;
  message: string;
}

interface ContentContextValue {
  content: BirthdayContent;
  defaultContent: BirthdayContent;
  hasDraft: boolean;
  hasUnsavedChanges: boolean;
  lastSavedAt: string | null;
  updateContent: (updater: BirthdayContent | ((prev: BirthdayContent) => BirthdayContent)) => void;
  saveDraft: (override?: BirthdayContent) => void;
  restoreOriginal: () => void;
  importContentFromJson: (rawJson: string) => ImportResult;
  getExportJson: (override?: BirthdayContent) => string;
}

const ContentContext = createContext<ContentContextValue | null>(null);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function pickString(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function mergeSection<T extends Record<string, unknown>>(
  base: T,
  override: unknown
): T {
  if (!isPlainObject(override)) return { ...base };
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(base)) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (typeof baseVal === 'string') {
      result[key] = pickString(overrideVal, baseVal);
    } else if (typeof baseVal === 'number') {
      result[key] =
        typeof overrideVal === 'number' && Number.isFinite(overrideVal)
          ? overrideVal
          : baseVal;
    } else if (Array.isArray(baseVal)) {
      result[key] = baseVal;
    } else if (isPlainObject(baseVal)) {
      result[key] = mergeSection(baseVal, overrideVal);
    }
  }
  return result as T;
}

function cloneContent(src: BirthdayContent): BirthdayContent {
  return JSON.parse(JSON.stringify(src)) as BirthdayContent;
}

/**
 * Safely merges saved/imported JSON into the source birthdayContent structure
 * while preserving photo paths (when blank/omitted), frame styles, tilts, and candle count.
 */
function mergeBirthdayContent(raw: unknown): BirthdayContent {
  if (!isPlainObject(raw)) {
    return cloneContent(defaultContent);
  }

  // Accept either `{ content: { ... } }` export envelope or direct content object
  const source = isPlainObject(raw.content) ? raw.content : raw;

  const memoriesRaw = Array.isArray(source.memories) ? source.memories : [];
  const memories: MemoryPhoto[] = defaultContent.memories.map((baseItem, idx) => {
    const match =
      memoriesRaw.find((entry) => isPlainObject(entry) && entry.id === baseItem.id) ??
      memoriesRaw[idx];
    if (!isPlainObject(match)) return { ...baseItem };
    return {
      ...baseItem,
      dateLabel: pickString(match.dateLabel, baseItem.dateLabel),
      caption: pickString(match.caption, baseItem.caption),
      story: pickString(match.story, baseItem.story),
      alt: pickString(match.alt, baseItem.alt),
      image:
        typeof match.image === 'string' && match.image.trim() !== ''
          ? match.image
          : baseItem.image,
    };
  });

  const reasonsRaw = Array.isArray(source.reasons) ? source.reasons : [];
  const reasons: LittleReason[] = defaultContent.reasons.map((baseItem, idx) => {
    const match =
      reasonsRaw.find((entry) => isPlainObject(entry) && entry.id === baseItem.id) ??
      reasonsRaw[idx];
    if (!isPlainObject(match)) return { ...baseItem };
    return {
      ...baseItem,
      number: pickString(match.number, baseItem.number),
      title: pickString(match.title, baseItem.title),
      message: pickString(match.message, baseItem.message),
    };
  });

  const letterSource = isPlainObject(source.letter) ? source.letter : {};
  const letterParagraphs = Array.isArray(letterSource.paragraphs)
    ? letterSource.paragraphs.filter((p): p is string => typeof p === 'string')
    : [...defaultContent.letter.paragraphs];

  const usSource = isPlainObject(source.littlePlaceUs) ? source.littlePlaceUs : {};
  const usPhotosRaw = Array.isArray(usSource.photos) ? usSource.photos : [];
  const usPhotos: UsPhotoSlot[] = defaultContent.littlePlaceUs.photos.map(
    (baseSlot, idx) => {
      const match =
        usPhotosRaw.find((entry) => isPlainObject(entry) && entry.id === baseSlot.id) ??
        usPhotosRaw[idx];
      if (!isPlainObject(match)) return { ...baseSlot };
      return {
        ...baseSlot,
        number: pickString(match.number, baseSlot.number),
        caption: pickString(match.caption, baseSlot.caption),
        note: pickString(match.note, baseSlot.note),
        alt: pickString(match.alt, baseSlot.alt),
        stamp: pickString(match.stamp, baseSlot.stamp ?? ''),
        image: typeof match.image === 'string' ? match.image : baseSlot.image,
      };
    }
  );

  return {
    recipientName: pickString(source.recipientName, defaultContent.recipientName),
    senderSignature: pickString(source.senderSignature, defaultContent.senderSignature),
    brandTitle: pickString(source.brandTitle, defaultContent.brandTitle),
    navigation: mergeSection(defaultContent.navigation, source.navigation),
    landing: mergeSection(defaultContent.landing, source.landing),
    celebration: {
      ...mergeSection(defaultContent.celebration, source.celebration),
      candleCount: defaultContent.celebration.candleCount,
    },
    memoriesIntro: mergeSection(defaultContent.memoriesIntro, source.memoriesIntro),
    memories,
    reasonsIntro: mergeSection(defaultContent.reasonsIntro, source.reasonsIntro),
    reasons,
    letterIntro: mergeSection(defaultContent.letterIntro, source.letterIntro),
    letter: {
      date: pickString(letterSource.date, defaultContent.letter.date),
      stampText: pickString(letterSource.stampText, defaultContent.letter.stampText),
      salutation: pickString(letterSource.salutation, defaultContent.letter.salutation),
      paragraphs: letterParagraphs,
      closing: pickString(letterSource.closing, defaultContent.letter.closing),
      signature: pickString(letterSource.signature, defaultContent.letter.signature),
    },
    final: {
      ...mergeSection(defaultContent.final, source.final),
      footerLinks: mergeSection(
        defaultContent.final.footerLinks,
        isPlainObject(source.final) ? source.final.footerLinks : undefined
      ),
    },
    littlePlaceUs: {
      ...mergeSection(defaultContent.littlePlaceUs, usSource),
      photos: usPhotos,
    },
  };
}

function readInitialDraft(): {
  content: BirthdayContent;
  hasDraft: boolean;
  lastSavedAt: string | null;
} {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return {
        content: cloneContent(defaultContent),
        hasDraft: false,
        lastSavedAt: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredDraftPayload>;
    const merged = mergeBirthdayContent(parsed.content ?? parsed);
    return {
      content: merged,
      hasDraft: true,
      lastSavedAt: typeof parsed.savedAt === 'string' ? parsed.savedAt : null,
    };
  } catch {
    return {
      content: cloneContent(defaultContent),
      hasDraft: false,
      lastSavedAt: null,
    };
  }
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const initial = useMemo(() => readInitialDraft(), []);
  const [content, setContent] = useState<BirthdayContent>(initial.content);
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(initial.content)
  );
  const [hasDraft, setHasDraft] = useState<boolean>(initial.hasDraft);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(initial.lastSavedAt);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(content) !== savedSnapshot,
    [content, savedSnapshot]
  );

  const updateContent = useCallback(
    (updater: BirthdayContent | ((prev: BirthdayContent) => BirthdayContent)) => {
      setContent((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    },
    []
  );

  const saveDraft = useCallback(
    (override?: BirthdayContent) => {
      const target = override ?? content;
      const savedAt = new Date().toISOString();
      const payload: StoredDraftPayload = { savedAt, content: target };
      try {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
        setContent(target);
        setSavedSnapshot(JSON.stringify(target));
        setHasDraft(true);
        setLastSavedAt(savedAt);
      } catch {
        // Keep in-memory edits even if browser storage is blocked
        setContent(target);
      }
    },
    [content]
  );

  const restoreOriginal = useCallback(() => {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    const fresh = cloneContent(defaultContent);
    setContent(fresh);
    setSavedSnapshot(JSON.stringify(fresh));
    setHasDraft(false);
    setLastSavedAt(null);
  }, []);

  const getExportJson = useCallback(
    (override?: BirthdayContent) => {
      const target = override ?? content;
      const exportPayload = {
        format: 'seema-birthday-content',
        exportedAt: new Date().toISOString(),
        note: 'Apply these finalized texts to src/data/birthdayContent.ts before committing and redeploying on Render.',
        content: target,
      };
      return JSON.stringify(exportPayload, null, 2);
    },
    [content]
  );

  const importContentFromJson = useCallback((rawJson: string): ImportResult => {
    try {
      const parsed = JSON.parse(rawJson) as unknown;
      if (!isPlainObject(parsed)) {
        return {
          ok: false,
          message: 'The imported JSON must be a valid object.',
        };
      }
      const merged = mergeBirthdayContent(parsed);
      const savedAt = new Date().toISOString();
      const payload: StoredDraftPayload = { savedAt, content: merged };
      try {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage write errors
      }
      setContent(merged);
      setSavedSnapshot(JSON.stringify(merged));
      setHasDraft(true);
      setLastSavedAt(savedAt);
      return {
        ok: true,
        message: 'Changes imported and saved as your draft across all seven screens.',
      };
    } catch {
      return {
        ok: false,
        message: 'Could not read that JSON. Please check for missing commas or quotes.',
      };
    }
  }, []);

  const value = useMemo<ContentContextValue>(
    () => ({
      content,
      defaultContent,
      hasDraft,
      hasUnsavedChanges,
      lastSavedAt,
      updateContent,
      saveDraft,
      restoreOriginal,
      importContentFromJson,
      getExportJson,
    }),
    [
      content,
      hasDraft,
      hasUnsavedChanges,
      lastSavedAt,
      updateContent,
      saveDraft,
      restoreOriginal,
      importContentFromJson,
      getExportJson,
    ]
  );

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  );
};

export function useBirthdayContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useBirthdayContent must be used inside ContentProvider');
  }
  return ctx;
}
