import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type {
  BirthdayContent,
  LittleReason,
  MemoryPhoto,
  UsGalleryFrameSize,
  UsLetterBlock,
  UsLetterBlockPosition,
  UsMemoryChapter,
  UsMemoryPhoto,
  WishItem,
} from '../data/birthdayContent';

const DRAFT_STORAGE_KEY = 'seema-birthday-text-draft-v1';
const CONTENT_BASE_VERSION = '2026-12-31T03:11:08.941Z';

interface StoredDraftPayload {
  savedAt: string;
  baseVersion?: string;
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
function mergeBirthdayContent(
  raw: unknown,
  defaultContent: BirthdayContent
): BirthdayContent {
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

  const wishesSource = isPlainObject(source.threeWishes) ? source.threeWishes : {};
  const wishesRaw = Array.isArray(wishesSource.wishes) ? wishesSource.wishes : [];
  const wishes: WishItem[] = defaultContent.threeWishes.wishes.map((baseWish, idx) => {
    const match =
      wishesRaw.find((entry) => isPlainObject(entry) && entry.id === baseWish.id) ??
      wishesRaw[idx];
    if (!isPlainObject(match)) return { ...baseWish };
    const validIcons: WishItem['icon'][] = ['sparkles', 'heart', 'star'];
    const icon = validIcons.includes(match.icon as WishItem['icon'])
      ? (match.icon as WishItem['icon'])
      : baseWish.icon;
    return {
      id: baseWish.id,
      number: pickString(match.number, baseWish.number),
      icon,
      title: pickString(match.title, baseWish.title),
      description: pickString(match.description, baseWish.description),
    };
  });

  const usSource = isPlainObject(source.littlePlaceUs) ? source.littlePlaceUs : {};

  const validPositions: UsLetterBlockPosition[] = ['left', 'right', 'center', 'full'];
  const letterBlocksRaw = Array.isArray(usSource.letterBlocks)
    ? usSource.letterBlocks
    : null;
  const letterBlocks: UsLetterBlock[] =
    letterBlocksRaw && letterBlocksRaw.length > 0
      ? letterBlocksRaw
          .filter((entry): entry is Record<string, unknown> => isPlainObject(entry))
          .map((entry, idx) => {
            const fallback = defaultContent.littlePlaceUs.letterBlocks[idx];
            const pos = validPositions.includes(entry.position as UsLetterBlockPosition)
              ? (entry.position as UsLetterBlockPosition)
              : fallback?.position ?? 'center';
            return {
              id: pickString(entry.id, fallback?.id ?? `letter-${idx + 1}`),
              image: pickString(entry.image, fallback?.image ?? ''),
              alt: pickString(entry.alt, fallback?.alt ?? ''),
              caption: pickString(entry.caption, fallback?.caption ?? ''),
              position: pos,
              label: pickString(entry.label, fallback?.label ?? ''),
              text: pickString(entry.text, fallback?.text ?? ''),
            };
          })
      : defaultContent.littlePlaceUs.letterBlocks.map((b) => ({ ...b }));

  const validSizes: UsGalleryFrameSize[] = ['wide', 'portrait', 'square', 'compact'];
  const usMemoriesRaw = Array.isArray(usSource.memories) ? usSource.memories : [];
  const usMemories: UsMemoryChapter[] = defaultContent.littlePlaceUs.memories.map(
    (baseChapter, idx) => {
      const match =
        usMemoriesRaw.find((entry) => isPlainObject(entry) && entry.id === baseChapter.id) ??
        usMemoriesRaw[idx];
      if (!isPlainObject(match)) {
        return {
          ...baseChapter,
          photos: baseChapter.photos.map((p) => ({ ...p })),
        };
      }
      const LEGACY_PHOTOS: Record<
        string,
        Record<string, { image: string; alt: string }>
      > = {
        'memory-01': {
          'm1-p1': {
            image: '/src/assets/images/memory_fairy_lights_1798264727247.jpg',
            alt: 'Warm golden fairy lights glowing softly at twilight',
          },
          'm1-p2': { image: '', alt: 'Memory 1 portrait photo slot' },
          'm1-p3': { image: '', alt: 'Memory 1 square photo slot' },
          'm1-p4': { image: '', alt: 'Memory 1 compact photo slot' },
        },
        'memory-02': {
          'm2-p1': {
            image: '/src/assets/images/memory_golden_picnic_1798264726546.jpg',
            alt: 'Soft afternoon picnic blanket bathed in golden hour sunlight',
          },
          'm2-p2': { image: '', alt: 'Memory 2 square photo slot' },
          'm2-p3': { image: '', alt: 'Memory 2 square photo slot' },
          'm2-p4': { image: '', alt: 'Memory 2 portrait photo slot' },
        },
      };
      const matchPhotosRaw = Array.isArray(match.photos) ? match.photos : [];
      const photos: UsMemoryPhoto[] = baseChapter.photos.map((basePhoto, pIdx) => {
        const p =
          matchPhotosRaw.find((entry) => isPlainObject(entry) && entry.id === basePhoto.id) ??
          matchPhotosRaw[pIdx];
        if (!isPlainObject(p)) return { ...basePhoto };
        const legacyPhoto = LEGACY_PHOTOS[baseChapter.id]?.[basePhoto.id];
        const rawImage = pickString(p.image, basePhoto.image);
        const rawAlt = pickString(p.alt, basePhoto.alt);
        const isLegacyPhoto =
          legacyPhoto !== undefined && rawImage.trim() === legacyPhoto.image;
        const size = isLegacyPhoto
          ? basePhoto.size
          : validSizes.includes(p.size as UsGalleryFrameSize)
            ? (p.size as UsGalleryFrameSize)
            : basePhoto.size;
        return {
          id: basePhoto.id,
          image: isLegacyPhoto ? basePhoto.image : rawImage,
          alt:
            isLegacyPhoto || (legacyPhoto && rawAlt.trim() === legacyPhoto.alt)
              ? basePhoto.alt
              : rawAlt,
          caption: pickString(p.caption, basePhoto.caption),
          note: pickString(p.note, basePhoto.note),
          size,
          position: isLegacyPhoto
            ? basePhoto.position
            : pickString(p.position, basePhoto.position ?? '50% 50%'),
          stamp: pickString(p.stamp, basePhoto.stamp ?? ''),
        };
      });

      const LEGACY_DEFAULT_COVERS: Record<string, { image: string; alt: string }> = {
        'memory-01': {
          image: '/src/assets/images/memory_fairy_lights_1798264727247.jpg',
          alt: 'Warm golden fairy lights glowing softly at twilight',
        },
        'memory-02': {
          image: '/src/assets/images/memory_golden_picnic_1798264726546.jpg',
          alt: 'Soft afternoon picnic blanket bathed in golden hour sunlight',
        },
      };
      const legacy = LEGACY_DEFAULT_COVERS[baseChapter.id];
      const rawCoverImage = pickString(match.coverImage, baseChapter.coverImage);
      const rawCoverAlt = pickString(match.coverAlt, baseChapter.coverAlt);
      const isLegacyCover =
        legacy !== undefined && rawCoverImage.trim() === legacy.image;

      return {
        id: baseChapter.id,
        number: pickString(match.number, baseChapter.number),
        title: pickString(match.title, baseChapter.title),
        date: pickString(match.date, baseChapter.date),
        location: pickString(match.location, baseChapter.location),
        coverImage: isLegacyCover ? baseChapter.coverImage : rawCoverImage,
        coverAlt:
          isLegacyCover || (legacy && rawCoverAlt.trim() === legacy.alt)
            ? baseChapter.coverAlt
            : rawCoverAlt,
        coverPosition: isLegacyCover
          ? baseChapter.coverPosition
          : pickString(match.coverPosition, baseChapter.coverPosition ?? '50% 50%'),
        shortDescription: pickString(match.shortDescription, baseChapter.shortDescription),
        introStory: pickString(match.introStory, baseChapter.introStory),
        longStory: pickString(match.longStory, baseChapter.longStory),
        closingNote: pickString(match.closingNote, baseChapter.closingNote),
        photos,
      };
    }
  );

  return {
    recipientName: pickString(source.recipientName, defaultContent.recipientName),
    senderSignature: pickString(source.senderSignature, defaultContent.senderSignature),
    brandTitle: pickString(source.brandTitle, defaultContent.brandTitle),
    navigation: (() => {
      const mergedNav = mergeSection(defaultContent.navigation, source.navigation);
      return mergedNav.memories === 'Memories'
        ? { ...mergedNav, memories: defaultContent.navigation.memories }
        : mergedNav;
    })(),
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
      photo:
        typeof letterSource.photo === 'string' &&
        letterSource.photo.trim() !== '' &&
        letterSource.photo.trim() !== '/assets/aistudio/IMG-20261212-WA0014_8375d166.jpg'
          ? letterSource.photo
          : defaultContent.letter.photo,
      photoAlt:
        typeof letterSource.photo === 'string' &&
        letterSource.photo.trim() === '/assets/aistudio/IMG-20261212-WA0014_8375d166.jpg'
          ? defaultContent.letter.photoAlt
          : pickString(letterSource.photoAlt, defaultContent.letter.photoAlt),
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
    threeWishes: {
      ...mergeSection(defaultContent.threeWishes, wishesSource),
      lampImage:
        typeof wishesSource.lampImage === 'string' && wishesSource.lampImage.trim() !== ''
          ? wishesSource.lampImage
          : defaultContent.threeWishes.lampImage,
      genieImage:
        typeof wishesSource.genieImage === 'string' && wishesSource.genieImage.trim() !== ''
          ? wishesSource.genieImage
          : defaultContent.threeWishes.genieImage,
      wishes,
    },
    littlePlaceUs: {
      ...mergeSection(defaultContent.littlePlaceUs, usSource),
      letterPhoto: (() => {
        const lpSource = isPlainObject(usSource.letterPhoto) ? usSource.letterPhoto : {};
        const legacyCoffeeImage = '/src/assets/images/memory_coffee_morning_1798264727334.jpg';
        const legacyCoffeeAlt =
          'Two warm coffee cups resting beside soft blush flowers on a wooden table';
        const rawImage =
          typeof lpSource.image === 'string' ? lpSource.image.trim() : '';
        const useDefaultImage = rawImage === '' || rawImage === legacyCoffeeImage;
        const rawAlt = typeof lpSource.alt === 'string' ? lpSource.alt.trim() : '';
        const useDefaultAlt = useDefaultImage && (rawAlt === '' || rawAlt === legacyCoffeeAlt);
        return {
          image: useDefaultImage
            ? defaultContent.littlePlaceUs.letterPhoto.image
            : lpSource.image as string,
          alt: useDefaultAlt
            ? defaultContent.littlePlaceUs.letterPhoto.alt
            : pickString(lpSource.alt, defaultContent.littlePlaceUs.letterPhoto.alt),
          caption: pickString(
            lpSource.caption,
            defaultContent.littlePlaceUs.letterPhoto.caption
          ),
        };
      })(),
      letterBlocks,
      memories: usMemories,
    },
  };
}

function readInitialDraft(defaultContent: BirthdayContent): {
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
    const savedAt = typeof parsed.savedAt === 'string' ? parsed.savedAt : null;
    const isStalePreDeployDraft =
      parsed.baseVersion !== CONTENT_BASE_VERSION &&
      (!savedAt || savedAt < CONTENT_BASE_VERSION);
    if (isStalePreDeployDraft) {
      return {
        content: cloneContent(defaultContent),
        hasDraft: false,
        lastSavedAt: null,
      };
    }
    const merged = mergeBirthdayContent(parsed.content ?? parsed, defaultContent);
    return {
      content: merged,
      hasDraft: true,
      lastSavedAt: savedAt,
    };
  } catch {
    return {
      content: cloneContent(defaultContent),
      hasDraft: false,
      lastSavedAt: null,
    };
  }
}

export const ContentProvider: React.FC<{
  defaultContent: BirthdayContent;
  children: React.ReactNode;
}> = ({ defaultContent, children }) => {
  const initial = useMemo(() => readInitialDraft(defaultContent), [defaultContent]);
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
      const payload: StoredDraftPayload = {
        savedAt,
        baseVersion: CONTENT_BASE_VERSION,
        content: target,
      };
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
  }, [defaultContent]);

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
      const merged = mergeBirthdayContent(parsed, defaultContent);
      const savedAt = new Date().toISOString();
      const payload: StoredDraftPayload = {
        savedAt,
        baseVersion: CONTENT_BASE_VERSION,
        content: merged,
      };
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
        message: 'Changes imported and saved as your draft across all eight screens.',
      };
    } catch {
      return {
        ok: false,
        message: 'Could not read that JSON. Please check for missing commas or quotes.',
      };
    }
  }, [defaultContent]);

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
      defaultContent,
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
