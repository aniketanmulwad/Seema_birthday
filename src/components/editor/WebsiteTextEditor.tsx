import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Columns2,
  Copy,
  Download,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useBirthdayContent } from '../../context/ContentContext';
import { ScreenId } from '../../types';
import { TopNav } from '../TopNav';
import { CelebrationScreen } from '../screens/CelebrationScreen';
import { FinalScreen } from '../screens/FinalScreen';
import { LandingScreen } from '../screens/LandingScreen';
import { LetterScreen } from '../screens/LetterScreen';
import { LittlePlaceUsScreen } from '../screens/LittlePlaceUsScreen';
import { MemoriesScreen } from '../screens/MemoriesScreen';
import { ReasonsScreen } from '../screens/ReasonsScreen';
import { ThreeWishesScreen } from '../screens/ThreeWishesScreen';
import {
  countMatches,
  matchesField,
  normalizeQuery,
  SearchableTextEntry,
  SectionCard,
  SelectField,
  TextAreaField,
  TextField,
} from './editorFields';
import { UsMemoriesEditor } from './UsMemoriesEditor';

type SectionId =
  | 'global'
  | 'landing'
  | 'celebration'
  | 'memories'
  | 'reasons'
  | 'letter'
  | 'final'
  | 'wishes'
  | 'us';

type CategoryFilter = 'all' | SectionId;
type DesktopLayout = 'split' | 'editor' | 'preview';
type MobileTab = 'edit' | 'preview';

interface WebsiteTextEditorProps {
  currentScreen: ScreenId;
  onClose: () => void;
}

const PREVIEW_SCREENS: { id: ScreenId; shortLabel: string; title: string }[] = [
  { id: 'landing', shortLabel: '1', title: 'Welcome' },
  { id: 'celebration', shortLabel: '2', title: 'Cake' },
  { id: 'memories', shortLabel: '3', title: 'Gallery' },
  { id: 'reasons', shortLabel: '4', title: 'Reasons' },
  { id: 'letter', shortLabel: '5', title: 'Letter' },
  { id: 'final', shortLabel: '6', title: 'Finale' },
  { id: 'wishes', shortLabel: '7', title: 'Wishes' },
  { id: 'us', shortLabel: '8', title: 'Us' },
];

const CATEGORY_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'global', label: 'Global' },
  { id: 'landing', label: 'Welcome' },
  { id: 'celebration', label: 'Cake' },
  { id: 'memories', label: 'Gallery' },
  { id: 'reasons', label: 'Reasons' },
  { id: 'letter', label: 'Letter' },
  { id: 'final', label: 'Finale' },
  { id: 'wishes', label: 'Wishes' },
  { id: 'us', label: 'Us & Memories' },
];

const ALL_SECTIONS: SectionId[] = [
  'global',
  'landing',
  'celebration',
  'memories',
  'reasons',
  'letter',
  'final',
  'wishes',
  'us',
];

export const WebsiteTextEditor: React.FC<WebsiteTextEditorProps> = ({
  currentScreen,
  onClose,
}) => {
  const {
    content,
    hasDraft,
    hasUnsavedChanges,
    lastSavedAt,
    updateContent,
    saveDraft,
    restoreOriginal,
    importContentFromJson,
    getExportJson,
  } = useBirthdayContent();

  const [previewScreen, setPreviewScreen] = useState<ScreenId>(currentScreen);
  const [previewUsMemoryId, setPreviewUsMemoryId] = useState<string | null>(null);
  const [desktopLayout, setDesktopLayout] = useState<DesktopLayout>('split');
  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
    global: false,
    landing: currentScreen === 'landing',
    celebration: currentScreen === 'celebration',
    memories: currentScreen === 'memories',
    reasons: currentScreen === 'reasons',
    letter: currentScreen === 'letter',
    final: currentScreen === 'final',
    wishes: currentScreen === 'wishes',
    us: currentScreen === 'us',
  });

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [showRestoreConfirm, setShowRestoreConfirm] = useState(false);
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [importText, setImportText] = useState('');
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isSearching = normalizeQuery(searchQuery).length > 0;

  const sectionEntries = useMemo<Record<SectionId, SearchableTextEntry[]>>(
    () => ({
      global: [
        { label: 'Top Bar Brand Title', value: content.brandTitle, keywords: 'global nav' },
        { label: 'Recipient Name', value: content.recipientName, keywords: 'global name' },
        { label: 'Sender Signature (Meta)', value: content.senderSignature, keywords: 'global' },
        { label: 'Envelope Return Button', value: content.navigation.envelopeButtonLabel, keywords: 'nav button' },
        { label: 'Nav Link — Screen 2', value: content.navigation.celebration, keywords: 'nav celebration' },
        { label: 'Nav Link — Screen 3', value: content.navigation.memories, keywords: 'nav memories' },
        { label: 'Nav Link — Screen 4', value: content.navigation.reasons, keywords: 'nav reasons' },
        { label: 'Nav Link — Screen 5', value: content.navigation.letter, keywords: 'nav letter' },
        { label: 'Nav Link — Screen 6', value: content.navigation.final, keywords: 'nav finale' },
        { label: 'Nav Link — Three Wishes', value: content.navigation.wishes, keywords: 'nav wishes' },
        { label: 'Nav Link — Us ♡', value: content.navigation.us, keywords: 'nav us' },
      ],
      landing: [
        { label: 'Small Eyebrow Label', value: content.landing.eyebrow, keywords: 'welcome landing' },
        { label: 'Main Heading', value: content.landing.heading, keywords: 'welcome greeting' },
        { label: 'Subheading', value: content.landing.subtext, keywords: 'welcome subtitle' },
        { label: 'Envelope Card Note', value: content.landing.envelopeNote, keywords: 'welcome envelope' },
        { label: 'Envelope Card Tag', value: content.landing.envelopeTag, keywords: 'welcome envelope' },
        { label: 'Open Surprise Button', value: content.landing.buttonLabel, keywords: 'welcome button' },
        { label: 'Opening Animation Label', value: content.landing.openingLabel, keywords: 'welcome button' },
      ],
      celebration: [
        { label: 'Chapter Eyebrow', value: content.celebration.eyebrow, keywords: 'cake celebration' },
        { label: 'Main Heading', value: content.celebration.heading, keywords: 'cake birthday greeting' },
        { label: 'Subheading', value: content.celebration.subheading, keywords: 'cake subtitle' },
        { label: 'Initial Candle Instruction', value: content.celebration.hintIdle, keywords: 'cake candle hint' },
        { label: 'Hint (1 candle left)', value: content.celebration.hintRemainingSingle, keywords: 'cake candle' },
        { label: 'Hint (multiple candles left)', value: content.celebration.hintRemainingMultiple, keywords: 'cake candle' },
        { label: 'Wish Revealed Title', value: content.celebration.wishRevealedTitle, keywords: 'cake wish' },
        { label: 'Wish Revealed Birthday Message', value: content.celebration.wishRevealedBody, keywords: 'cake wish birthday message' },
        { label: 'Blow All Button', value: content.celebration.blowButtonLabel, keywords: 'cake button' },
        { label: 'Blowing Animation Text', value: content.celebration.blowingLabel, keywords: 'cake button' },
        { label: 'Blow Last Candle Button', value: content.celebration.blowRemainingSingle, keywords: 'cake button' },
        { label: 'Blow Remaining Button', value: content.celebration.blowRemainingMultiple, keywords: 'cake button' },
        { label: 'Relight Button', value: content.celebration.relightButtonLabel, keywords: 'cake button' },
        { label: 'Skip Button', value: content.celebration.skipButtonLabel, keywords: 'cake button' },
        { label: 'Next Screen Button', value: content.celebration.nextButtonLabel, keywords: 'cake button' },
      ],
      memories: [
        { label: 'Chapter Eyebrow', value: content.memoriesIntro.eyebrow, keywords: 'gallery polaroid' },
        { label: 'Main Heading', value: content.memoriesIntro.heading, keywords: 'gallery polaroid' },
        { label: 'Subheading', value: content.memoriesIntro.subheading, keywords: 'gallery polaroid' },
        { label: "Counter Word ('of')", value: content.memoriesIntro.counterOfLabel, keywords: 'gallery counter' },
        { label: 'Next Screen Button', value: content.memoriesIntro.nextButtonLabel, keywords: 'gallery button' },
        ...content.memories.flatMap((mem, idx) => [
          { label: `Polaroid ${idx + 1} Label`, value: mem.dateLabel, keywords: 'gallery photo date' },
          { label: `Polaroid ${idx + 1} Caption`, value: mem.caption, keywords: 'gallery photo caption' },
          { label: `Polaroid ${idx + 1} Story Note`, value: mem.story, keywords: 'gallery photo story' },
          { label: `Polaroid ${idx + 1} Alt Text`, value: mem.alt, keywords: 'gallery photo alt' },
        ]),
      ],
      reasons: [
        { label: 'Chapter Eyebrow', value: content.reasonsIntro.eyebrow, keywords: 'reasons heart' },
        { label: 'Main Heading', value: content.reasonsIntro.heading, keywords: 'reasons heart' },
        { label: 'Subheading', value: content.reasonsIntro.subheading, keywords: 'reasons heart' },
        { label: "Counter Word ('of')", value: content.reasonsIntro.counterOfLabel, keywords: 'reasons counter' },
        { label: "Counter Word ('opened')", value: content.reasonsIntro.counterOpenedLabel, keywords: 'reasons counter' },
        { label: 'Card Back Prefix', value: content.reasonsIntro.reasonCardPrefix, keywords: 'reasons back card' },
        { label: 'Tap to Open Hint', value: content.reasonsIntro.tapToOpenLabel, keywords: 'reasons front hint' },
        { label: 'Tap to Fold Hint', value: content.reasonsIntro.tapToFoldLabel, keywords: 'reasons back hint' },
        { label: 'Reveal All Button', value: content.reasonsIntro.revealAllLabel, keywords: 'reasons button' },
        { label: 'Fold All Button', value: content.reasonsIntro.foldAllLabel, keywords: 'reasons button' },
        { label: 'Next Screen Button', value: content.reasonsIntro.nextButtonLabel, keywords: 'reasons button' },
        ...content.reasons.flatMap((r, idx) => [
          { label: `Reason ${idx + 1} Number`, value: r.number, keywords: 'reason front card' },
          { label: `Reason ${idx + 1} Title`, value: r.title, keywords: 'reason front back title' },
          { label: `Reason ${idx + 1} Message`, value: r.message, keywords: 'reason back message' },
        ]),
      ],
      letter: [
        { label: 'Chapter Eyebrow', value: content.letterIntro.eyebrow, keywords: 'birthday letter' },
        { label: 'Main Heading', value: content.letterIntro.heading, keywords: 'birthday letter' },
        { label: 'Subheading', value: content.letterIntro.subheading, keywords: 'birthday letter' },
        { label: 'Open Letter Button', value: content.letterIntro.openButtonLabel, keywords: 'letter button' },
        { label: 'Opening Animation Label', value: content.letterIntro.openingButtonLabel, keywords: 'letter button' },
        { label: 'Fold Back Button', value: content.letterIntro.foldButtonLabel, keywords: 'letter button' },
        { label: 'Next Screen Button', value: content.letterIntro.nextButtonLabel, keywords: 'letter button' },
        { label: 'Letter Date Label', value: content.letter.date, keywords: 'letter date' },
        { label: 'Envelope Stamp Text', value: content.letter.stampText, keywords: 'letter stamp' },
        { label: 'Salutation', value: content.letter.salutation, keywords: 'letter greeting dear' },
        { label: 'Letter Photo Path', value: content.letter.photo, keywords: 'letter photo image' },
        { label: 'Letter Photo Alt Text', value: content.letter.photoAlt, keywords: 'letter photo alt' },
        ...content.letter.paragraphs.map((p, idx) => ({
          label: `Paragraph ${idx + 1}`,
          value: p,
          keywords: 'letter body paragraph',
        })),
        { label: 'Closing Line', value: content.letter.closing, keywords: 'letter closing' },
        { label: 'Signature', value: content.letter.signature, keywords: 'letter signature' },
      ],
      final: [
        { label: 'Eyebrow', value: content.final.eyebrow, keywords: 'final finale celebration' },
        { label: 'Main Heading', value: content.final.heading, keywords: 'final finale celebration' },
        { label: 'Subheading', value: content.final.subheading, keywords: 'final finale celebration' },
        { label: 'Signature Line', value: content.final.signature, keywords: 'final finale signature' },
        { label: 'Heart Shower Button', value: content.final.showerButtonLabel, keywords: 'final button' },
        { label: 'Make Your Three Wishes Button', value: content.threeWishes.openFromFinaleLabel, keywords: 'final wishes button' },
        { label: 'Footer — Celebration Link', value: content.final.footerLinks.celebration, keywords: 'final footer nav' },
        { label: 'Footer — Memories Link', value: content.final.footerLinks.memories, keywords: 'final footer nav' },
        { label: 'Footer — Reasons Link', value: content.final.footerLinks.reasons, keywords: 'final footer nav' },
        { label: 'Footer — Letter Link', value: content.final.footerLinks.letter, keywords: 'final footer nav' },
      ],
      wishes: [
        { label: 'WhatsApp Number', value: content.threeWishes.whatsappNumber, keywords: 'wishes whatsapp phone' },
        { label: 'Eyebrow Label', value: content.threeWishes.eyebrow, keywords: 'wishes genie' },
        { label: 'Main Heading', value: content.threeWishes.heading, keywords: 'wishes genie' },
        { label: 'Subtitle', value: content.threeWishes.subtitle, keywords: 'wishes genie' },
        { label: 'Wake Genie Button', value: content.threeWishes.wakeButtonLabel, keywords: 'wishes button lamp' },
        { label: 'Tap Lamp Hint', value: content.threeWishes.tapLampHint, keywords: 'wishes hint lamp' },
        { label: 'Genie Awake Message', value: content.threeWishes.genieAwakeMessage, keywords: 'wishes genie message' },
        { label: 'Progress Heading', value: content.threeWishes.progressHeading, keywords: 'wishes progress' },
        { label: 'Progress Unit Label', value: content.threeWishes.progressUnitLabel, keywords: 'wishes progress' },
        { label: 'Wish Card Prefix', value: content.threeWishes.wishCardPrefix, keywords: 'wishes card label' },
        { label: 'Wish Input Placeholder', value: content.threeWishes.wishPlaceholder, keywords: 'wishes placeholder input' },
        { label: 'Empty Wish Hint', value: content.threeWishes.emptyWishHint, keywords: 'wishes validation hint' },
        { label: 'Send Wish Button', value: content.threeWishes.sendButtonLabel, keywords: 'wishes button send' },
        { label: 'Confirm Sent Button', value: content.threeWishes.confirmSentLabel, keywords: 'wishes button confirm' },
        { label: 'Reopen WhatsApp Label', value: content.threeWishes.reopenWhatsAppLabel, keywords: 'wishes button whatsapp' },
        { label: 'Awaiting Confirmation Helper', value: content.threeWishes.awaitingConfirmHint, keywords: 'wishes helper' },
        { label: 'Wish Sent Status', value: content.threeWishes.grantedStatusLabel, keywords: 'wishes status sent' },
        { label: 'Relive Magic Button', value: content.threeWishes.reliveButtonLabel, keywords: 'wishes button relive' },
        { label: 'Final Celebration Heading', value: content.threeWishes.celebrationHeading, keywords: 'wishes celebration' },
        { label: 'Final Celebration Message', value: content.threeWishes.celebrationMessage, keywords: 'wishes celebration' },
        { label: 'Continue to Us Link Label', value: content.threeWishes.continueToUsLabel, keywords: 'wishes link us' },
        { label: 'WhatsApp Message Heading', value: content.threeWishes.whatsappHeading, keywords: 'wishes whatsapp template' },
        { label: 'WhatsApp Wish Number Label', value: content.threeWishes.whatsappWishNumberLabel, keywords: 'wishes whatsapp template' },
        { label: 'WhatsApp Wish Body Label', value: content.threeWishes.whatsappBodyLabel, keywords: 'wishes whatsapp template' },
        { label: 'WhatsApp Message Footer', value: content.threeWishes.whatsappFooter, keywords: 'wishes whatsapp template' },
        ...content.threeWishes.wishes.flatMap((w, idx) => [
          { label: `Wish ${idx + 1} Heading`, value: w.title, keywords: `wish ${idx + 1} card` },
          { label: `Wish ${idx + 1} Prompt`, value: w.description, keywords: `wish ${idx + 1} description` },
        ]),
      ],
      us: [
        { label: 'Eyebrow Label', value: content.littlePlaceUs.eyebrow, keywords: 'us letter header' },
        { label: 'Journal Date Line', value: content.littlePlaceUs.journalDate, keywords: 'us date' },
        { label: 'Letter Heading', value: content.littlePlaceUs.heading, keywords: 'us main title' },
        { label: 'Subtitle under Heading', value: content.littlePlaceUs.subtitle, keywords: 'us letter' },
        { label: 'Centered Greeting', value: content.littlePlaceUs.letterSalutation, keywords: 'dear seema salutation' },
        { label: 'Closing Line', value: content.littlePlaceUs.letterClosing, keywords: 'us letter' },
        { label: 'Signature', value: content.littlePlaceUs.letterSignature, keywords: 'us letter' },
        { label: 'Top Photo Path', value: content.littlePlaceUs.letterPhoto.image, keywords: 'polaroid photo image' },
        { label: 'Top Photo Caption', value: content.littlePlaceUs.letterPhoto.caption, keywords: 'polaroid photo caption' },
        { label: 'Top Photo Alt Text', value: content.littlePlaceUs.letterPhoto.alt, keywords: 'polaroid alt' },
        ...content.littlePlaceUs.letterBlocks.flatMap((b, i) => [
          { label: `Paragraph ${i + 1} Label`, value: b.label ?? '', keywords: `letter paragraph ${i + 1}` },
          { label: `Paragraph ${i + 1} Text`, value: b.text, keywords: `letter paragraph ${i + 1}` },
        ]),
        ...content.littlePlaceUs.memories.flatMap((m, mIdx) => {
          const memTag = `Memory ${mIdx + 1}`;
          const base = `${memTag} memory ${m.number} ${m.title}`;
          return [
            { label: `${memTag} Number`, value: m.number, keywords: `${base} number badge` },
            { label: `${memTag} Title`, value: m.title, keywords: base },
            { label: `${memTag} Date`, value: m.date, keywords: base },
            { label: `${memTag} Location`, value: m.location, keywords: base },
            { label: `${memTag} Short Description`, value: m.shortDescription, keywords: `${base} card` },
            { label: `${memTag} Introduction`, value: m.introStory, keywords: `${base} intro` },
            { label: `${memTag} Complete Story`, value: m.longStory, keywords: `${base} long full story` },
            { label: `${memTag} Closing Note`, value: m.closingNote, keywords: `${base} closing` },
            { label: `${memTag} Cover Image Path`, value: m.coverImage, keywords: `${base} cover photo` },
            { label: `${memTag} Cover Image Alt Text`, value: m.coverAlt, keywords: `${base} cover alt` },
            ...m.photos.flatMap((photo, pIdx) => {
              const pTag = `${memTag} Photo ${pIdx + 1}`;
              return [
                { label: `Photo ${pIdx + 1} Caption`, value: photo.caption, keywords: `${pTag} caption` },
                { label: `Photo ${pIdx + 1} Fullscreen Note`, value: photo.note, keywords: `${pTag} note lightbox` },
                { label: `Photo ${pIdx + 1} Stamp / Label`, value: photo.stamp ?? '', keywords: `${pTag} stamp label` },
                { label: `Photo ${pIdx + 1} Image Path`, value: photo.image, keywords: `${pTag} image file` },
                { label: `Photo ${pIdx + 1} Alt Text`, value: photo.alt, keywords: `${pTag} alt` },
              ];
            }),
          ];
        }),
        { label: 'Memories Section Eyebrow', value: content.littlePlaceUs.memoriesSectionEyebrow, keywords: 'gallery section' },
        { label: 'Memories Section Heading', value: content.littlePlaceUs.memoriesSectionHeading, keywords: 'chapters heading' },
        { label: 'Memories Section Subheading', value: content.littlePlaceUs.memoriesSectionSubheading, keywords: 'chapters description' },
        { label: 'Open Memory Button', value: content.littlePlaceUs.openMemoryLabel, keywords: 'button' },
        { label: 'Back to Memories Button', value: content.littlePlaceUs.backToMemoriesLabel, keywords: 'button navigation' },
        { label: 'Previous Memory Label', value: content.littlePlaceUs.previousMemoryLabel, keywords: 'navigation' },
        { label: 'Next Memory Label', value: content.littlePlaceUs.nextMemoryLabel, keywords: 'navigation' },
        { label: 'Gallery Heading', value: content.littlePlaceUs.gallerySectionLabel, keywords: 'saved photographs gallery' },
        { label: 'Full Story Heading', value: content.littlePlaceUs.storySectionLabel, keywords: 'story heading' },
        { label: 'Memory Label Prefix', value: content.littlePlaceUs.memoryPrefix, keywords: 'memory badge counter' },
        { label: 'Chapter Label Prefix', value: content.littlePlaceUs.chapterPrefix, keywords: 'chapter label' },
        { label: 'Counter Word (of)', value: content.littlePlaceUs.counterOfLabel, keywords: 'counter' },
        { label: 'Frame Label (Singular)', value: content.littlePlaceUs.frameSingularLabel, keywords: 'gallery frame' },
        { label: 'Frame Label (Plural)', value: content.littlePlaceUs.framePluralLabel, keywords: 'gallery frames' },
        { label: 'Photo Slot Label (Singular)', value: content.littlePlaceUs.photoSlotSingularLabel, keywords: 'photo slot card' },
        { label: 'Photo Slot Label (Plural)', value: content.littlePlaceUs.photoSlotPluralLabel, keywords: 'photo slots card' },
        { label: 'Photo Prefix', value: content.littlePlaceUs.photoPrefix, keywords: 'photo stamp' },
        { label: 'Empty Photo Slot Hint', value: content.littlePlaceUs.emptyPhotoHint, keywords: 'empty placeholder' },
        { label: 'Autoplay Fallback Button', value: content.littlePlaceUs.playSongButtonLabel, keywords: 'music song audio' },
        { label: 'Audio Play Label', value: content.littlePlaceUs.audioPlayLabel, keywords: 'music audio button' },
        { label: 'Audio Pause Label', value: content.littlePlaceUs.audioPauseLabel, keywords: 'music audio button' },
        { label: 'Heart Shower Button', value: content.littlePlaceUs.showerButtonLabel, keywords: 'button' },
        { label: 'Replay Button', value: content.littlePlaceUs.replayButtonLabel, keywords: 'button' },
        { label: 'Closing Handwritten Line', value: content.littlePlaceUs.endingLine, keywords: 'footer ending' },
      ],
    }),
    [content]
  );

  const matchCounts = useMemo<Record<SectionId, number>>(() => {
    const counts = {} as Record<SectionId, number>;
    ALL_SECTIONS.forEach((id) => {
      counts[id] = countMatches(searchQuery, sectionEntries[id]);
    });
    return counts;
  }, [searchQuery, sectionEntries]);

  const totalMatches = useMemo(
    () => ALL_SECTIONS.reduce((sum, id) => sum + matchCounts[id], 0),
    [matchCounts]
  );

  const shouldShowSection = (id: SectionId): boolean => {
    if (activeCategory !== 'all' && activeCategory !== id) return false;
    if (isSearching && matchCounts[id] === 0) return false;
    return true;
  };

  const isSectionOpen = (id: SectionId): boolean => {
    if (isSearching) return matchCounts[id] > 0;
    if (activeCategory === id) return true;
    return openSections[id];
  };

  const showNotice = (type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const formattedSavedTime = useMemo(() => {
    if (!lastSavedAt) return null;
    try {
      return new Date(lastSavedAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return lastSavedAt;
    }
  }, [lastSavedAt]);

  const selectCategory = (cat: CategoryFilter) => {
    setActiveCategory(cat);
    if (cat !== 'all') {
      setOpenSections((prev) => ({ ...prev, [cat]: true }));
      if (cat !== 'global') {
        setPreviewScreen(cat);
        if (cat === 'us') {
          setPreviewUsMemoryId(null);
        }
      }
    }
  };

  const toggleSection = (id: SectionId) => {
    if (activeCategory === id) {
      setActiveCategory('all');
      setOpenSections((prev) => ({ ...prev, [id]: false }));
      return;
    }
    setOpenSections((prev) => {
      const nextOpen = !prev[id];
      if (nextOpen && id !== 'global') {
        setPreviewScreen(id);
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  const focusPreview = (screen: ScreenId, memoryId: string | null = null) => {
    setPreviewScreen(screen);
    if (screen === 'us') {
      setPreviewUsMemoryId(memoryId);
    }
    if (desktopLayout === 'editor') {
      setDesktopLayout('split');
    }
    setMobileTab('preview');
  };

  const setAllSections = (open: boolean) => {
    setActiveCategory('all');
    const next = {} as Record<SectionId, boolean>;
    ALL_SECTIONS.forEach((id) => {
      next[id] = open;
    });
    setOpenSections(next);
  };

  const handleSaveDraft = () => {
    saveDraft(content);
    showNotice('success', 'Draft saved in this browser’s localStorage.');
  };

  const handleRestoreConfirmed = () => {
    restoreOriginal();
    setShowRestoreConfirm(false);
    showNotice('success', 'Restored original text from src/data/birthdayContent.ts.');
  };

  const handleExportJson = () => {
    const json = getExportJson(content);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'seema-birthday-content.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('success', 'Exported seema-birthday-content.json.');
  };

  const handleCopyJson = async () => {
    const json = getExportJson(content);
    try {
      await navigator.clipboard.writeText(json);
      setCopyFallbackText(null);
      showNotice('success', 'Copied full JSON to clipboard.');
    } catch {
      setCopyFallbackText(json);
      showNotice(
        'error',
        'Clipboard access was blocked. Select and copy from the box below.'
      );
    }
  };

  const handleImportText = () => {
    const trimmed = importText.trim();
    if (!trimmed) {
      showNotice('error', 'Paste exported JSON or choose a .json file first.');
      return;
    }
    const result = importContentFromJson(trimmed);
    showNotice(result.ok ? 'success' : 'error', result.message);
    if (result.ok) {
      setImportText('');
      setShowImportPanel(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : '';
      const result = importContentFromJson(raw);
      showNotice(result.ok ? 'success' : 'error', result.message);
      if (result.ok) {
        setImportText('');
        setShowImportPanel(false);
      }
    };
    reader.onerror = () => {
      showNotice('error', 'Could not read that file. Please try another .json file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const noopBurst = () => {
    // Decorative bursts are disabled inside the compact editor preview
  };

  const renderPreviewContent = () => (
    <div className="min-h-full bg-[#fff7f9] text-[#3a1d27]">
      {previewScreen !== 'landing' && (
        <TopNav activeScreen={previewScreen} onNavigate={setPreviewScreen} />
      )}
      {previewScreen === 'landing' && (
        <LandingScreen
          onOpenSurprise={() => setPreviewScreen('celebration')}
          onTriggerBurst={noopBurst}
        />
      )}
      {previewScreen === 'celebration' && (
        <CelebrationScreen
          onNext={() => setPreviewScreen('memories')}
          onTriggerBurst={noopBurst}
        />
      )}
      {previewScreen === 'memories' && (
        <MemoriesScreen onNext={() => setPreviewScreen('reasons')} />
      )}
      {previewScreen === 'reasons' && (
        <ReasonsScreen onNext={() => setPreviewScreen('letter')} />
      )}
      {previewScreen === 'letter' && (
        <LetterScreen
          onNext={() => setPreviewScreen('final')}
          onTriggerBurst={noopBurst}
        />
      )}
      {previewScreen === 'final' && (
        <FinalScreen
          onNavigate={setPreviewScreen}
          onTriggerBurst={noopBurst}
        />
      )}
      {previewScreen === 'wishes' && (
        <ThreeWishesScreen
          onNavigate={setPreviewScreen}
          onTriggerBurst={noopBurst}
          isPreview
        />
      )}
      {previewScreen === 'us' && (
        <LittlePlaceUsScreen
          onNavigate={setPreviewScreen}
          onTriggerBurst={noopBurst}
          isPreview
          activeMemoryId={previewUsMemoryId}
          onActiveMemoryChange={setPreviewUsMemoryId}
        />
      )}
    </div>
  );

  const visibleCount = ALL_SECTIONS.filter(shouldShowSection).length;

  return (
    <div className="min-h-[100svh] bg-zinc-50 text-zinc-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap sm:px-3 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Website</span>
              <span className="sm:hidden">Back</span>
            </button>
            <div className="hidden min-w-0 sm:block">
              <h1 className="truncate text-sm font-semibold text-zinc-900">
                Edit Website
              </h1>
              <p className="truncate text-[11px] text-zinc-500">
                {hasUnsavedChanges
                  ? 'Unsaved edits — tap Save Draft to keep after refresh'
                  : hasDraft && formattedSavedTime
                  ? `Draft saved · ${formattedSavedTime}`
                  : 'Showing original content'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Save Draft button accessible right in the sticky header on mobile & desktop */}
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#be466a] px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#a63759] whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save</span>
              <span className="hidden sm:inline">Draft</span>
            </button>

            {/* Desktop View Mode Toggle */}
            <div className="hidden items-center rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 lg:flex">
              <button
                type="button"
                onClick={() => setDesktopLayout('editor')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  desktopLayout === 'editor'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                Editor
              </button>
              <button
                type="button"
                onClick={() => setDesktopLayout('split')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  desktopLayout === 'split'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Columns2 className="h-3.5 w-3.5" />
                Split
              </button>
              <button
                type="button"
                onClick={() => setDesktopLayout('preview')}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  desktopLayout === 'preview'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>

            {/* Mobile Tab Toggle */}
            <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileTab('edit')}
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  mobileTab === 'edit'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600'
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('preview')}
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  mobileTab === 'preview'
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-600'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <div
        className={`mx-auto max-w-[1600px] ${
          desktopLayout === 'split'
            ? 'lg:grid lg:grid-cols-[minmax(440px,580px)_1fr]'
            : ''
        }`}
      >
        {/* LEFT COLUMN: Search, Categories, Save/Export & Editable Fields */}
        <section
          className={`space-y-4 px-3.5 py-4 sm:px-6 sm:py-5 ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          } ${desktopLayout === 'preview' ? 'lg:hidden' : ''} ${
            desktopLayout === 'split'
              ? 'lg:h-[calc(100svh-63px)] lg:overflow-y-auto lg:border-r lg:border-zinc-200'
              : 'mx-auto max-w-4xl'
          }`}
        >
          {/* Compact mobile status line */}
          <p className="text-[11px] font-medium text-zinc-500 sm:hidden">
            {hasUnsavedChanges
              ? 'Unsaved edits — tap Save Draft to keep after refresh'
              : hasDraft && formattedSavedTime
              ? `Draft saved · ${formattedSavedTime}`
              : 'Showing original content'}
          </p>

          {/* Search & Category Navigation */}
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)]">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any heading, button, story, caption…"
                aria-label="Search editable text fields"
                className="min-h-[42px] w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-2 pr-9 pl-9 text-base text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[#be466a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#be466a]/15 sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Category Quick-Switch Strip */}
            <div
              role="tablist"
              aria-label="Editing categories"
              className="soft-scroll -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5"
            >
              {CATEGORY_TABS.map((tab) => {
                const isSelected = activeCategory === tab.id;
                const tabCount =
                  tab.id === 'all' ? totalMatches : matchCounts[tab.id];
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectCategory(tab.id)}
                    className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#be466a] text-white'
                        : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isSearching && tabCount > 0 && (
                      <span
                        className={`rounded px-1 text-[10px] tabular-nums ${
                          isSelected
                            ? 'bg-white/25 text-white'
                            : 'bg-[#fdf2f5] text-[#a53557]'
                        }`}
                      >
                        {tabCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {isSearching && (
              <div className="flex items-center justify-between text-[11px] text-zinc-500">
                <span className="tabular-nums">
                  {totalMatches} {totalMatches === 1 ? 'matching field' : 'matching fields'}
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="cursor-pointer font-medium text-[#be466a] hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>

          {/* Primary Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy JSON
            </button>

            <button
              type="button"
              onClick={() => {
                setShowImportPanel((v) => !v);
                setShowRestoreConfirm(false);
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
            </button>

            <button
              type="button"
              onClick={() => {
                setShowRestoreConfirm((v) => !v);
                setShowImportPanel(false);
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Original
            </button>
          </div>

          {/* Inline Notification */}
          {notice && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                notice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              <span className="flex items-center gap-2">
                {notice.type === 'success' ? (
                  <Check className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                )}
                {notice.text}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss message"
                className="cursor-pointer opacity-70 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Inline Restore Original Confirmation */}
          {showRestoreConfirm && (
            <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
              <p className="font-semibold">
                Restore all text back to src/data/birthdayContent.ts?
              </p>
              <p className="text-rose-800">
                This clears your browser’s saved localStorage draft. Export your JSON
                first if you want to keep a copy.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRestoreConfirmed}
                  className="min-h-[38px] cursor-pointer rounded-lg bg-rose-600 px-3.5 py-1.5 font-medium text-white hover:bg-rose-700"
                >
                  Yes, Restore Original
                </button>
                <button
                  type="button"
                  onClick={() => setShowRestoreConfirm(false)}
                  className="min-h-[38px] cursor-pointer rounded-lg border border-rose-200 bg-white px-3.5 py-1.5 font-medium text-rose-800 hover:bg-rose-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Inline Import JSON Panel */}
          {showImportPanel && (
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900">Import JSON</h3>
                <button
                  type="button"
                  onClick={() => setShowImportPanel(false)}
                  aria-label="Close import panel"
                  className="cursor-pointer text-zinc-500 hover:text-zinc-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-500">
                Upload a previously exported JSON file or paste it below. Your photo
                paths and layout settings are preserved safely.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Choose .json File
                </button>
              </div>
              <textarea
                rows={5}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder='Paste exported JSON here ({ "content": { ... } })'
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 focus:border-[#be466a] focus:bg-white focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleImportText}
                  className="min-h-[38px] cursor-pointer rounded-lg bg-[#be466a] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#a63759]"
                >
                  Apply &amp; Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImportText('');
                    setShowImportPanel(false);
                  }}
                  className="min-h-[38px] cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Clipboard Fallback Box */}
          {copyFallbackText !== null && (
            <div className="space-y-2 rounded-xl border border-zinc-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-zinc-800">
                  Copy JSON Manually
                </p>
                <button
                  type="button"
                  onClick={() => setCopyFallbackText(null)}
                  className="cursor-pointer text-zinc-500 hover:text-zinc-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <textarea
                readOnly
                rows={6}
                value={copyFallbackText}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-lg border border-zinc-200 bg-zinc-50 p-2 font-mono text-[11px] text-zinc-800"
              />
            </div>
          )}

          {/* Collapsible Expand/Collapse Controls */}
          {!isSearching && activeCategory === 'all' && (
            <div className="flex items-center justify-between pt-0.5">
              <p className="text-xs font-medium text-zinc-500">
                All 8 screens · live preview updates as you type
              </p>
              <div className="flex items-center gap-3 text-xs font-medium text-[#be466a]">
                <button
                  type="button"
                  onClick={() => setAllSections(true)}
                  className="cursor-pointer hover:underline"
                >
                  Expand all
                </button>
                <button
                  type="button"
                  onClick={() => setAllSections(false)}
                  className="cursor-pointer hover:underline"
                >
                  Collapse all
                </button>
              </div>
            </div>
          )}

          {/* Empty Search State */}
          {isSearching && visibleCount === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-5 py-10 text-center">
              <p className="text-sm font-medium text-zinc-800">
                No matching text fields found
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Try searching for a heading, button word, “Memory 1”, “Photo 2”, or
                “Wish”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="mt-4 inline-flex min-h-[38px] cursor-pointer items-center rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
              >
                Show all sections
              </button>
            </div>
          )}

          {/* 0. Global & Navigation */}
          {shouldShowSection('global') && (
            <SectionCard
              title="Global & Navigation"
              subtitle="Top bar title, chapter links, and Envelope button"
              matchCount={matchCounts.global}
              isSearching={isSearching}
              isOpen={isSectionOpen('global')}
              onToggle={() => toggleSection('global')}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Top Bar Brand Title"
                  value={content.brandTitle}
                  searchQuery={searchQuery}
                  keywords="global nav"
                  onChange={(v) => updateContent((p) => ({ ...p, brandTitle: v }))}
                />
                <TextField
                  label="Recipient Name"
                  value={content.recipientName}
                  searchQuery={searchQuery}
                  keywords="global name"
                  onChange={(v) => updateContent((p) => ({ ...p, recipientName: v }))}
                />
                <TextField
                  label="Sender Signature (Meta)"
                  value={content.senderSignature}
                  searchQuery={searchQuery}
                  keywords="global"
                  onChange={(v) => updateContent((p) => ({ ...p, senderSignature: v }))}
                />
                <TextField
                  label="Envelope Return Button"
                  value={content.navigation.envelopeButtonLabel}
                  searchQuery={searchQuery}
                  keywords="nav button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, envelopeButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Screen 2"
                  value={content.navigation.celebration}
                  searchQuery={searchQuery}
                  keywords="nav celebration"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, celebration: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Screen 3"
                  value={content.navigation.memories}
                  searchQuery={searchQuery}
                  keywords="nav memories"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, memories: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Screen 4"
                  value={content.navigation.reasons}
                  searchQuery={searchQuery}
                  keywords="nav reasons"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, reasons: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Screen 5"
                  value={content.navigation.letter}
                  searchQuery={searchQuery}
                  keywords="nav letter"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, letter: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Screen 6"
                  value={content.navigation.final}
                  searchQuery={searchQuery}
                  keywords="nav finale"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, final: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Three Wishes"
                  value={content.navigation.wishes}
                  searchQuery={searchQuery}
                  keywords="nav wishes"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, wishes: v },
                    }))
                  }
                />
                <TextField
                  label="Nav Link — Us ♡"
                  value={content.navigation.us}
                  searchQuery={searchQuery}
                  keywords="nav us"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      navigation: { ...p.navigation, us: v },
                    }))
                  }
                />
              </div>
            </SectionCard>
          )}

          {/* 1. Screen 1 — Welcome / Envelope */}
          {shouldShowSection('landing') && (
            <SectionCard
              title="Screen 1 — Welcome / Envelope"
              subtitle="Opening greeting, envelope card note, and surprise button"
              matchCount={matchCounts.landing}
              isSearching={isSearching}
              isOpen={isSectionOpen('landing')}
              onToggle={() => toggleSection('landing')}
              onPreview={() => focusPreview('landing')}
              isPreviewActive={previewScreen === 'landing'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Small Eyebrow Label"
                  value={content.landing.eyebrow}
                  searchQuery={searchQuery}
                  keywords="welcome landing"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      landing: { ...p.landing, eyebrow: v },
                    }))
                  }
                />
                <TextField
                  label="Main Heading"
                  value={content.landing.heading}
                  searchQuery={searchQuery}
                  keywords="welcome greeting"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      landing: { ...p.landing, heading: v },
                    }))
                  }
                />
                <TextField
                  label="Envelope Card Note"
                  value={content.landing.envelopeNote}
                  searchQuery={searchQuery}
                  keywords="welcome envelope"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      landing: { ...p.landing, envelopeNote: v },
                    }))
                  }
                />
                <TextField
                  label="Envelope Card Tag"
                  value={content.landing.envelopeTag}
                  searchQuery={searchQuery}
                  keywords="welcome envelope"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      landing: { ...p.landing, envelopeTag: v },
                    }))
                  }
                />
              </div>
              <TextAreaField
                label="Subheading"
                rows={2}
                value={content.landing.subtext}
                searchQuery={searchQuery}
                keywords="welcome subtitle"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    landing: { ...p.landing, subtext: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Open Surprise Button"
                  value={content.landing.buttonLabel}
                  searchQuery={searchQuery}
                  keywords="welcome button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      landing: { ...p.landing, buttonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Opening Animation Label"
                  value={content.landing.openingLabel}
                  searchQuery={searchQuery}
                  keywords="welcome button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      landing: { ...p.landing, openingLabel: v },
                    }))
                  }
                />
              </div>
            </SectionCard>
          )}

          {/* 2. Screen 2 — Birthday Cake */}
          {shouldShowSection('celebration') && (
            <SectionCard
              title="Screen 2 — Birthday Cake"
              subtitle="Heading, candle hints, birthday wish, and cake buttons"
              matchCount={matchCounts.celebration}
              isSearching={isSearching}
              isOpen={isSectionOpen('celebration')}
              onToggle={() => toggleSection('celebration')}
              onPreview={() => focusPreview('celebration')}
              isPreviewActive={previewScreen === 'celebration'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Chapter Eyebrow"
                  value={content.celebration.eyebrow}
                  searchQuery={searchQuery}
                  keywords="cake celebration"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, eyebrow: v },
                    }))
                  }
                />
                <TextField
                  label="Main Heading"
                  value={content.celebration.heading}
                  searchQuery={searchQuery}
                  keywords="cake birthday greeting"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, heading: v },
                    }))
                  }
                />
              </div>
              <TextAreaField
                label="Subheading"
                rows={3}
                value={content.celebration.subheading}
                searchQuery={searchQuery}
                keywords="cake subtitle"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    celebration: { ...p.celebration, subheading: v },
                  }))
                }
              />
              <TextAreaField
                label="Initial Candle Instruction"
                rows={2}
                value={content.celebration.hintIdle}
                searchQuery={searchQuery}
                keywords="cake candle hint"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    celebration: { ...p.celebration, hintIdle: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Hint (1 candle left)"
                  value={content.celebration.hintRemainingSingle}
                  searchQuery={searchQuery}
                  keywords="cake candle"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, hintRemainingSingle: v },
                    }))
                  }
                />
                <TextField
                  label="Hint (multiple candles left)"
                  hint="Keep {count} where the candle number appears."
                  value={content.celebration.hintRemainingMultiple}
                  searchQuery={searchQuery}
                  keywords="cake candle"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, hintRemainingMultiple: v },
                    }))
                  }
                />
              </div>
              <TextField
                label="Wish Revealed Title"
                value={content.celebration.wishRevealedTitle}
                searchQuery={searchQuery}
                keywords="cake wish"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    celebration: { ...p.celebration, wishRevealedTitle: v },
                  }))
                }
              />
              <TextAreaField
                label="Wish Revealed Birthday Message"
                rows={4}
                value={content.celebration.wishRevealedBody}
                searchQuery={searchQuery}
                keywords="cake wish birthday message"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    celebration: { ...p.celebration, wishRevealedBody: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Blow All Button"
                  value={content.celebration.blowButtonLabel}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, blowButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Blowing Animation Text"
                  value={content.celebration.blowingLabel}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, blowingLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Blow Last Candle Button"
                  value={content.celebration.blowRemainingSingle}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, blowRemainingSingle: v },
                    }))
                  }
                />
                <TextField
                  label="Blow Remaining Button"
                  hint="Keep {count} for remaining candles."
                  value={content.celebration.blowRemainingMultiple}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, blowRemainingMultiple: v },
                    }))
                  }
                />
                <TextField
                  label="Relight Button"
                  value={content.celebration.relightButtonLabel}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, relightButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Skip Button"
                  value={content.celebration.skipButtonLabel}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, skipButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Next Screen Button"
                  value={content.celebration.nextButtonLabel}
                  searchQuery={searchQuery}
                  keywords="cake button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      celebration: { ...p.celebration, nextButtonLabel: v },
                    }))
                  }
                />
              </div>
            </SectionCard>
          )}

          {/* 3. Screen 3 — Photo Memories Gallery */}
          {shouldShowSection('memories') && (
            <SectionCard
              title="Screen 3 — Memories Gallery"
              subtitle={`Intro text and all ${content.memories.length} Polaroid captions & stories`}
              matchCount={matchCounts.memories}
              isSearching={isSearching}
              isOpen={isSectionOpen('memories')}
              onToggle={() => toggleSection('memories')}
              onPreview={() => focusPreview('memories')}
              isPreviewActive={previewScreen === 'memories'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Chapter Eyebrow"
                  value={content.memoriesIntro.eyebrow}
                  searchQuery={searchQuery}
                  keywords="gallery polaroid"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      memoriesIntro: { ...p.memoriesIntro, eyebrow: v },
                    }))
                  }
                />
                <TextField
                  label="Main Heading"
                  value={content.memoriesIntro.heading}
                  searchQuery={searchQuery}
                  keywords="gallery polaroid"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      memoriesIntro: { ...p.memoriesIntro, heading: v },
                    }))
                  }
                />
              </div>
              <TextAreaField
                label="Subheading"
                rows={3}
                value={content.memoriesIntro.subheading}
                searchQuery={searchQuery}
                keywords="gallery polaroid"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    memoriesIntro: { ...p.memoriesIntro, subheading: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Counter Word ('of')"
                  value={content.memoriesIntro.counterOfLabel}
                  searchQuery={searchQuery}
                  keywords="gallery counter"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      memoriesIntro: { ...p.memoriesIntro, counterOfLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Next Screen Button"
                  value={content.memoriesIntro.nextButtonLabel}
                  searchQuery={searchQuery}
                  keywords="gallery button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      memoriesIntro: { ...p.memoriesIntro, nextButtonLabel: v },
                    }))
                  }
                />
              </div>

              <div className="space-y-3 pt-1">
                {content.memories.map((mem, idx) => {
                  const hasMatch =
                    !isSearching ||
                    [
                      [`Polaroid ${idx + 1} Label`, mem.dateLabel, 'gallery photo date'],
                      [`Polaroid ${idx + 1} Caption`, mem.caption, 'gallery photo caption'],
                      [`Polaroid ${idx + 1} Story Note`, mem.story, 'gallery photo story'],
                      [`Polaroid ${idx + 1} Alt Text`, mem.alt, 'gallery photo alt'],
                    ].some(([label, val, kw]) =>
                      matchesField(searchQuery, label, val, kw)
                    );
                  if (!hasMatch) return null;

                  return (
                    <div
                      key={mem.id}
                      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={mem.image}
                          alt={mem.alt}
                          className="h-12 w-12 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900">
                            Polaroid {idx + 1}
                          </p>
                          <p className="truncate text-[11px] text-zinc-500">
                            {mem.dateLabel}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <TextField
                          label={`Polaroid ${idx + 1} Label`}
                          value={mem.dateLabel}
                          searchQuery={searchQuery}
                          keywords="gallery photo date"
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              memories: p.memories.map((item, i) =>
                                i === idx ? { ...item, dateLabel: v } : item
                              ),
                            }))
                          }
                        />
                        <TextField
                          label={`Polaroid ${idx + 1} Caption`}
                          value={mem.caption}
                          searchQuery={searchQuery}
                          keywords="gallery photo caption"
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              memories: p.memories.map((item, i) =>
                                i === idx ? { ...item, caption: v } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <TextAreaField
                        label={`Polaroid ${idx + 1} Story Note`}
                        rows={3}
                        value={mem.story}
                        searchQuery={searchQuery}
                        keywords="gallery photo story"
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            memories: p.memories.map((item, i) =>
                              i === idx ? { ...item, story: v } : item
                            ),
                          }))
                        }
                      />
                      <TextField
                        label={`Polaroid ${idx + 1} Alt Text`}
                        value={mem.alt}
                        searchQuery={searchQuery}
                        keywords="gallery photo alt"
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            memories: p.memories.map((item, i) =>
                              i === idx ? { ...item, alt: v } : item
                            ),
                          }))
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* 4. Screen 4 — Reasons (4 Heart Cards) */}
          {shouldShowSection('reasons') && (
            <SectionCard
              title="Screen 4 — Reasons"
              subtitle={`Front & back text for all ${content.reasons.length} heart cards`}
              matchCount={matchCounts.reasons}
              isSearching={isSearching}
              isOpen={isSectionOpen('reasons')}
              onToggle={() => toggleSection('reasons')}
              onPreview={() => focusPreview('reasons')}
              isPreviewActive={previewScreen === 'reasons'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Chapter Eyebrow"
                  value={content.reasonsIntro.eyebrow}
                  searchQuery={searchQuery}
                  keywords="reasons heart"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, eyebrow: v },
                    }))
                  }
                />
                <TextField
                  label="Main Heading"
                  value={content.reasonsIntro.heading}
                  searchQuery={searchQuery}
                  keywords="reasons heart"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, heading: v },
                    }))
                  }
                />
              </div>
              <TextAreaField
                label="Subheading"
                rows={2}
                value={content.reasonsIntro.subheading}
                searchQuery={searchQuery}
                keywords="reasons heart"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    reasonsIntro: { ...p.reasonsIntro, subheading: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Counter Word ('of')"
                  value={content.reasonsIntro.counterOfLabel}
                  searchQuery={searchQuery}
                  keywords="reasons counter"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, counterOfLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Counter Word ('opened')"
                  value={content.reasonsIntro.counterOpenedLabel}
                  searchQuery={searchQuery}
                  keywords="reasons counter"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, counterOpenedLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Card Back Prefix"
                  value={content.reasonsIntro.reasonCardPrefix}
                  searchQuery={searchQuery}
                  keywords="reasons back card"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, reasonCardPrefix: v },
                    }))
                  }
                />
                <TextField
                  label="Tap to Open Hint"
                  value={content.reasonsIntro.tapToOpenLabel}
                  searchQuery={searchQuery}
                  keywords="reasons front hint"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, tapToOpenLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Tap to Fold Hint"
                  value={content.reasonsIntro.tapToFoldLabel}
                  searchQuery={searchQuery}
                  keywords="reasons back hint"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, tapToFoldLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Reveal All Button"
                  value={content.reasonsIntro.revealAllLabel}
                  searchQuery={searchQuery}
                  keywords="reasons button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, revealAllLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Fold All Button"
                  value={content.reasonsIntro.foldAllLabel}
                  searchQuery={searchQuery}
                  keywords="reasons button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, foldAllLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Next Screen Button"
                  value={content.reasonsIntro.nextButtonLabel}
                  searchQuery={searchQuery}
                  keywords="reasons button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      reasonsIntro: { ...p.reasonsIntro, nextButtonLabel: v },
                    }))
                  }
                />
              </div>

              <div className="space-y-3 pt-1">
                {content.reasons.map((reason, idx) => {
                  const hasMatch =
                    !isSearching ||
                    [
                      [`Reason ${idx + 1} Number`, reason.number, 'reason front card'],
                      [`Reason ${idx + 1} Title`, reason.title, 'reason front back title'],
                      [`Reason ${idx + 1} Message`, reason.message, 'reason back message'],
                    ].some(([label, val, kw]) =>
                      matchesField(searchQuery, label, val, kw)
                    );
                  if (!hasMatch) return null;

                  return (
                    <div
                      key={reason.id}
                      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                    >
                      <div className="grid grid-cols-[84px_1fr] gap-3">
                        <TextField
                          label={`Reason ${idx + 1} Number`}
                          value={reason.number}
                          searchQuery={searchQuery}
                          keywords="reason front card"
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              reasons: p.reasons.map((item, i) =>
                                i === idx ? { ...item, number: v } : item
                              ),
                            }))
                          }
                        />
                        <TextField
                          label={`Reason ${idx + 1} Title`}
                          value={reason.title}
                          searchQuery={searchQuery}
                          keywords="reason front back title"
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              reasons: p.reasons.map((item, i) =>
                                i === idx ? { ...item, title: v } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <TextAreaField
                        label={`Reason ${idx + 1} Message`}
                        rows={3}
                        value={reason.message}
                        searchQuery={searchQuery}
                        keywords="reason back message"
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            reasons: p.reasons.map((item, i) =>
                              i === idx ? { ...item, message: v } : item
                            ),
                          }))
                        }
                      />
                    </div>
                  );
                })}
              </div>
            </SectionCard>
          )}

          {/* 5. Screen 5 — Personal Letter */}
          {shouldShowSection('letter') && (
            <SectionCard
              title="Screen 5 — Personal Letter"
              subtitle={`Greeting, ${content.letter.paragraphs.length} paragraphs, closing & signature`}
              matchCount={matchCounts.letter}
              isSearching={isSearching}
              isOpen={isSectionOpen('letter')}
              onToggle={() => toggleSection('letter')}
              onPreview={() => focusPreview('letter')}
              isPreviewActive={previewScreen === 'letter'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Chapter Eyebrow"
                  value={content.letterIntro.eyebrow}
                  searchQuery={searchQuery}
                  keywords="birthday letter"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letterIntro: { ...p.letterIntro, eyebrow: v },
                    }))
                  }
                />
                <TextField
                  label="Main Heading"
                  value={content.letterIntro.heading}
                  searchQuery={searchQuery}
                  keywords="birthday letter"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letterIntro: { ...p.letterIntro, heading: v },
                    }))
                  }
                />
              </div>
              <TextAreaField
                label="Subheading"
                rows={2}
                value={content.letterIntro.subheading}
                searchQuery={searchQuery}
                keywords="birthday letter"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    letterIntro: { ...p.letterIntro, subheading: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Open Letter Button"
                  value={content.letterIntro.openButtonLabel}
                  searchQuery={searchQuery}
                  keywords="letter button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letterIntro: { ...p.letterIntro, openButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Opening Animation Label"
                  value={content.letterIntro.openingButtonLabel}
                  searchQuery={searchQuery}
                  keywords="letter button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letterIntro: { ...p.letterIntro, openingButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Fold Back Button"
                  value={content.letterIntro.foldButtonLabel}
                  searchQuery={searchQuery}
                  keywords="letter button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letterIntro: { ...p.letterIntro, foldButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Next Screen Button"
                  value={content.letterIntro.nextButtonLabel}
                  searchQuery={searchQuery}
                  keywords="letter button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letterIntro: { ...p.letterIntro, nextButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Letter Date Label"
                  value={content.letter.date}
                  searchQuery={searchQuery}
                  keywords="letter date"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letter: { ...p.letter, date: v },
                    }))
                  }
                />
                <TextField
                  label="Envelope Stamp Text"
                  value={content.letter.stampText}
                  searchQuery={searchQuery}
                  keywords="letter stamp"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letter: { ...p.letter, stampText: v },
                    }))
                  }
                />
              </div>

              <TextField
                label="Salutation"
                value={content.letter.salutation}
                searchQuery={searchQuery}
                keywords="letter greeting dear"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    letter: { ...p.letter, salutation: v },
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Letter Photo Path"
                  value={content.letter.photo}
                  searchQuery={searchQuery}
                  keywords="letter photo image"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letter: { ...p.letter, photo: v },
                    }))
                  }
                />
                <TextField
                  label="Letter Photo Alt Text"
                  value={content.letter.photoAlt}
                  searchQuery={searchQuery}
                  keywords="letter photo alt"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letter: { ...p.letter, photoAlt: v },
                    }))
                  }
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-700">
                    Letter Paragraphs ({content.letter.paragraphs.length})
                  </span>
                  {!isSearching && (
                    <button
                      type="button"
                      onClick={() =>
                        updateContent((p) => ({
                          ...p,
                          letter: {
                            ...p.letter,
                            paragraphs: [...p.letter.paragraphs, ''],
                          },
                        }))
                      }
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Paragraph
                    </button>
                  )}
                </div>
                {content.letter.paragraphs.map((para, idx) => {
                  const hasMatch =
                    !isSearching ||
                    matchesField(
                      searchQuery,
                      `Paragraph ${idx + 1}`,
                      para,
                      'letter body paragraph'
                    );
                  if (!hasMatch) return null;

                  return (
                    <div
                      key={`letter-p-${idx}`}
                      className="space-y-2 rounded-xl border border-zinc-200 bg-white p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-600">
                          Paragraph {idx + 1}
                        </span>
                        {!isSearching && content.letter.paragraphs.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateContent((p) => ({
                                ...p,
                                letter: {
                                  ...p.letter,
                                  paragraphs: p.letter.paragraphs.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              }))
                            }
                            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        )}
                      </div>
                      <TextAreaField
                        label={`Paragraph ${idx + 1}`}
                        rows={4}
                        value={para}
                        searchQuery={searchQuery}
                        keywords="letter body paragraph"
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            letter: {
                              ...p.letter,
                              paragraphs: p.letter.paragraphs.map((item, i) =>
                                i === idx ? v : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Closing Line"
                  value={content.letter.closing}
                  searchQuery={searchQuery}
                  keywords="letter closing"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letter: { ...p.letter, closing: v },
                    }))
                  }
                />
                <TextField
                  label="Signature"
                  value={content.letter.signature}
                  searchQuery={searchQuery}
                  keywords="letter signature"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      letter: { ...p.letter, signature: v },
                    }))
                  }
                />
              </div>
            </SectionCard>
          )}

          {/* 6. Screen 6 — Final Celebration */}
          {shouldShowSection('final') && (
            <SectionCard
              title="Screen 6 — Final Celebration"
              subtitle="Closing message, Three Wishes button, and footer links"
              matchCount={matchCounts.final}
              isSearching={isSearching}
              isOpen={isSectionOpen('final')}
              onToggle={() => toggleSection('final')}
              onPreview={() => focusPreview('final')}
              isPreviewActive={previewScreen === 'final'}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Eyebrow"
                  value={content.final.eyebrow}
                  searchQuery={searchQuery}
                  keywords="final finale celebration"
                  onChange={(v) =>
                    updateContent((p) => ({ ...p, final: { ...p.final, eyebrow: v } }))
                  }
                />
                <TextField
                  label="Signature Line"
                  value={content.final.signature}
                  searchQuery={searchQuery}
                  keywords="final finale signature"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      final: { ...p.final, signature: v },
                    }))
                  }
                />
              </div>
              <TextAreaField
                label="Main Heading"
                rows={2}
                value={content.final.heading}
                searchQuery={searchQuery}
                keywords="final finale celebration"
                onChange={(v) =>
                  updateContent((p) => ({ ...p, final: { ...p.final, heading: v } }))
                }
              />
              <TextAreaField
                label="Subheading"
                rows={3}
                value={content.final.subheading}
                searchQuery={searchQuery}
                keywords="final finale celebration"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    final: { ...p.final, subheading: v },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Heart Shower Button"
                  value={content.final.showerButtonLabel}
                  searchQuery={searchQuery}
                  keywords="final button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      final: { ...p.final, showerButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Make Your Three Wishes Button"
                  value={content.threeWishes.openFromFinaleLabel}
                  searchQuery={searchQuery}
                  keywords="final wishes button"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: {
                        ...p.threeWishes,
                        openFromFinaleLabel: v,
                      },
                    }))
                  }
                />
                <TextField
                  label="Footer — Celebration Link"
                  value={content.final.footerLinks.celebration}
                  searchQuery={searchQuery}
                  keywords="final footer nav"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      final: {
                        ...p.final,
                        footerLinks: { ...p.final.footerLinks, celebration: v },
                      },
                    }))
                  }
                />
                <TextField
                  label="Footer — Memories Link"
                  value={content.final.footerLinks.memories}
                  searchQuery={searchQuery}
                  keywords="final footer nav"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      final: {
                        ...p.final,
                        footerLinks: { ...p.final.footerLinks, memories: v },
                      },
                    }))
                  }
                />
                <TextField
                  label="Footer — Reasons Link"
                  value={content.final.footerLinks.reasons}
                  searchQuery={searchQuery}
                  keywords="final footer nav"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      final: {
                        ...p.final,
                        footerLinks: { ...p.final.footerLinks, reasons: v },
                      },
                    }))
                  }
                />
                <TextField
                  label="Footer — Letter Link"
                  value={content.final.footerLinks.letter}
                  searchQuery={searchQuery}
                  keywords="final footer nav"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      final: {
                        ...p.final,
                        footerLinks: { ...p.final.footerLinks, letter: v },
                      },
                    }))
                  }
                />
              </div>
            </SectionCard>
          )}

          {/* 7. Screen 7 — Three Wishes */}
          {shouldShowSection('wishes') && (
            <SectionCard
              title="Screen 7 — Three Wishes"
              subtitle="Headings, genie notes, wish cards, buttons & WhatsApp message"
              matchCount={matchCounts.wishes}
              isSearching={isSearching}
              isOpen={isSectionOpen('wishes')}
              onToggle={() => toggleSection('wishes')}
              onPreview={() => focusPreview('wishes')}
              isPreviewActive={previewScreen === 'wishes'}
            >
              <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-3.5">
                <TextField
                  label="WhatsApp Number"
                  value={content.threeWishes.whatsappNumber}
                  searchQuery={searchQuery}
                  keywords="wishes whatsapp phone"
                  placeholder="e.g. 919876543210"
                  hint="International format without + or spaces. Leave blank to let WhatsApp ask who to send to."
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, whatsappNumber: v },
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Eyebrow Label"
                  value={content.threeWishes.eyebrow}
                  searchQuery={searchQuery}
                  keywords="wishes genie"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, eyebrow: v },
                    }))
                  }
                />
                <TextField
                  label="Main Heading"
                  value={content.threeWishes.heading}
                  searchQuery={searchQuery}
                  keywords="wishes genie"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, heading: v },
                    }))
                  }
                />
              </div>

              <TextField
                label="Subtitle"
                value={content.threeWishes.subtitle}
                searchQuery={searchQuery}
                keywords="wishes genie"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    threeWishes: { ...p.threeWishes, subtitle: v },
                  }))
                }
              />

              <TextAreaField
                label="Genie Awake Message"
                rows={2}
                value={content.threeWishes.genieAwakeMessage}
                searchQuery={searchQuery}
                keywords="wishes genie message"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    threeWishes: { ...p.threeWishes, genieAwakeMessage: v },
                  }))
                }
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Wake Genie Button"
                  value={content.threeWishes.wakeButtonLabel}
                  searchQuery={searchQuery}
                  keywords="wishes button lamp"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, wakeButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Tap Lamp Hint"
                  value={content.threeWishes.tapLampHint}
                  searchQuery={searchQuery}
                  keywords="wishes hint lamp"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, tapLampHint: v },
                    }))
                  }
                />
                <TextField
                  label="Progress Heading"
                  value={content.threeWishes.progressHeading}
                  searchQuery={searchQuery}
                  keywords="wishes progress"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, progressHeading: v },
                    }))
                  }
                />
                <TextField
                  label="Progress Unit Label"
                  value={content.threeWishes.progressUnitLabel}
                  searchQuery={searchQuery}
                  keywords="wishes progress"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, progressUnitLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Wish Card Prefix"
                  value={content.threeWishes.wishCardPrefix}
                  searchQuery={searchQuery}
                  keywords="wishes card label"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, wishCardPrefix: v },
                    }))
                  }
                />
                <TextField
                  label="Wish Input Placeholder"
                  value={content.threeWishes.wishPlaceholder}
                  searchQuery={searchQuery}
                  keywords="wishes placeholder input"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, wishPlaceholder: v },
                    }))
                  }
                />
                <TextField
                  label="Empty Wish Hint"
                  value={content.threeWishes.emptyWishHint}
                  searchQuery={searchQuery}
                  keywords="wishes validation hint"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, emptyWishHint: v },
                    }))
                  }
                />
                <TextField
                  label="Send Wish Button"
                  value={content.threeWishes.sendButtonLabel}
                  searchQuery={searchQuery}
                  keywords="wishes button send"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, sendButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Confirm Sent Button"
                  value={content.threeWishes.confirmSentLabel}
                  searchQuery={searchQuery}
                  keywords="wishes button confirm"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, confirmSentLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Reopen WhatsApp Label"
                  value={content.threeWishes.reopenWhatsAppLabel}
                  searchQuery={searchQuery}
                  keywords="wishes button whatsapp"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, reopenWhatsAppLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Awaiting Confirmation Helper"
                  value={content.threeWishes.awaitingConfirmHint}
                  searchQuery={searchQuery}
                  keywords="wishes helper"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, awaitingConfirmHint: v },
                    }))
                  }
                />
                <TextField
                  label="Wish Sent Status"
                  value={content.threeWishes.grantedStatusLabel}
                  searchQuery={searchQuery}
                  keywords="wishes status sent"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, grantedStatusLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Relive Magic Button"
                  value={content.threeWishes.reliveButtonLabel}
                  searchQuery={searchQuery}
                  keywords="wishes button relive"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, reliveButtonLabel: v },
                    }))
                  }
                />
                <TextField
                  label="Continue to Us Link Label"
                  value={content.threeWishes.continueToUsLabel}
                  searchQuery={searchQuery}
                  keywords="wishes link us"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, continueToUsLabel: v },
                    }))
                  }
                />
              </div>

              {/* Three Individual Wish Cards */}
              <div className="space-y-3 pt-1">
                {content.threeWishes.wishes.map((wish, wIdx) => {
                  const hasMatch =
                    !isSearching ||
                    [
                      ['Icon', wish.icon, `wish ${wIdx + 1} icon`],
                      [`Wish ${wIdx + 1} Heading`, wish.title, `wish ${wIdx + 1} card`],
                      [`Wish ${wIdx + 1} Prompt`, wish.description, `wish ${wIdx + 1} description`],
                    ].some(([label, val, kw]) =>
                      matchesField(searchQuery, label, val, kw)
                    );
                  if (!hasMatch) return null;

                  return (
                    <div
                      key={wish.id}
                      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-900">
                          Wish {wIdx + 1}
                        </span>
                        <div className="w-36">
                          <SelectField
                            label="Icon"
                            value={wish.icon}
                            searchQuery={searchQuery}
                            keywords={`wish ${wIdx + 1} icon`}
                            options={[
                              { value: 'sparkles', label: 'Sparkles' },
                              { value: 'heart', label: 'Heart' },
                              { value: 'star', label: 'Star' },
                            ]}
                            onChange={(v) =>
                              updateContent((p) => ({
                                ...p,
                                threeWishes: {
                                  ...p.threeWishes,
                                  wishes: p.threeWishes.wishes.map((item, i) =>
                                    i === wIdx
                                      ? {
                                          ...item,
                                          icon: v as 'sparkles' | 'heart' | 'star',
                                        }
                                      : item
                                  ),
                                },
                              }))
                            }
                          />
                        </div>
                      </div>
                      <TextField
                        label={`Wish ${wIdx + 1} Heading`}
                        value={wish.title}
                        searchQuery={searchQuery}
                        keywords={`wish ${wIdx + 1} card`}
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            threeWishes: {
                              ...p.threeWishes,
                              wishes: p.threeWishes.wishes.map((item, i) =>
                                i === wIdx ? { ...item, title: v } : item
                              ),
                            },
                          }))
                        }
                      />
                      <TextAreaField
                        label={`Wish ${wIdx + 1} Prompt`}
                        rows={2}
                        value={wish.description}
                        searchQuery={searchQuery}
                        keywords={`wish ${wIdx + 1} description`}
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            threeWishes: {
                              ...p.threeWishes,
                              wishes: p.threeWishes.wishes.map((item, i) =>
                                i === wIdx ? { ...item, description: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 border-t border-zinc-200 pt-3">
                <TextField
                  label="Final Celebration Heading"
                  value={content.threeWishes.celebrationHeading}
                  searchQuery={searchQuery}
                  keywords="wishes celebration"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, celebrationHeading: v },
                    }))
                  }
                />
                <TextAreaField
                  label="Final Celebration Message"
                  rows={2}
                  value={content.threeWishes.celebrationMessage}
                  searchQuery={searchQuery}
                  keywords="wishes celebration"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, celebrationMessage: v },
                    }))
                  }
                />
              </div>

              {/* WhatsApp Message Template */}
              <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-3 sm:grid-cols-2">
                <TextField
                  label="WhatsApp Message Heading"
                  value={content.threeWishes.whatsappHeading}
                  searchQuery={searchQuery}
                  keywords="wishes whatsapp template"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, whatsappHeading: v },
                    }))
                  }
                />
                <TextField
                  label="WhatsApp Wish Number Label"
                  value={content.threeWishes.whatsappWishNumberLabel}
                  searchQuery={searchQuery}
                  keywords="wishes whatsapp template"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: {
                        ...p.threeWishes,
                        whatsappWishNumberLabel: v,
                      },
                    }))
                  }
                />
                <TextField
                  label="WhatsApp Wish Body Label"
                  value={content.threeWishes.whatsappBodyLabel}
                  searchQuery={searchQuery}
                  keywords="wishes whatsapp template"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, whatsappBodyLabel: v },
                    }))
                  }
                />
                <TextField
                  label="WhatsApp Message Footer"
                  value={content.threeWishes.whatsappFooter}
                  searchQuery={searchQuery}
                  keywords="wishes whatsapp template"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      threeWishes: { ...p.threeWishes, whatsappFooter: v },
                    }))
                  }
                />
              </div>
            </SectionCard>
          )}

          {/* 8. Screen 8 — Us & Memories */}
          {shouldShowSection('us') && (
            <SectionCard
              title="Us & Memories"
              subtitle={`Main Letter, Memory 1, Memory 2 (4 photos each) & gallery labels`}
              matchCount={matchCounts.us}
              isSearching={isSearching}
              isOpen={isSectionOpen('us')}
              onToggle={() => toggleSection('us')}
              onPreview={() => focusPreview('us', null)}
              isPreviewActive={previewScreen === 'us'}
            >
              <UsMemoriesEditor
                content={content}
                updateContent={updateContent}
                searchQuery={searchQuery}
                previewUsMemoryId={previewUsMemoryId}
                isPreviewActive={previewScreen === 'us'}
                onFocusPreview={(memoryId) => focusPreview('us', memoryId)}
              />
            </SectionCard>
          )}
        </section>

        {/* RIGHT COLUMN: Real-Time Live Preview Pane */}
        <aside
          className={`${
            mobileTab === 'edit' ? 'hidden lg:block' : 'block'
          } ${desktopLayout === 'editor' ? 'lg:hidden' : ''} ${
            desktopLayout === 'split'
              ? 'lg:flex lg:h-[calc(100svh-63px)] lg:flex-col'
              : 'min-h-[calc(100svh-63px)]'
          } bg-zinc-100`}
        >
          {/* Preview Screen Selector Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-white px-3 py-2.5 sm:px-4">
            <div className="soft-scroll flex min-w-0 items-center gap-1.5 overflow-x-auto">
              <span className="mr-1 shrink-0 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                Live Preview
              </span>
              {PREVIEW_SCREENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setPreviewScreen(s.id);
                    if (s.id === 'us') {
                      setPreviewUsMemoryId(null);
                    }
                  }}
                  title={s.title}
                  className={`min-h-[32px] shrink-0 cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    previewScreen === s.id
                      ? 'bg-[#be466a] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  S{s.shortLabel}: {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Live Screen Frame */}
          <div className="flex-1 overflow-y-auto bg-[#fff7f9]">
            {renderPreviewContent()}
          </div>
        </aside>
      </div>
    </div>
  );
};
