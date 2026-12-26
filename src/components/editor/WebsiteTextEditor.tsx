import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Columns2,
  Copy,
  Download,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  Save,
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

type SectionId =
  | 'global'
  | 'landing'
  | 'celebration'
  | 'memories'
  | 'reasons'
  | 'letter'
  | 'final'
  | 'us';

type DesktopLayout = 'split' | 'editor' | 'preview';
type MobileTab = 'edit' | 'preview';

interface WebsiteTextEditorProps {
  currentScreen: ScreenId;
  onClose: () => void;
}

const PREVIEW_SCREENS: { id: ScreenId; shortLabel: string; title: string }[] = [
  { id: 'landing', shortLabel: '1', title: 'Welcome / Envelope' },
  { id: 'celebration', shortLabel: '2', title: 'Birthday Cake' },
  { id: 'memories', shortLabel: '3', title: 'Memories Gallery' },
  { id: 'reasons', shortLabel: '4', title: 'Eight Reasons' },
  { id: 'letter', shortLabel: '5', title: 'Personal Letter' },
  { id: 'final', shortLabel: '6', title: 'Final Celebration' },
  { id: 'us', shortLabel: '7', title: 'A Little Place Called Us' },
];

const ALL_SECTIONS: SectionId[] = [
  'global',
  'landing',
  'celebration',
  'memories',
  'reasons',
  'letter',
  'final',
  'us',
];

const TextField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
}> = ({ label, value, onChange, hint, placeholder }) => (
  <label className="block space-y-1.5">
    <span className="block text-xs font-medium text-zinc-700">{label}</span>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[#be466a] focus:outline-none focus:ring-2 focus:ring-[#be466a]/15"
    />
    {hint && <span className="block text-[11px] text-zinc-500">{hint}</span>}
  </label>
);

const TextAreaField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
}> = ({ label, value, onChange, rows = 3, hint, placeholder }) => (
  <label className="block space-y-1.5">
    <span className="block text-xs font-medium text-zinc-700">{label}</span>
    <textarea
      value={value}
      rows={rows}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[#be466a] focus:outline-none focus:ring-2 focus:ring-[#be466a]/15"
    />
    {hint && <span className="block text-[11px] text-zinc-500">{hint}</span>}
  </label>
);

const SectionAccordion: React.FC<{
  id: SectionId;
  title: string;
  subtitle: string;
  isOpen: boolean;
  onToggle: () => void;
  onPreview?: () => void;
  isPreviewActive?: boolean;
  children: React.ReactNode;
}> = ({
  title,
  subtitle,
  isOpen,
  onToggle,
  onPreview,
  isPreviewActive = false,
  children,
}) => (
  <div
    className={`overflow-hidden rounded-xl border bg-white transition-colors ${
      isPreviewActive ? 'border-[#d76386]/60 ring-1 ring-[#d76386]/20' : 'border-zinc-200'
    }`}
  >
    <div className="flex items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
      >
        {isOpen ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />
        )}
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-zinc-900">{title}</h2>
          <p className="truncate text-xs text-zinc-500">{subtitle}</p>
        </div>
      </button>

      {onPreview && (
        <button
          type="button"
          onClick={onPreview}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            isPreviewActive
              ? 'border-[#be466a] bg-[#fdf2f5] text-[#a53557]'
              : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Preview</span>
        </button>
      )}
    </div>

    {isOpen && (
      <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/40 px-4 py-4 sm:px-5 sm:py-5">
        {children}
      </div>
    )}
  </div>
);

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
  const [desktopLayout, setDesktopLayout] = useState<DesktopLayout>('split');
  const [mobileTab, setMobileTab] = useState<MobileTab>('edit');
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>({
    global: false,
    landing: currentScreen === 'landing',
    celebration: currentScreen === 'celebration',
    memories: currentScreen === 'memories',
    reasons: currentScreen === 'reasons',
    letter: currentScreen === 'letter',
    final: currentScreen === 'final',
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

  const toggleSection = (id: SectionId) => {
    setOpenSections((prev) => {
      const nextOpen = !prev[id];
      if (nextOpen && id !== 'global') {
        setPreviewScreen(id);
      }
      return { ...prev, [id]: nextOpen };
    });
  };

  const focusPreview = (screen: ScreenId) => {
    setPreviewScreen(screen);
    if (desktopLayout === 'editor') {
      setDesktopLayout('split');
    }
    setMobileTab('preview');
  };

  const setAllSections = (open: boolean) => {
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

  const renderPreviewContent = () => {
    return (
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
        {previewScreen === 'us' && (
          <LittlePlaceUsScreen
            onNavigate={setPreviewScreen}
            onTriggerBurst={noopBurst}
            isPreview
          />
        )}
      </div>
    );
  };

  return (
    <div className="min-h-[100svh] bg-zinc-50 text-zinc-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Website</span>
            </button>
            <div className="min-w-0 hidden sm:block">
              <h1 className="truncate text-sm font-semibold text-zinc-900">
                Website Text Editor
              </h1>
              <p className="truncate text-[11px] text-zinc-500">
                {hasUnsavedChanges
                  ? 'Unsaved edits in view — click Save Draft to keep after refresh'
                  : hasDraft && formattedSavedTime
                  ? `Draft saved in this browser · ${formattedSavedTime}`
                  : 'Showing original source text'}
              </p>
            </div>
          </div>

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
              Split Preview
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
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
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
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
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
      </header>

      {/* Main Responsive Workspace */}
      <div
        className={`mx-auto max-w-[1600px] ${
          desktopLayout === 'split'
            ? 'lg:grid lg:grid-cols-[minmax(420px,540px)_1fr]'
            : ''
        }`}
      >
        {/* LEFT COLUMN: Controls + Screen-wise Editor Fields */}
        <section
          className={`space-y-5 px-4 py-5 sm:px-6 ${
            mobileTab === 'preview' ? 'hidden lg:block' : 'block'
          } ${desktopLayout === 'preview' ? 'lg:hidden' : ''} ${
            desktopLayout === 'split'
              ? 'lg:h-[calc(100svh-61px)] lg:overflow-y-auto lg:border-r lg:border-zinc-200'
              : 'mx-auto max-w-4xl'
          }`}
        >
          {/* Publish Changes Notice (Render static site honesty) */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div className="space-y-1.5">
                <h2 className="text-sm font-semibold text-amber-950">
                  Publish Changes (Important for Render)
                </h2>
                <p>
                  This is a static website hosted on <strong>Render</strong>. Drafts
                  saved here are stored only in <strong>this browser’s localStorage</strong>{' '}
                  and do <strong>not</strong> update the live website for other visitors.
                </p>
                <p>
                  To publish finalized edits: click{' '}
                  <strong>Export Changes (JSON)</strong> (or <strong>Copy JSON</strong>),
                  apply those texts to{' '}
                  <code className="rounded bg-amber-100/80 px-1 py-0.5 font-mono text-[11px]">
                    src/data/birthdayContent.ts
                  </code>{' '}
                  in the project source code, commit to GitHub, and redeploy on Render.
                </p>
              </div>
            </div>
          </div>

          {/* Primary Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#be466a] px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#a63759] whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export Changes (JSON)
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Changes (JSON)
            </button>

            <button
              type="button"
              onClick={() => {
                setShowRestoreConfirm((v) => !v);
                setShowImportPanel(false);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Original
            </button>
          </div>

          {/* Inline Notification */}
          {notice && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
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
                  className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 font-medium text-white hover:bg-rose-700"
                >
                  Yes, Restore Original
                </button>
                <button
                  type="button"
                  onClick={() => setShowRestoreConfirm(false)}
                  className="cursor-pointer rounded-lg border border-rose-200 bg-white px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-100"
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
                <h3 className="text-sm font-semibold text-zinc-900">
                  Import Changes (JSON)
                </h3>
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
                Upload a previously exported JSON file or paste it below. Photo paths,
                frame styles, and layout tilts are safely preserved.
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
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100"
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
                  className="cursor-pointer rounded-lg bg-[#be466a] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#a63759]"
                >
                  Apply & Save Draft
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImportText('');
                    setShowImportPanel(false);
                  }}
                  className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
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

          {/* Section Expand Controls */}
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs font-medium text-zinc-500">
              All 7 screens · changes update live preview instantly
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

          {/* 0. Global & Navigation */}
          <SectionAccordion
            id="global"
            title="Global & Navigation"
            subtitle="Top bar title, chapter links, and Envelope button"
            isOpen={openSections.global}
            onToggle={() => toggleSection('global')}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Top Bar Brand Title"
                value={content.brandTitle}
                onChange={(v) => updateContent((p) => ({ ...p, brandTitle: v }))}
              />
              <TextField
                label="Recipient Name"
                value={content.recipientName}
                onChange={(v) => updateContent((p) => ({ ...p, recipientName: v }))}
              />
              <TextField
                label="Sender Signature (Meta)"
                value={content.senderSignature}
                onChange={(v) => updateContent((p) => ({ ...p, senderSignature: v }))}
              />
              <TextField
                label="Envelope Return Button"
                value={content.navigation.envelopeButtonLabel}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    navigation: { ...p.navigation, final: v },
                  }))
                }
              />
              <TextField
                label="Nav Link — Screen 7"
                value={content.navigation.us}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    navigation: { ...p.navigation, us: v },
                  }))
                }
              />
            </div>
          </SectionAccordion>

          {/* 1. Screen 1 — Landing / Envelope */}
          <SectionAccordion
            id="landing"
            title="Screen 1 — Welcome / Envelope"
            subtitle="Opening greeting, envelope card note, and surprise button"
            isOpen={openSections.landing}
            onToggle={() => toggleSection('landing')}
            onPreview={() => focusPreview('landing')}
            isPreviewActive={previewScreen === 'landing'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Small Eyebrow Label"
                value={content.landing.eyebrow}
                onChange={(v) =>
                  updateContent((p) => ({ ...p, landing: { ...p.landing, eyebrow: v } }))
                }
              />
              <TextField
                label="Main Heading"
                value={content.landing.heading}
                onChange={(v) =>
                  updateContent((p) => ({ ...p, landing: { ...p.landing, heading: v } }))
                }
              />
              <TextField
                label="Envelope Card Note"
                value={content.landing.envelopeNote}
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
              onChange={(v) =>
                updateContent((p) => ({ ...p, landing: { ...p.landing, subtext: v } }))
              }
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Open Surprise Button"
                value={content.landing.buttonLabel}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    landing: { ...p.landing, openingLabel: v },
                  }))
                }
              />
            </div>
          </SectionAccordion>

          {/* 2. Screen 2 — Birthday Celebration / Cake */}
          <SectionAccordion
            id="celebration"
            title="Screen 2 — Birthday Celebration / Cake"
            subtitle="Heading, candle hints, wish message, and cake buttons"
            isOpen={openSections.celebration}
            onToggle={() => toggleSection('celebration')}
            onPreview={() => focusPreview('celebration')}
            isPreviewActive={previewScreen === 'celebration'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Chapter Eyebrow"
                value={content.celebration.eyebrow}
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
              rows={2}
              value={content.celebration.subheading}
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
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  celebration: { ...p.celebration, wishRevealedTitle: v },
                }))
              }
            />
            <TextAreaField
              label="Wish Revealed Birthday Message"
              rows={3}
              value={content.celebration.wishRevealedBody}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    celebration: { ...p.celebration, nextButtonLabel: v },
                  }))
                }
              />
            </div>
          </SectionAccordion>

          {/* 3. Screen 3 — Memories Gallery */}
          <SectionAccordion
            id="memories"
            title="Screen 3 — Memories Gallery"
            subtitle={`Intro text and all ${content.memories.length} Polaroid captions & stories`}
            isOpen={openSections.memories}
            onToggle={() => toggleSection('memories')}
            onPreview={() => focusPreview('memories')}
            isPreviewActive={previewScreen === 'memories'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Chapter Eyebrow"
                value={content.memoriesIntro.eyebrow}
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
              rows={2}
              value={content.memoriesIntro.subheading}
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  memoriesIntro: { ...p.memoriesIntro, subheading: v },
                }))
              }
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Counter Word (e.g. 'of')"
                value={content.memoriesIntro.counterOfLabel}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    memoriesIntro: { ...p.memoriesIntro, nextButtonLabel: v },
                  }))
                }
              />
            </div>

            <div className="space-y-3 pt-2">
              {content.memories.map((mem, idx) => (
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
                      <p className="truncate text-[11px] text-zinc-500">{mem.id}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <TextField
                      label="Label / Date"
                      value={mem.dateLabel}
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
                      label="Polaroid Caption"
                      value={mem.caption}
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
                    label="Fullscreen Story Note"
                    rows={2}
                    value={mem.story}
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
                    label="Accessibility Alt Text"
                    value={mem.alt}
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
              ))}
            </div>
          </SectionAccordion>

          {/* 4. Screen 4 — Eight Reasons / Heart Cards */}
          <SectionAccordion
            id="reasons"
            title="Screen 4 — Reasons / Heart Cards"
            subtitle={`Intro text and all ${content.reasons.length} heart cards`}
            isOpen={openSections.reasons}
            onToggle={() => toggleSection('reasons')}
            onPreview={() => focusPreview('reasons')}
            isPreviewActive={previewScreen === 'reasons'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Chapter Eyebrow"
                value={content.reasonsIntro.eyebrow}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    reasonsIntro: { ...p.reasonsIntro, counterOpenedLabel: v },
                  }))
                }
              />
              <TextField
                label="Card Back Prefix (e.g. 'Reason')"
                value={content.reasonsIntro.reasonCardPrefix}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    reasonsIntro: { ...p.reasonsIntro, nextButtonLabel: v },
                  }))
                }
              />
            </div>

            <div className="space-y-3 pt-2">
              {content.reasons.map((reason, idx) => (
                <div
                  key={reason.id}
                  className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                >
                  <div className="grid grid-cols-[80px_1fr] gap-3">
                    <TextField
                      label="No."
                      value={reason.number}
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
                      label={`Heart Card ${idx + 1} Title`}
                      value={reason.title}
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
                    label="Card Message"
                    rows={2}
                    value={reason.message}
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
              ))}
            </div>
          </SectionAccordion>

          {/* 5. Screen 5 — Personal Letter */}
          <SectionAccordion
            id="letter"
            title="Screen 5 — Personal Letter"
            subtitle={`Envelope heading, salutation, ${content.letter.paragraphs.length} paragraphs, and signature`}
            isOpen={openSections.letter}
            onToggle={() => toggleSection('letter')}
            onPreview={() => focusPreview('letter')}
            isPreviewActive={previewScreen === 'letter'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Chapter Eyebrow"
                value={content.letterIntro.eyebrow}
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
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  letter: { ...p.letter, salutation: v },
                }))
              }
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  Letter Paragraphs ({content.letter.paragraphs.length})
                </span>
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Paragraph
                </button>
              </div>
              {content.letter.paragraphs.map((para, idx) => (
                <div
                  key={`letter-p-${idx}`}
                  className="space-y-2 rounded-xl border border-zinc-200 bg-white p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                      Paragraph {idx + 1}
                    </span>
                    {content.letter.paragraphs.length > 1 && (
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
                  <textarea
                    rows={3}
                    value={para}
                    onChange={(e) =>
                      updateContent((p) => ({
                        ...p,
                        letter: {
                          ...p.letter,
                          paragraphs: p.letter.paragraphs.map((item, i) =>
                            i === idx ? e.target.value : item
                          ),
                        },
                      }))
                    }
                    className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm leading-relaxed text-zinc-900 focus:border-[#be466a] focus:outline-none focus:ring-2 focus:ring-[#be466a]/15"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Closing Line"
                value={content.letter.closing}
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
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    letter: { ...p.letter, signature: v },
                  }))
                }
              />
            </div>
          </SectionAccordion>

          {/* 6. Screen 6 — Final Celebration */}
          <SectionAccordion
            id="final"
            title="Screen 6 — Final Celebration"
            subtitle="Closing message, buttons, Screen 7 link, and footer links"
            isOpen={openSections.final}
            onToggle={() => toggleSection('final')}
            onPreview={() => focusPreview('final')}
            isPreviewActive={previewScreen === 'final'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={content.final.eyebrow}
                onChange={(v) =>
                  updateContent((p) => ({ ...p, final: { ...p.final, eyebrow: v } }))
                }
              />
              <TextField
                label="Signature Line"
                value={content.final.signature}
                onChange={(v) =>
                  updateContent((p) => ({ ...p, final: { ...p.final, signature: v } }))
                }
              />
            </div>
            <TextAreaField
              label="Main Heading"
              rows={2}
              value={content.final.heading}
              onChange={(v) =>
                updateContent((p) => ({ ...p, final: { ...p.final, heading: v } }))
              }
            />
            <TextAreaField
              label="Subheading"
              rows={2}
              value={content.final.subheading}
              onChange={(v) =>
                updateContent((p) => ({ ...p, final: { ...p.final, subheading: v } }))
              }
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Heart Shower Button"
                value={content.final.showerButtonLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    final: { ...p.final, showerButtonLabel: v },
                  }))
                }
              />
              <TextField
                label="Replay Button"
                value={content.final.replayButtonLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    final: { ...p.final, replayButtonLabel: v },
                  }))
                }
              />
              <TextField
                label="Link to Screen 7"
                value={content.littlePlaceUs.openFromFinaleLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, openFromFinaleLabel: v },
                  }))
                }
              />
              <TextField
                label="Footer — Celebration Link"
                value={content.final.footerLinks.celebration}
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
          </SectionAccordion>

          {/* 7. Screen 7 — Special Photo Corner */}
          <SectionAccordion
            id="us"
            title="Screen 7 — A Little Place Called Us ♡"
            subtitle={`Journal text, audio labels, ending line, and ${content.littlePlaceUs.photos.length} photo slots`}
            isOpen={openSections.us}
            onToggle={() => toggleSection('us')}
            onPreview={() => focusPreview('us')}
            isPreviewActive={previewScreen === 'us'}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Eyebrow Label"
                value={content.littlePlaceUs.eyebrow}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, eyebrow: v },
                  }))
                }
              />
              <TextField
                label="Main Heading"
                value={content.littlePlaceUs.heading}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, heading: v },
                  }))
                }
              />
              <TextField
                label="Journal Date / Caption"
                value={content.littlePlaceUs.journalDate}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, journalDate: v },
                  }))
                }
              />
              <TextField
                label="Film Strip Label"
                value={content.littlePlaceUs.filmStripLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, filmStripLabel: v },
                  }))
                }
              />
            </div>
            <TextAreaField
              label="Subtitle"
              rows={2}
              value={content.littlePlaceUs.subtitle}
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, subtitle: v },
                }))
              }
            />
            <TextAreaField
              label="Heartfelt Paragraph"
              rows={3}
              value={content.littlePlaceUs.paragraph}
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, paragraph: v },
                }))
              }
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Film Strip Tag"
                value={content.littlePlaceUs.filmStripTag}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, filmStripTag: v },
                  }))
                }
              />
              <TextField
                label="Photo Slot Prefix"
                value={content.littlePlaceUs.photoPrefix}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, photoPrefix: v },
                  }))
                }
              />
              <TextField
                label="Empty Slot Hint"
                value={content.littlePlaceUs.emptySlotHint}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, emptySlotHint: v },
                  }))
                }
              />
              <TextField
                label="Autoplay Fallback Button"
                value={content.littlePlaceUs.playSongButtonLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, playSongButtonLabel: v },
                  }))
                }
              />
              <TextField
                label="Audio Play Label"
                value={content.littlePlaceUs.audioPlayLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, audioPlayLabel: v },
                  }))
                }
              />
              <TextField
                label="Audio Pause Label"
                value={content.littlePlaceUs.audioPauseLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, audioPauseLabel: v },
                  }))
                }
              />
              <TextField
                label="Lightbox Counter Word ('of')"
                value={content.littlePlaceUs.counterOfLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, counterOfLabel: v },
                  }))
                }
              />
              <TextField
                label="Heart Shower Button"
                value={content.littlePlaceUs.showerButtonLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, showerButtonLabel: v },
                  }))
                }
              />
              <TextField
                label="Replay Button"
                value={content.littlePlaceUs.replayButtonLabel}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: { ...p.littlePlaceUs, replayButtonLabel: v },
                  }))
                }
              />
            </div>
            <TextAreaField
              label="Closing Handwritten Line"
              rows={2}
              value={content.littlePlaceUs.endingLine}
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, endingLine: v },
                }))
              }
            />

            <div className="space-y-3 pt-2">
              {content.littlePlaceUs.photos.map((slot, idx) => (
                <div
                  key={slot.id}
                  className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-900">
                      Outing Slot {slot.number} ({slot.frame})
                    </span>
                    <span className="text-[11px] text-zinc-400">{slot.id}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <TextField
                      label="Stamp / Frame Label"
                      value={slot.stamp ?? ''}
                      onChange={(v) =>
                        updateContent((p) => ({
                          ...p,
                          littlePlaceUs: {
                            ...p.littlePlaceUs,
                            photos: p.littlePlaceUs.photos.map((item, i) =>
                              i === idx ? { ...item, stamp: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <TextField
                      label="Caption"
                      value={slot.caption}
                      onChange={(v) =>
                        updateContent((p) => ({
                          ...p,
                          littlePlaceUs: {
                            ...p.littlePlaceUs,
                            photos: p.littlePlaceUs.photos.map((item, i) =>
                              i === idx ? { ...item, caption: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <TextAreaField
                    label="Memory Note (Fullscreen)"
                    rows={2}
                    value={slot.note}
                    onChange={(v) =>
                      updateContent((p) => ({
                        ...p,
                        littlePlaceUs: {
                          ...p.littlePlaceUs,
                          photos: p.littlePlaceUs.photos.map((item, i) =>
                            i === idx ? { ...item, note: v } : item
                          ),
                        },
                      }))
                    }
                  />
                  <TextField
                    label="Accessibility Alt Text"
                    value={slot.alt}
                    onChange={(v) =>
                      updateContent((p) => ({
                        ...p,
                        littlePlaceUs: {
                          ...p.littlePlaceUs,
                          photos: p.littlePlaceUs.photos.map((item, i) =>
                            i === idx ? { ...item, alt: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </SectionAccordion>
        </section>

        {/* RIGHT COLUMN: Real-Time Live Preview Pane */}
        <aside
          className={`${
            mobileTab === 'edit' ? 'hidden lg:block' : 'block'
          } ${desktopLayout === 'editor' ? 'lg:hidden' : ''} ${
            desktopLayout === 'split'
              ? 'lg:flex lg:h-[calc(100svh-61px)] lg:flex-col'
              : 'min-h-[calc(100svh-61px)]'
          } bg-zinc-100`}
        >
          {/* Preview Screen Selector Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 bg-white px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
              <span className="mr-1 shrink-0 text-[11px] font-semibold tracking-wide text-zinc-500 uppercase">
                Live Preview
              </span>
              {PREVIEW_SCREENS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setPreviewScreen(s.id)}
                  title={s.title}
                  className={`shrink-0 cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    previewScreen === s.id
                      ? 'bg-[#be466a] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  S{s.shortLabel}: {s.title.split(' ')[0]}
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
