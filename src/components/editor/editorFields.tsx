import React from 'react';
import { ChevronDown, ChevronRight, Eye } from 'lucide-react';

export const FRAMING_OPTIONS: { value: string; label: string }[] = [
  { value: '50% 0%', label: 'Top' },
  { value: '50% 20%', label: 'Upper' },
  { value: '50% 35%', label: 'Slightly Upper' },
  { value: '50% 50%', label: 'Center' },
  { value: '50% 58%', label: 'Portrait Upper-Body' },
  { value: '50% 65%', label: 'Lower-Center' },
  { value: '50% 80%', label: 'Lower' },
  { value: '50% 95%', label: 'Near Bottom' },
  { value: '50% 100%', label: 'Full Subject / Bottom' },
];

export interface SearchableTextEntry {
  label: string;
  value: string;
  keywords?: string;
}

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function matchesField(
  query: string,
  label: string,
  value: string,
  keywords = ''
): boolean {
  const q = normalizeQuery(query);
  if (!q) return true;
  const hay = `${label} ${value} ${keywords}`.toLowerCase();
  return q.split(/\s+/).every((token) => hay.includes(token));
}

export function countMatches(
  query: string,
  entries: SearchableTextEntry[]
): number {
  const q = normalizeQuery(query);
  if (!q) return entries.length;
  return entries.filter((entry) =>
    matchesField(q, entry.label, entry.value, entry.keywords)
  ).length;
}

export const TextField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  searchQuery?: string;
  keywords?: string;
}> = ({
  label,
  value,
  onChange,
  hint,
  placeholder,
  searchQuery = '',
  keywords = '',
}) => {
  if (!matchesField(searchQuery, label, value, keywords)) {
    return null;
  }

  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-zinc-700">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-[42px] w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-base text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[#be466a] focus:outline-none focus:ring-2 focus:ring-[#be466a]/15 sm:text-sm"
      />
      {hint && <span className="block text-[11px] leading-snug text-zinc-500">{hint}</span>}
    </label>
  );
};

export const TextAreaField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
  searchQuery?: string;
  keywords?: string;
}> = ({
  label,
  value,
  onChange,
  rows = 3,
  hint,
  placeholder,
  searchQuery = '',
  keywords = '',
}) => {
  if (!matchesField(searchQuery, label, value, keywords)) {
    return null;
  }

  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-zinc-700">{label}</span>
      <textarea
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-base leading-relaxed text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[#be466a] focus:outline-none focus:ring-2 focus:ring-[#be466a]/15 sm:text-sm"
      />
      {hint && <span className="block text-[11px] leading-snug text-zinc-500">{hint}</span>}
    </label>
  );
};

export const SelectField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  searchQuery?: string;
  keywords?: string;
}> = ({ label, value, onChange, options, searchQuery = '', keywords = '' }) => {
  if (!matchesField(searchQuery, label, value, keywords)) {
    return null;
  }

  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-zinc-700">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[42px] w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-base text-zinc-900 transition-colors focus:border-[#be466a] focus:outline-none focus:ring-2 focus:ring-[#be466a]/15 sm:text-sm"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
};

export const SectionCard: React.FC<{
  title: string;
  subtitle: string;
  matchCount?: number;
  isSearching?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onPreview?: () => void;
  previewLabel?: string;
  isPreviewActive?: boolean;
  children: React.ReactNode;
}> = ({
  title,
  subtitle,
  matchCount,
  isSearching = false,
  isOpen,
  onToggle,
  onPreview,
  previewLabel = 'Preview',
  isPreviewActive = false,
  children,
}) => (
  <div
    className={`overflow-hidden rounded-2xl border bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)] transition-colors ${
      isPreviewActive
        ? 'border-[#d76386]/65 ring-1 ring-[#d76386]/20'
        : 'border-zinc-200/90'
    }`}
  >
    <div className="flex items-center justify-between gap-2 px-3.5 py-3.5 sm:px-5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex min-h-[36px] min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
      >
        {isOpen ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold text-zinc-900">{title}</h2>
            {isSearching && typeof matchCount === 'number' && matchCount > 0 && (
              <span className="shrink-0 rounded-md bg-[#fdf2f5] px-1.5 py-0.5 text-[11px] font-medium text-[#a53557] tabular-nums">
                {matchCount}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-zinc-500">{subtitle}</p>
        </div>
      </button>

      {onPreview && (
        <button
          type="button"
          onClick={onPreview}
          className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            isPreviewActive
              ? 'border-[#be466a] bg-[#fdf2f5] text-[#a53557]'
              : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100'
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{previewLabel}</span>
        </button>
      )}
    </div>

    {isOpen && (
      <div className="space-y-4 border-t border-zinc-100 bg-zinc-50/45 px-3.5 py-4 sm:px-5 sm:py-5">
        {children}
      </div>
    )}
  </div>
);

export const SubSectionCard: React.FC<{
  title: string;
  subtitle?: string;
  isOpen: boolean;
  onToggle: () => void;
  onPreview?: () => void;
  previewLabel?: string;
  isPreviewActive?: boolean;
  badge?: string;
  children: React.ReactNode;
}> = ({
  title,
  subtitle,
  isOpen,
  onToggle,
  onPreview,
  previewLabel = 'Preview',
  isPreviewActive = false,
  badge,
  children,
}) => (
  <div
    className={`overflow-hidden rounded-xl border bg-white transition-colors ${
      isPreviewActive ? 'border-[#d76386]/60 ring-1 ring-[#d76386]/15' : 'border-zinc-200'
    }`}
  >
    <div className="flex items-center justify-between gap-2 px-3.5 py-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex min-h-[34px] min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
      >
        {isOpen ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-zinc-500" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500" />
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-[13px] font-semibold text-zinc-900">{title}</p>
            {badge && (
              <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
                {badge}
              </span>
            )}
          </div>
          {subtitle && <p className="truncate text-[11px] text-zinc-500">{subtitle}</p>}
        </div>
      </button>

      {onPreview && (
        <button
          type="button"
          onClick={onPreview}
          className={`inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
            isPreviewActive
              ? 'border-[#be466a] bg-[#fdf2f5] text-[#a53557]'
              : 'border-[#e8c6d1] bg-[#fff7f9] text-[#8f304d] hover:bg-[#fceaf0]'
          }`}
        >
          <Eye className="h-3 w-3" />
          <span>{previewLabel}</span>
        </button>
      )}
    </div>

    {isOpen && (
      <div className="space-y-3.5 border-t border-zinc-100 bg-white px-3.5 py-3.5 sm:px-4 sm:py-4">
        {children}
      </div>
    )}
  </div>
);
