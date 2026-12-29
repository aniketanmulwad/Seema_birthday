import React, { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { BirthdayContent, UsGalleryFrameSize } from '../../data/birthdayContent';
import {
  FRAMING_OPTIONS,
  matchesField,
  normalizeQuery,
  SelectField,
  SubSectionCard,
  TextAreaField,
  TextField,
} from './editorFields';

interface UsMemoriesEditorProps {
  content: BirthdayContent;
  updateContent: (
    updater: BirthdayContent | ((prev: BirthdayContent) => BirthdayContent)
  ) => void;
  searchQuery: string;
  previewUsMemoryId: string | null;
  isPreviewActive: boolean;
  onFocusPreview: (memoryId: string | null) => void;
}

export const UsMemoriesEditor: React.FC<UsMemoriesEditorProps> = ({
  content,
  updateContent,
  searchQuery,
  previewUsMemoryId,
  isPreviewActive,
  onFocusPreview,
}) => {
  const us = content.littlePlaceUs;
  const isSearching = normalizeQuery(searchQuery).length > 0;

  const [openLetter, setOpenLetter] = useState(false);
  const [openMemoryIds, setOpenMemoryIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    us.memories.forEach((m) => {
      initial[m.id] = true;
    });
    return initial;
  });
  const [openMediaByMemory, setOpenMediaByMemory] = useState<Record<string, boolean>>({});
  const [openLabels, setOpenLabels] = useState(false);

  const toggleMemory = (id: string) => {
    setOpenMemoryIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleMedia = (id: string) => {
    setOpenMediaByMemory((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const letterHasMatch =
    !isSearching ||
    [
      ['Letter Heading', us.heading, 'us main title'],
      ['Subtitle under Heading', us.subtitle, 'us letter'],
      ['Eyebrow Label', us.eyebrow, 'us header'],
      ['Journal Date Line', us.journalDate, 'us date'],
      ['Centered Greeting', us.letterSalutation, 'dear seema salutation'],
      ['Closing Line', us.letterClosing, 'us letter'],
      ['Signature', us.letterSignature, 'us letter'],
      ['Top Photo Path', us.letterPhoto.image, 'polaroid photo image'],
      ['Top Photo Caption', us.letterPhoto.caption, 'polaroid photo caption'],
      ['Top Photo Alt Text', us.letterPhoto.alt, 'polaroid alt'],
      ...us.letterBlocks.flatMap((b, i) => [
        [`Paragraph ${i + 1} Label`, b.label ?? '', `letter paragraph ${i + 1}`],
        [`Paragraph ${i + 1} Text`, b.text, `letter paragraph ${i + 1}`],
      ]),
    ].some(([label, val, kw]) => matchesField(searchQuery, label, val, kw));

  const labelsHasMatch =
    !isSearching ||
    [
      ['Memories Section Eyebrow', us.memoriesSectionEyebrow, 'gallery section'],
      ['Memories Section Heading', us.memoriesSectionHeading, 'chapters heading'],
      ['Memories Section Subheading', us.memoriesSectionSubheading, 'chapters description'],
      ['Open Memory Button', us.openMemoryLabel, 'button'],
      ['Back to Memories Button', us.backToMemoriesLabel, 'button navigation'],
      ['Previous Memory Label', us.previousMemoryLabel, 'navigation'],
      ['Next Memory Label', us.nextMemoryLabel, 'navigation'],
      ['Gallery Heading', us.gallerySectionLabel, 'saved photographs gallery'],
      ['Full Story Heading', us.storySectionLabel, 'story heading'],
      ['Memory Label Prefix', us.memoryPrefix, 'memory badge counter'],
      ['Chapter Label Prefix', us.chapterPrefix, 'chapter label'],
      ['Counter Word (of)', us.counterOfLabel, 'counter'],
      ['Frame Label (Singular)', us.frameSingularLabel, 'gallery frame'],
      ['Frame Label (Plural)', us.framePluralLabel, 'gallery frames'],
      ['Photo Slot Label (Singular)', us.photoSlotSingularLabel, 'photo slot card'],
      ['Photo Slot Label (Plural)', us.photoSlotPluralLabel, 'photo slots card'],
      ['Photo Prefix', us.photoPrefix, 'photo stamp'],
      ['Empty Photo Slot Hint', us.emptyPhotoHint, 'empty placeholder'],
      ['Autoplay Fallback Button', us.playSongButtonLabel, 'music song audio'],
      ['Audio Play Label', us.audioPlayLabel, 'music audio button'],
      ['Audio Pause Label', us.audioPauseLabel, 'music audio button'],
      ['Heart Shower Button', us.showerButtonLabel, 'button'],
      ['Replay Button', us.replayButtonLabel, 'button'],
      ['Closing Handwritten Line', us.endingLine, 'footer ending'],
    ].some(([label, val, kw]) => matchesField(searchQuery, label, val, kw));

  return (
    <div className="space-y-3.5">
      {/* Quick Preview Jump Bar */}
      {!isSearching && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2">
          <span className="mr-1 text-[11px] font-medium text-zinc-500">
            Jump preview:
          </span>
          <button
            type="button"
            onClick={() => onFocusPreview(null)}
            className={`min-h-[30px] cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              isPreviewActive && previewUsMemoryId === null
                ? 'bg-[#be466a] text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
            }`}
          >
            Main Letter
          </button>
          {us.memories.map((mem, idx) => (
            <button
              key={mem.id}
              type="button"
              onClick={() => onFocusPreview(mem.id)}
              className={`min-h-[30px] cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                isPreviewActive && previewUsMemoryId === mem.id
                  ? 'bg-[#be466a] text-white'
                  : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
              }`}
            >
              Memory {idx + 1}
            </button>
          ))}
        </div>
      )}

      {/* 1. Main Letter */}
      {letterHasMatch && (
        <SubSectionCard
          title="Main Letter & Top Photo"
          subtitle={`${us.letterBlocks.length} paragraphs · centered greeting & Polaroid`}
          isOpen={isSearching || openLetter}
          onToggle={() => setOpenLetter((v) => !v)}
          onPreview={() => onFocusPreview(null)}
          previewLabel="Preview Letter"
          isPreviewActive={isPreviewActive && previewUsMemoryId === null}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              label="Eyebrow Label"
              value={us.eyebrow}
              searchQuery={searchQuery}
              keywords="us header"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, eyebrow: v },
                }))
              }
            />
            <TextField
              label="Journal Date Line"
              value={us.journalDate}
              searchQuery={searchQuery}
              keywords="us date"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, journalDate: v },
                }))
              }
            />
            <TextField
              label="Letter Heading"
              value={us.heading}
              searchQuery={searchQuery}
              keywords="us main title"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, heading: v },
                }))
              }
            />
            <TextField
              label="Centered Greeting"
              value={us.letterSalutation}
              searchQuery={searchQuery}
              keywords="dear seema salutation"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, letterSalutation: v },
                }))
              }
            />
          </div>

          <TextAreaField
            label="Subtitle under Heading"
            rows={2}
            value={us.subtitle}
            searchQuery={searchQuery}
            keywords="us letter"
            onChange={(v) =>
              updateContent((p) => ({
                ...p,
                littlePlaceUs: { ...p.littlePlaceUs, subtitle: v },
              }))
            }
          />

          {/* Single Top Polaroid Photo */}
          {(!isSearching ||
            [
              ['Top Photo Path', us.letterPhoto.image, 'polaroid photo image'],
              ['Top Photo Caption', us.letterPhoto.caption, 'polaroid photo caption'],
              ['Top Photo Alt Text', us.letterPhoto.alt, 'polaroid alt'],
            ].some(([label, val, kw]) => matchesField(searchQuery, label, val, kw))) && (
            <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5">
              <div className="flex items-center gap-3">
                {us.letterPhoto.image.trim() && (
                  <img
                    src={us.letterPhoto.image}
                    alt={us.letterPhoto.alt || 'Top letter photo'}
                    className="h-11 w-11 shrink-0 rounded-lg border border-zinc-200 object-cover"
                  />
                )}
                <span className="text-xs font-semibold text-zinc-900">
                  Top Polaroid Photo (centered above greeting)
                </span>
              </div>
              <TextField
                label="Top Photo Path"
                value={us.letterPhoto.image}
                searchQuery={searchQuery}
                keywords="polaroid photo image"
                placeholder="/photos/our-photo.jpg"
                hint="Place images in public/photos/ and reference as /photos/filename.jpg"
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: {
                      ...p.littlePlaceUs,
                      letterPhoto: { ...p.littlePlaceUs.letterPhoto, image: v },
                    },
                  }))
                }
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Top Photo Caption"
                  value={us.letterPhoto.caption}
                  searchQuery={searchQuery}
                  keywords="polaroid photo caption"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      littlePlaceUs: {
                        ...p.littlePlaceUs,
                        letterPhoto: { ...p.littlePlaceUs.letterPhoto, caption: v },
                      },
                    }))
                  }
                />
                <TextField
                  label="Top Photo Alt Text"
                  value={us.letterPhoto.alt}
                  searchQuery={searchQuery}
                  keywords="polaroid alt"
                  onChange={(v) =>
                    updateContent((p) => ({
                      ...p,
                      littlePlaceUs: {
                        ...p.littlePlaceUs,
                        letterPhoto: { ...p.littlePlaceUs.letterPhoto, alt: v },
                      },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {/* Letter Paragraphs */}
          <div className="space-y-3">
            {us.letterBlocks.map((block, idx) => {
              const labelName = `Paragraph ${idx + 1} Label`;
              const textName = `Paragraph ${idx + 1} Text`;
              const kw = `letter paragraph ${idx + 1} main letter`;
              const blockMatches =
                !isSearching ||
                matchesField(searchQuery, labelName, block.label ?? '', kw) ||
                matchesField(searchQuery, textName, block.text, kw);
              if (!blockMatches) return null;

              return (
                <div
                  key={block.id}
                  className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-900">
                      Paragraph {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          updateContent((p) => {
                            const next = [...p.littlePlaceUs.letterBlocks];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return {
                              ...p,
                              littlePlaceUs: { ...p.littlePlaceUs, letterBlocks: next },
                            };
                          })
                        }
                        aria-label="Move paragraph up"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === us.letterBlocks.length - 1}
                        onClick={() =>
                          updateContent((p) => {
                            const next = [...p.littlePlaceUs.letterBlocks];
                            [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                            return {
                              ...p,
                              littlePlaceUs: { ...p.littlePlaceUs, letterBlocks: next },
                            };
                          })
                        }
                        aria-label="Move paragraph down"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateContent((p) => ({
                            ...p,
                            littlePlaceUs: {
                              ...p.littlePlaceUs,
                              letterBlocks: p.littlePlaceUs.letterBlocks.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        aria-label="Remove paragraph"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <TextField
                    label={labelName}
                    value={block.label ?? ''}
                    searchQuery={searchQuery}
                    keywords={kw}
                    placeholder="Optional small heading (e.g. Opening Note)"
                    onChange={(v) =>
                      updateContent((p) => ({
                        ...p,
                        littlePlaceUs: {
                          ...p.littlePlaceUs,
                          letterBlocks: p.littlePlaceUs.letterBlocks.map((item, i) =>
                            i === idx ? { ...item, label: v } : item
                          ),
                        },
                      }))
                    }
                  />
                  <TextAreaField
                    label={textName}
                    rows={5}
                    value={block.text}
                    searchQuery={searchQuery}
                    keywords={kw}
                    onChange={(v) =>
                      updateContent((p) => ({
                        ...p,
                        littlePlaceUs: {
                          ...p.littlePlaceUs,
                          letterBlocks: p.littlePlaceUs.letterBlocks.map((item, i) =>
                            i === idx ? { ...item, text: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
              );
            })}
          </div>

          {!isSearching && (
            <button
              type="button"
              onClick={() =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: {
                    ...p.littlePlaceUs,
                    letterBlocks: [
                      ...p.littlePlaceUs.letterBlocks,
                      {
                        id: `letter-${Date.now()}`,
                        image: '',
                        alt: '',
                        caption: '',
                        position: 'center',
                        label: '',
                        text: 'Write a new paragraph for the letter.',
                      },
                    ],
                  },
                }))
              }
              className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#d9a2b3] bg-white px-3 py-2 text-xs font-medium text-[#8f304d] transition-colors hover:bg-[#fff4f7]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Paragraph
            </button>
          )}

          <div className="grid grid-cols-1 gap-3 border-t border-zinc-100 pt-3 sm:grid-cols-2">
            <TextField
              label="Closing Line"
              value={us.letterClosing}
              searchQuery={searchQuery}
              keywords="us letter"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, letterClosing: v },
                }))
              }
            />
            <TextField
              label="Signature"
              value={us.letterSignature}
              searchQuery={searchQuery}
              keywords="us letter"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, letterSignature: v },
                }))
              }
            />
          </div>
        </SubSectionCard>
      )}

      {/* 2. Clearly Separated Memory 1 & Memory 2 Editors */}
      {us.memories.map((memory, mIdx) => {
        const memTag = `Memory ${mIdx + 1}`;
        const memKwBase = `${memTag} memory ${memory.number} ${memory.title}`;

        const memMatches =
          !isSearching ||
          [
            [`${memTag} Number`, memory.number, `${memKwBase} number badge`],
            [`${memTag} Title`, memory.title, memKwBase],
            [`${memTag} Date`, memory.date, memKwBase],
            [`${memTag} Location`, memory.location, memKwBase],
            [`${memTag} Short Description`, memory.shortDescription, `${memKwBase} card`],
            [`${memTag} Introduction`, memory.introStory, `${memKwBase} intro header`],
            [`${memTag} Complete Story`, memory.longStory, `${memKwBase} long story full`],
            [`${memTag} Closing Note`, memory.closingNote, `${memKwBase} closing`],
            [`${memTag} Cover Image Path`, memory.coverImage, `${memKwBase} cover photo`],
            [`${memTag} Cover Image Alt Text`, memory.coverAlt, `${memKwBase} cover alt`],
            ...memory.photos.flatMap((photo, pIdx) => {
              const pTag = `${memTag} Photo ${pIdx + 1}`;
              return [
                [`Photo ${pIdx + 1} Caption`, photo.caption, `${pTag} caption`],
                [`Photo ${pIdx + 1} Fullscreen Note`, photo.note, `${pTag} note lightbox`],
                [`Photo ${pIdx + 1} Stamp / Label`, photo.stamp ?? '', `${pTag} stamp label`],
                [`Photo ${pIdx + 1} Image Path`, photo.image, `${pTag} image file`],
                [`Photo ${pIdx + 1} Alt Text`, photo.alt, `${pTag} alt`],
              ];
            }),
          ].some(([label, val, kw]) => matchesField(searchQuery, label, val, kw));

        if (!memMatches) return null;

        const mediaMatches =
          isSearching &&
          [
            [`${memTag} Cover Image Path`, memory.coverImage, `${memKwBase} cover photo`],
            [`${memTag} Cover Image Alt Text`, memory.coverAlt, `${memKwBase} cover alt`],
            ...memory.photos.flatMap((photo, pIdx) => {
              const pTag = `${memTag} Photo ${pIdx + 1}`;
              return [
                [`Photo ${pIdx + 1} Fullscreen Note`, photo.note, `${pTag} note lightbox`],
                [`Photo ${pIdx + 1} Stamp / Label`, photo.stamp ?? '', `${pTag} stamp label`],
                [`Photo ${pIdx + 1} Image Path`, photo.image, `${pTag} image file`],
                [`Photo ${pIdx + 1} Alt Text`, photo.alt, `${pTag} alt`],
              ];
            }),
          ].some(([label, val, kw]) => matchesField(searchQuery, label, val, kw));

        const isMediaOpen = mediaMatches || Boolean(openMediaByMemory[memory.id]);

        return (
          <SubSectionCard
            key={memory.id}
            title={`${memTag}: ${memory.title}`}
            subtitle={`${memory.date} · ${memory.photos.length} photos`}
            badge={memTag}
            isOpen={isSearching || Boolean(openMemoryIds[memory.id])}
            onToggle={() => toggleMemory(memory.id)}
            onPreview={() => onFocusPreview(memory.id)}
            previewLabel={`Preview M${mIdx + 1}`}
            isPreviewActive={isPreviewActive && previewUsMemoryId === memory.id}
          >
            {/* Primary Text Fields — right up front */}
            <div className="grid grid-cols-[88px_1fr] gap-3">
              <TextField
                label="Number"
                value={memory.number}
                searchQuery={searchQuery}
                keywords={`${memKwBase} number badge`}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: {
                      ...p.littlePlaceUs,
                      memories: p.littlePlaceUs.memories.map((m, i) =>
                        i === mIdx ? { ...m, number: v } : m
                      ),
                    },
                  }))
                }
              />
              <TextField
                label="Memory Title"
                value={memory.title}
                searchQuery={searchQuery}
                keywords={`${memKwBase} title heading`}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: {
                      ...p.littlePlaceUs,
                      memories: p.littlePlaceUs.memories.map((m, i) =>
                        i === mIdx ? { ...m, title: v } : m
                      ),
                    },
                  }))
                }
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Date"
                value={memory.date}
                searchQuery={searchQuery}
                keywords={`${memKwBase} date`}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: {
                      ...p.littlePlaceUs,
                      memories: p.littlePlaceUs.memories.map((m, i) =>
                        i === mIdx ? { ...m, date: v } : m
                      ),
                    },
                  }))
                }
              />
              <TextField
                label="Location"
                value={memory.location}
                searchQuery={searchQuery}
                keywords={`${memKwBase} location place`}
                onChange={(v) =>
                  updateContent((p) => ({
                    ...p,
                    littlePlaceUs: {
                      ...p.littlePlaceUs,
                      memories: p.littlePlaceUs.memories.map((m, i) =>
                        i === mIdx ? { ...m, location: v } : m
                      ),
                    },
                  }))
                }
              />
            </div>

            <TextAreaField
              label="Short Description"
              rows={2}
              value={memory.shortDescription}
              searchQuery={searchQuery}
              keywords={`${memKwBase} short description card`}
              hint="Shown on the Memory card beneath the cover photo."
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: {
                    ...p.littlePlaceUs,
                    memories: p.littlePlaceUs.memories.map((m, i) =>
                      i === mIdx ? { ...m, shortDescription: v } : m
                    ),
                  },
                }))
              }
            />

            <TextAreaField
              label="Introduction"
              rows={3}
              value={memory.introStory}
              searchQuery={searchQuery}
              keywords={`${memKwBase} introduction intro header`}
              hint="Shown right beneath the title when opening this memory."
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: {
                    ...p.littlePlaceUs,
                    memories: p.littlePlaceUs.memories.map((m, i) =>
                      i === mIdx ? { ...m, introStory: v } : m
                    ),
                  },
                }))
              }
            />

            <TextAreaField
              label="Complete Memory Story"
              rows={7}
              value={memory.longStory}
              searchQuery={searchQuery}
              keywords={`${memKwBase} complete long full story`}
              hint="Press Enter twice to start a new paragraph."
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: {
                    ...p.littlePlaceUs,
                    memories: p.littlePlaceUs.memories.map((m, i) =>
                      i === mIdx ? { ...m, longStory: v } : m
                    ),
                  },
                }))
              }
            />

            <TextField
              label="Closing Note"
              value={memory.closingNote}
              searchQuery={searchQuery}
              keywords={`${memKwBase} closing note handwritten`}
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: {
                    ...p.littlePlaceUs,
                    memories: p.littlePlaceUs.memories.map((m, i) =>
                      i === mIdx ? { ...m, closingNote: v } : m
                    ),
                  },
                }))
              }
            />

            {/* All 4 Photo Captions directly visible and easy to edit */}
            <div className="space-y-3 border-t border-zinc-100 pt-3.5">
              <p className="text-xs font-semibold text-zinc-800">
                Photo Captions (4 Photos)
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {memory.photos.map((photo, pIdx) => (
                  <TextField
                    key={`${photo.id}-cap`}
                    label={`Photo ${pIdx + 1} Caption`}
                    value={photo.caption}
                    searchQuery={searchQuery}
                    keywords={`${memKwBase} photo ${pIdx + 1} caption`}
                    onChange={(v) =>
                      updateContent((p) => ({
                        ...p,
                        littlePlaceUs: {
                          ...p.littlePlaceUs,
                          memories: p.littlePlaceUs.memories.map((m, i) =>
                            i === mIdx
                              ? {
                                  ...m,
                                  photos: m.photos.map((item, j) =>
                                    j === pIdx ? { ...item, caption: v } : item
                                  ),
                                }
                              : m
                          ),
                        },
                      }))
                    }
                  />
                ))}
              </div>
            </div>

            {/* Expandable Photo Files, Framing, Stamps & Fullscreen Notes */}
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70">
              <button
                type="button"
                onClick={() => toggleMedia(memory.id)}
                aria-expanded={isMediaOpen}
                className="flex min-h-[40px] w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-zinc-800 hover:bg-zinc-100/70"
              >
                <span>Cover Photo, Image Files &amp; Framing ({memory.photos.length} photos)</span>
                {isMediaOpen ? (
                  <ChevronDown className="h-4 w-4 text-zinc-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-zinc-500" />
                )}
              </button>

              {isMediaOpen && (
                <div className="space-y-4 border-t border-zinc-200 bg-white p-3.5">
                  {/* Cover Photo Controls */}
                  {(!isSearching ||
                    [
                      ['Cover Image Path', memory.coverImage, `${memKwBase} cover image path`],
                      ['Cover Image Alt Text', memory.coverAlt, `${memKwBase} cover alt`],
                      ['Cover Photo Framing', memory.coverPosition ?? '50% 50%', `${memKwBase} cover framing crop position`],
                    ].some(([label, val, kw]) =>
                      matchesField(searchQuery, label, val, kw)
                    )) && (
                    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50/60 p-3">
                      <div className="flex items-center gap-3">
                        {memory.coverImage.trim() && (
                          <img
                            src={memory.coverImage}
                            alt={memory.coverAlt || memory.title}
                            className="h-12 w-10 shrink-0 rounded border border-zinc-200 object-cover"
                          />
                        )}
                        <span className="text-xs font-semibold text-zinc-900">
                          {memTag} Cover Photo
                        </span>
                      </div>
                      <TextField
                        label="Cover Image Path"
                        value={memory.coverImage}
                        searchQuery={searchQuery}
                        keywords={`${memKwBase} cover image path`}
                        placeholder="/photos/memory1-cover.jpg"
                        onChange={(v) =>
                          updateContent((p) => ({
                            ...p,
                            littlePlaceUs: {
                              ...p.littlePlaceUs,
                              memories: p.littlePlaceUs.memories.map((m, i) =>
                                i === mIdx ? { ...m, coverImage: v } : m
                              ),
                            },
                          }))
                        }
                      />
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <TextField
                          label="Cover Image Alt Text"
                          value={memory.coverAlt}
                          searchQuery={searchQuery}
                          keywords={`${memKwBase} cover alt`}
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              littlePlaceUs: {
                                ...p.littlePlaceUs,
                                memories: p.littlePlaceUs.memories.map((m, i) =>
                                  i === mIdx ? { ...m, coverAlt: v } : m
                                ),
                              },
                            }))
                          }
                        />
                        <SelectField
                          label="Cover Photo Framing"
                          value={memory.coverPosition ?? '50% 50%'}
                          searchQuery={searchQuery}
                          keywords={`${memKwBase} cover framing crop position`}
                          options={FRAMING_OPTIONS}
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              littlePlaceUs: {
                                ...p.littlePlaceUs,
                                memories: p.littlePlaceUs.memories.map((m, i) =>
                                  i === mIdx ? { ...m, coverPosition: v } : m
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}

                  {/* Individual Gallery Photo Files & Notes */}
                  {memory.photos.map((photo, pIdx) => {
                    const pTag = `${memTag} Photo ${pIdx + 1}`;
                    const photoHasMatch =
                      !isSearching ||
                      [
                        ['Image Path', photo.image, `${pTag} image path file`],
                        ['Frame Size', photo.size, `${pTag} frame size`],
                        ['Photo Framing', photo.position ?? '50% 50%', `${pTag} framing crop position`],
                        ['Stamp / Label', photo.stamp ?? '', `${pTag} stamp label`],
                        ['Accessibility Alt Text', photo.alt, `${pTag} alt accessibility`],
                        ['Fullscreen Note', photo.note, `${pTag} note lightbox`],
                      ].some(([label, val, kw]) =>
                        matchesField(searchQuery, label, val, kw)
                      );
                    if (!photoHasMatch) return null;

                    return (
                      <div
                        key={photo.id}
                        className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-50/60 p-3"
                      >
                        <div className="flex items-center gap-3">
                          {photo.image.trim() && (
                            <img
                              src={photo.image}
                              alt={photo.alt || photo.caption}
                              className="h-11 w-9 shrink-0 rounded border border-zinc-200 object-cover"
                            />
                          )}
                          <span className="text-xs font-semibold text-zinc-900">
                            Photo {pIdx + 1}
                          </span>
                        </div>

                        <TextField
                          label="Image Path"
                          value={photo.image}
                          searchQuery={searchQuery}
                          keywords={`${pTag} image path file`}
                          placeholder={`/photos/memory${mIdx + 1}-0${pIdx + 1}.jpg`}
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              littlePlaceUs: {
                                ...p.littlePlaceUs,
                                memories: p.littlePlaceUs.memories.map((m, i) =>
                                  i === mIdx
                                    ? {
                                        ...m,
                                        photos: m.photos.map((item, j) =>
                                          j === pIdx ? { ...item, image: v } : item
                                        ),
                                      }
                                    : m
                                ),
                              },
                            }))
                          }
                        />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <SelectField
                            label="Frame Size"
                            value={photo.size}
                            searchQuery={searchQuery}
                            keywords={`${pTag} frame size`}
                            options={[
                              { value: 'wide', label: 'Wide (full row)' },
                              { value: 'square', label: 'Square' },
                              { value: 'portrait', label: 'Portrait (tall)' },
                              { value: 'compact', label: 'Compact (4:3)' },
                            ]}
                            onChange={(v) =>
                              updateContent((p) => ({
                                ...p,
                                littlePlaceUs: {
                                  ...p.littlePlaceUs,
                                  memories: p.littlePlaceUs.memories.map((m, i) =>
                                    i === mIdx
                                      ? {
                                          ...m,
                                          photos: m.photos.map((item, j) =>
                                            j === pIdx
                                              ? {
                                                  ...item,
                                                  size: v as UsGalleryFrameSize,
                                                }
                                              : item
                                          ),
                                        }
                                      : m
                                  ),
                                },
                              }))
                            }
                          />
                          <SelectField
                            label="Photo Framing"
                            value={photo.position ?? '50% 50%'}
                            searchQuery={searchQuery}
                            keywords={`${pTag} framing crop position`}
                            options={FRAMING_OPTIONS}
                            onChange={(v) =>
                              updateContent((p) => ({
                                ...p,
                                littlePlaceUs: {
                                  ...p.littlePlaceUs,
                                  memories: p.littlePlaceUs.memories.map((m, i) =>
                                    i === mIdx
                                      ? {
                                          ...m,
                                          photos: m.photos.map((item, j) =>
                                            j === pIdx ? { ...item, position: v } : item
                                          ),
                                        }
                                      : m
                                  ),
                                },
                              }))
                            }
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <TextField
                            label="Stamp / Label"
                            value={photo.stamp ?? ''}
                            searchQuery={searchQuery}
                            keywords={`${pTag} stamp label`}
                            onChange={(v) =>
                              updateContent((p) => ({
                                ...p,
                                littlePlaceUs: {
                                  ...p.littlePlaceUs,
                                  memories: p.littlePlaceUs.memories.map((m, i) =>
                                    i === mIdx
                                      ? {
                                          ...m,
                                          photos: m.photos.map((item, j) =>
                                            j === pIdx ? { ...item, stamp: v } : item
                                          ),
                                        }
                                      : m
                                  ),
                                },
                              }))
                            }
                          />
                          <TextField
                            label="Accessibility Alt Text"
                            value={photo.alt}
                            searchQuery={searchQuery}
                            keywords={`${pTag} alt accessibility`}
                            onChange={(v) =>
                              updateContent((p) => ({
                                ...p,
                                littlePlaceUs: {
                                  ...p.littlePlaceUs,
                                  memories: p.littlePlaceUs.memories.map((m, i) =>
                                    i === mIdx
                                      ? {
                                          ...m,
                                          photos: m.photos.map((item, j) =>
                                            j === pIdx ? { ...item, alt: v } : item
                                          ),
                                        }
                                      : m
                                  ),
                                },
                              }))
                            }
                          />
                        </div>

                        <TextAreaField
                          label="Fullscreen Note"
                          rows={2}
                          value={photo.note}
                          searchQuery={searchQuery}
                          keywords={`${pTag} note lightbox`}
                          onChange={(v) =>
                            updateContent((p) => ({
                              ...p,
                              littlePlaceUs: {
                                ...p.littlePlaceUs,
                                memories: p.littlePlaceUs.memories.map((m, i) =>
                                  i === mIdx
                                    ? {
                                        ...m,
                                        photos: m.photos.map((item, j) =>
                                          j === pIdx ? { ...item, note: v } : item
                                        ),
                                      }
                                    : m
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </SubSectionCard>
        );
      })}

      {/* 3. Gallery Labels, Navigation & Audio Controls */}
      {labelsHasMatch && (
        <SubSectionCard
          title="Gallery Labels, Navigation & Audio"
          subtitle="Section headings, buttons, counters, frame words & music button"
          isOpen={isSearching || openLabels}
          onToggle={() => setOpenLabels((v) => !v)}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              label="Memories Section Eyebrow"
              value={us.memoriesSectionEyebrow}
              searchQuery={searchQuery}
              keywords="gallery section"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, memoriesSectionEyebrow: v },
                }))
              }
            />
            <TextField
              label="Memories Section Heading"
              value={us.memoriesSectionHeading}
              searchQuery={searchQuery}
              keywords="chapters heading"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, memoriesSectionHeading: v },
                }))
              }
            />
          </div>

          <TextAreaField
            label="Memories Section Subheading"
            rows={2}
            value={us.memoriesSectionSubheading}
            searchQuery={searchQuery}
            keywords="chapters description"
            onChange={(v) =>
              updateContent((p) => ({
                ...p,
                littlePlaceUs: { ...p.littlePlaceUs, memoriesSectionSubheading: v },
              }))
            }
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              label="Open Memory Button"
              value={us.openMemoryLabel}
              searchQuery={searchQuery}
              keywords="button"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, openMemoryLabel: v },
                }))
              }
            />
            <TextField
              label="Back to Memories Button"
              value={us.backToMemoriesLabel}
              searchQuery={searchQuery}
              keywords="button navigation"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, backToMemoriesLabel: v },
                }))
              }
            />
            <TextField
              label="Previous Memory Label"
              value={us.previousMemoryLabel}
              searchQuery={searchQuery}
              keywords="navigation"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, previousMemoryLabel: v },
                }))
              }
            />
            <TextField
              label="Next Memory Label"
              value={us.nextMemoryLabel}
              searchQuery={searchQuery}
              keywords="navigation"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, nextMemoryLabel: v },
                }))
              }
            />
            <TextField
              label="Gallery Heading"
              value={us.gallerySectionLabel}
              searchQuery={searchQuery}
              keywords="saved photographs gallery"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, gallerySectionLabel: v },
                }))
              }
            />
            <TextField
              label="Full Story Heading"
              value={us.storySectionLabel}
              searchQuery={searchQuery}
              keywords="story heading"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, storySectionLabel: v },
                }))
              }
            />
            <TextField
              label="Memory Label Prefix"
              value={us.memoryPrefix}
              searchQuery={searchQuery}
              keywords="memory badge counter"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, memoryPrefix: v },
                }))
              }
            />
            <TextField
              label="Chapter Label Prefix"
              value={us.chapterPrefix}
              searchQuery={searchQuery}
              keywords="chapter label"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, chapterPrefix: v },
                }))
              }
            />
            <TextField
              label="Counter Word (of)"
              value={us.counterOfLabel}
              searchQuery={searchQuery}
              keywords="counter"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, counterOfLabel: v },
                }))
              }
            />
            <TextField
              label="Photo Prefix"
              value={us.photoPrefix}
              searchQuery={searchQuery}
              keywords="photo stamp"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, photoPrefix: v },
                }))
              }
            />
            <TextField
              label="Frame Label (Singular)"
              value={us.frameSingularLabel}
              searchQuery={searchQuery}
              keywords="gallery frame"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, frameSingularLabel: v },
                }))
              }
            />
            <TextField
              label="Frame Label (Plural)"
              value={us.framePluralLabel}
              searchQuery={searchQuery}
              keywords="gallery frames"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, framePluralLabel: v },
                }))
              }
            />
            <TextField
              label="Photo Slot Label (Singular)"
              value={us.photoSlotSingularLabel}
              searchQuery={searchQuery}
              keywords="photo slot card"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, photoSlotSingularLabel: v },
                }))
              }
            />
            <TextField
              label="Photo Slot Label (Plural)"
              value={us.photoSlotPluralLabel}
              searchQuery={searchQuery}
              keywords="photo slots card"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, photoSlotPluralLabel: v },
                }))
              }
            />
            <TextField
              label="Empty Photo Slot Hint"
              value={us.emptyPhotoHint}
              searchQuery={searchQuery}
              keywords="empty placeholder"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, emptyPhotoHint: v },
                }))
              }
            />
            <TextField
              label="Autoplay Fallback Button"
              value={us.playSongButtonLabel}
              searchQuery={searchQuery}
              keywords="music song audio"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, playSongButtonLabel: v },
                }))
              }
            />
            <TextField
              label="Audio Play Label"
              value={us.audioPlayLabel}
              searchQuery={searchQuery}
              keywords="music audio button"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, audioPlayLabel: v },
                }))
              }
            />
            <TextField
              label="Audio Pause Label"
              value={us.audioPauseLabel}
              searchQuery={searchQuery}
              keywords="music audio button"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, audioPauseLabel: v },
                }))
              }
            />
            <TextField
              label="Heart Shower Button"
              value={us.showerButtonLabel}
              searchQuery={searchQuery}
              keywords="button"
              onChange={(v) =>
                updateContent((p) => ({
                  ...p,
                  littlePlaceUs: { ...p.littlePlaceUs, showerButtonLabel: v },
                }))
              }
            />
            <TextField
              label="Replay Button"
              value={us.replayButtonLabel}
              searchQuery={searchQuery}
              keywords="button"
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
            value={us.endingLine}
            searchQuery={searchQuery}
            keywords="footer ending"
            onChange={(v) =>
              updateContent((p) => ({
                ...p,
                littlePlaceUs: { ...p.littlePlaceUs, endingLine: v },
              }))
            }
          />
        </SubSectionCard>
      )}
    </div>
  );
};
