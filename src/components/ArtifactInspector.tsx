import { useEffect, useState } from 'react';
import { Eye, FileText, KeyRound, RotateCw, X } from 'lucide-react';
import {
  FAMILY_PHOTO_NORMAL,
  GHOST_HOLLOW_NUN,
  type ArtifactType,
} from '../data/gameData';
import { soundEngine } from '../lib/audio';

export interface ActiveArtifact {
  artifactType: ArtifactType;
  title: string;
  clueText: string;
  subtext: string;
  isNew: boolean;
  isLocationClue: boolean;
  grantedKey: boolean;
}

interface ArtifactInspectorProps {
  artifact: ActiveArtifact | null;
  onClose: () => void;
  onPhotoCorrupted?: () => void;
}

export function ArtifactInspector({
  artifact,
  onClose,
  onPhotoCorrupted,
}: ArtifactInspectorProps) {
  const [photoCorrupted, setPhotoCorrupted] = useState(false);
  const [newspaperBleeding, setNewspaperBleeding] = useState(false);
  const [calendarFlipped, setCalendarFlipped] = useState(false);
  const [diaryPage, setDiaryPage] = useState<'diary' | 'deed'>('diary');
  const [deedHandprint, setDeedHandprint] = useState(false);

  // Reset per-artifact interactive state whenever a new item is inspected
  useEffect(() => {
    setPhotoCorrupted(false);
    setNewspaperBleeding(false);
    setCalendarFlipped(false);
    setDiaryPage('diary');
    setDeedHandprint(false);
  }, [artifact]);

  // Automatic psychological horror triggers inside specific artifacts!
  useEffect(() => {
    if (!artifact) return;

    if (artifact.artifactType === 'family_photo' && !photoCorrupted) {
      const t = setTimeout(() => {
        setPhotoCorrupted(true);
        soundEngine.playPhotoCorruptSting();
        onPhotoCorrupted?.();
      }, 2600);
      return () => clearTimeout(t);
    }

    if (artifact.artifactType === 'newspaper' && !newspaperBleeding) {
      const t = setTimeout(() => {
        setNewspaperBleeding(true);
        soundEngine.playEerieBreath();
      }, 2400);
      return () => clearTimeout(t);
    }

    return undefined;
  }, [artifact, photoCorrupted, newspaperBleeding, onPhotoCorrupted]);

  if (!artifact) return null;

  const triggerPhotoCorruptionNow = () => {
    if (photoCorrupted) return;
    setPhotoCorrupted(true);
    soundEngine.playPhotoCorruptSting();
    onPhotoCorrupted?.();
  };

  const handleOpenDeedPage = () => {
    setDiaryPage('deed');
    if (!deedHandprint) {
      setTimeout(() => {
        setDeedHandprint(true);
        soundEngine.playEerieBreath();
      }, 700);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl my-auto"
      >
        {/* Minimal floating close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Put down evidence"
          className="absolute -top-3 -right-2 sm:-top-4 sm:-right-4 z-30 w-10 h-10 rounded-full bg-zinc-950 hover:bg-rose-950 border border-white/20 text-zinc-200 flex items-center justify-center shadow-2xl cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ==================== 1. CURSED 1974 BLACKWOOD FAMILY PHOTOGRAPH ==================== */}
        {artifact.artifactType === 'family_photo' && (
          <div className="bg-[#e6dcc8] text-zinc-900 p-4 sm:p-6 rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.98)] border border-stone-500/70">
            <div className="relative overflow-hidden bg-black border-2 border-stone-700/80 aspect-[4/3]">
              {/* Base authentic 1974 sepia family photograph */}
              <img
                src={FAMILY_PHOTO_NORMAL}
                alt="1974 Blackwood Family Photograph"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-all duration-150 ${
                  photoCorrupted ? 'photo-corrupt-spasm' : 'sepia-[0.2] contrast-105'
                }`}
              />

              {/* HORROR MORPH OVERLAY: Hollowed black eye sockets, dripping blood, screaming mouths & 5th shadow! */}
              {photoCorrupted && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Looming 5th dark figure behind the porch */}
                  <img
                    src={GHOST_HOLLOW_NUN}
                    alt=""
                    className="embedded-entity absolute left-[38%] top-[24%] w-[24%] -translate-x-1/2 -translate-y-1/2 opacity-80"
                  />

                  {/* Precision SVG hollow eyes, blood tears & stretched mouths aligned to the 4 family members */}
                  <svg
                    viewBox="0 0 400 300"
                    className="absolute inset-0 w-full h-full"
                    preserveAspectRatio="none"
                  >
                    {/* Father Arthur (x~114, y~50) */}
                    <ellipse cx="109" cy="48" rx="4.2" ry="3.4" fill="#050203" />
                    <ellipse cx="120" cy="48" rx="4.2" ry="3.4" fill="#050203" />
                    <path d="M108 50 L107 78 M120 50 L121 74" stroke="#58080f" strokeWidth="2.2" opacity="0.9" />
                    <ellipse cx="114.5" cy="61" rx="5.5" ry="7.2" fill="#080203" />

                    {/* Mother Evelyn (x~184, y~67) */}
                    <ellipse cx="179" cy="65" rx="3.8" ry="3.2" fill="#050203" />
                    <ellipse cx="189" cy="65" rx="3.8" ry="3.2" fill="#050203" />
                    <path d="M179 67 L178 96 M189 67 L190 92" stroke="#6b0a12" strokeWidth="2.2" opacity="0.92" />
                    <ellipse cx="184" cy="77" rx="4.8" ry="7.8" fill="#080203" />

                    {/* Eldest Daughter Eleanor (x~238, y~81) */}
                    <ellipse cx="233" cy="79" rx="3.5" ry="3" fill="#050203" />
                    <ellipse cx="243" cy="79" rx="3.5" ry="3" fill="#050203" />
                    <path d="M233 81 L232 108 M243 81 L244 104" stroke="#6b0a12" strokeWidth="2" opacity="0.9" />
                    <ellipse cx="238" cy="91" rx="4.6" ry="6.8" fill="#080203" />

                    {/* Little Clara holding porcelain doll (x~284, y~135) */}
                    <ellipse cx="280" cy="133" rx="3.2" ry="2.8" fill="#050203" />
                    <ellipse cx="288" cy="133" rx="3.2" ry="2.8" fill="#050203" />
                    <path d="M280 135 L279 160 M288 135 L289 158" stroke="#7f0c16" strokeWidth="2" opacity="0.95" />
                    <ellipse cx="284" cy="144" rx="4" ry="6" fill="#080203" />

                    {/* Violent claw scratches across the photograph emulsion */}
                    <path
                      d="M42 22 L355 245 M56 14 L362 228 M72 10 L372 214"
                      stroke="#4a0404"
                      strokeWidth="2.8"
                      opacity="0.72"
                    />
                    <path
                      d="M348 34 L68 265"
                      stroke="#2a0202"
                      strokeWidth="3.5"
                      opacity="0.65"
                    />
                  </svg>

                  {/* Crimson smear vignette */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at center, transparent 35%, rgba(65, 4, 12, 0.72) 100%)',
                    }}
                  />
                </div>
              )}
            </div>

            {/* Handwritten photo margin caption */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p
                  className={`font-serif italic text-base sm:text-lg font-bold tracking-wide transition-colors duration-300 ${
                    photoCorrupted ? 'text-red-900' : 'text-stone-800'
                  }`}
                >
                  {photoCorrupted
                    ? 'CLARA DROWNED IN THE TUB — HE LET IT IN — ALL FOUR DIED HERE'
                    : 'Arthur, Evelyn, Eleanor & Clara Blackwood — Autumn 1974'}
                </p>
                <p className="text-xs text-stone-700 mt-1">
                  {photoCorrupted
                    ? 'The photograph emulsion burns cold in your fingers. Their blackened eyes refuse to stop staring.'
                    : 'Look closely at their faces on the front porch... something feels terribly wrong.'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!photoCorrupted && (
                  <button
                    type="button"
                    onClick={triggerPhotoCorruptionNow}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-stone-900 hover:bg-red-950 text-stone-100 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Look Closer</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded bg-red-950 hover:bg-red-900 text-red-50 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Put Photo Down
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. REAL 1974 BROADSHEET NEWSPAPER CLIPPING ==================== */}
        {artifact.artifactType === 'newspaper' && (
          <div className="relative bg-[#dfd5be] text-stone-900 p-5 sm:p-7 rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.98)] border border-stone-600/80 overflow-hidden">
            {/* Torn corner mask where town name was ripped off */}
            <div className="border-b-2 border-stone-800 pb-2.5 flex items-end justify-between gap-4">
              <div>
                <div className="text-[10px] font-mono-data tracking-[0.25em] text-stone-700 uppercase">
                  Vol. XCIV · Friday, November 1, 1974 · 15¢
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-black tracking-tight text-stone-950 leading-none mt-1">
                  THE <span className="bg-stone-950 text-stone-950 select-none px-2">[TORN OFF]</span> ECHO
                </h2>
              </div>
              <span className="text-[11px] font-serif italic text-stone-700 shrink-0">
                Special Edition
              </span>
            </div>

            <div className="border-b border-stone-800/60 py-3">
              <h3 className="font-serif text-xl sm:text-2xl font-black uppercase tracking-tight leading-tight text-stone-950">
                FOUR DEAD IN HALLOWEEN NIGHT MASSACRE AT BLACKWOOD HOME
              </h3>
              <p className="font-serif italic text-xs sm:text-sm text-stone-800 mt-1">
                Police find all doors bolted from within; stopped grandfather clock frozen at 3:07 A.M.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-3.5 font-serif text-xs sm:text-[13px] leading-relaxed text-stone-900">
              <div className="sm:col-span-5">
                <div className="border border-stone-800/70 bg-stone-900 p-1">
                  <img
                    src={FAMILY_PHOTO_NORMAL}
                    alt="Blackwood family archival print"
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover grayscale contrast-125 brightness-90"
                  />
                </div>
                <p className="text-[10px] italic text-stone-700 mt-1.5 leading-snug">
                  The Blackwood family weeks before 7-year-old Clara drowned in the upstairs clawfoot tub.
                </p>
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                <p className="first-letter:text-2xl first-letter:font-black first-letter:float-left first-letter:mr-1.5 first-letter:leading-none">
                  Investigators discovered a scene of unspeakable horror inside the secluded Blackwood residence at dawn. Prominent local clockmaker Arthur Blackwood, 44, had descended into grief-stricken obsession after his youngest daughter Clara drowned in the upstairs bathroom in early October.
                </p>
                <p>
                  Neighbors reported hearing the household grandfather clock strike violently at 3:07 A.M. amid a freak thunderstorm, followed by screams from the Dining Room and Master Bedroom. When deputies broke down the front door, Evelyn, Eleanor, and Arthur were dead—yet no intruder footprints were found in the mud outside.
                </p>
              </div>
            </div>

            {/* Fresh blood-red margin handwriting that bleeds into view as you read */}
            <div
              className={`mt-4 p-3 rounded border transition-all duration-700 ${
                newspaperBleeding
                  ? 'bg-red-950/15 border-red-900/60'
                  : 'bg-stone-300/60 border-stone-500/50'
              }`}
            >
              <div className="text-[10px] font-mono-data uppercase tracking-widest text-red-900 font-bold">
                Scrawled in trembling red ink along the bottom margin:
              </div>
              <p className="font-serif italic text-sm sm:text-base font-bold text-red-950 mt-1">
                &ldquo;The police lied. Clara came out of the black water at 3:07 AM. I hid our final note behind the 1974 CALENDAR in the DINING ROOM. Whatever you do, DO NOT TOUCH THE TV.&rdquo; — Eleanor
              </p>
            </div>

            {/* Subtle creeping blood drip */}
            {newspaperBleeding && (
              <div className="absolute top-0 right-12 w-3 h-28 bg-red-900/65 rounded-b-full blur-[1px] pointer-events-none blood-trickle" />
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-stone-900 hover:bg-red-950 text-stone-100 text-xs font-semibold cursor-pointer transition-colors"
              >
                Fold Newspaper &amp; Continue
              </button>
            </div>
          </div>
        )}

        {/* ==================== 3. EVELYN'S UNSENT LETTER (FOYER) ==================== */}
        {artifact.artifactType === 'envelope' && (
          <div className="bg-[#e8dec6] text-stone-900 p-6 sm:p-8 rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.98)] border border-stone-500 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-400 pb-3">
              <span className="font-mono-data text-xs uppercase tracking-widest text-stone-600">
                POSTMARK: [SCRATCHED OUT] · OCT 29, 1974
              </span>
              <span className="text-xs font-serif italic text-red-900 font-semibold">
                Never Mailed
              </span>
            </div>

            <div className="mt-5 font-serif italic text-sm sm:text-base leading-relaxed space-y-3.5 text-stone-900">
              <p>Dearest Margaret,</p>
              <p>
                Please send someone before Halloween night. Since little Clara drowned in that awful upstairs bathtub, Arthur has not slept once. He sits in the dark Living Room whispering to the grandfather clock, insisting he can turn time backward at 3:07 AM and pull her out of the water alive.
              </p>
              <p>
                Last night I heard wet footsteps pacing upstairs when we were all downstairs. The bathwater turned pitch black on its own. Even our family portrait in the Foyer doesn&apos;t look like us anymore.
              </p>
              <p className="font-bold text-red-950">
                If anything happens to us, read the newspaper clippings in the Living Room to the right—and look closely at our portrait on the wall.
              </p>
              <p className="text-right font-bold">— Evelyn</p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-stone-900 hover:bg-red-950 text-stone-100 text-xs font-semibold cursor-pointer transition-colors"
              >
                Keep Letter
              </button>
            </div>
          </div>
        )}

        {/* ==================== 4. INTERACTIVE 1974 WALL CALENDAR (DINING ROOM) ==================== */}
        {artifact.artifactType === 'calendar' && (
          <div className="bg-[#e4d7b8] text-stone-900 p-5 sm:p-7 rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.98)] border border-stone-600">
            <div className="flex items-center justify-between border-b-2 border-stone-800 pb-3">
              <div>
                <div className="font-mono-data text-xs uppercase tracking-[0.2em] text-stone-700">
                  {calendarFlipped ? 'Cardboard Backing · Hidden Note' : 'Blackwood Dining Room Wall'}
                </div>
                <h3 className="font-serif text-2xl font-black text-stone-950">
                  {calendarFlipped ? "Eleanor's Taped Warning" : 'OCTOBER 1974'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playDoorCreak();
                  setCalendarFlipped((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-stone-900 hover:bg-red-950 text-stone-100 text-xs font-semibold cursor-pointer transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{calendarFlipped ? 'View Front' : 'Flip Calendar Over'}</span>
              </button>
            </div>

            {!calendarFlipped ? (
              <div className="mt-4">
                <div className="grid grid-cols-7 gap-1 text-center font-mono-data text-[11px] font-bold text-stone-700 mb-1.5">
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 font-mono-data text-xs">
                  {/* Oct 1, 1974 was a Tuesday -> 2 blank slots */}
                  <div />
                  <div />
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
                    const isClara = day === 9;
                    const isMassacre = day === 31;
                    return (
                      <div
                        key={day}
                        className={`relative h-10 sm:h-11 border border-stone-500/50 flex flex-col items-center justify-center ${
                          isMassacre
                            ? 'bg-red-950/20 border-red-900 font-black text-red-900'
                            : isClara
                              ? 'bg-stone-400/40 text-stone-900 font-bold'
                              : 'bg-stone-100/40 text-stone-800'
                        }`}
                      >
                        <span>{day}</span>
                        {isClara && (
                          <span className="text-[8px] font-serif italic text-stone-700 leading-none">
                            Clara †
                          </span>
                        )}
                        {isMassacre && (
                          <span className="text-[8px] font-serif font-bold text-red-900 leading-none">
                            3:07 AM
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs font-serif italic text-red-950 font-semibold">
                  Something yellowed is taped to the back of the calendar. Click &ldquo;Flip Calendar Over&rdquo; to inspect it.
                </p>
              </div>
            ) : (
              <div className="mt-5 p-5 bg-[#efe7d3] border border-dashed border-red-900/60 font-serif italic text-sm sm:text-base leading-relaxed text-stone-900 space-y-3">
                <p className="text-red-950 font-bold">
                  &ldquo;If someone ever comes searching for us:&rdquo;
                </p>
                <p>
                  Father bolted my Master Bedroom door so I couldn&apos;t escape. Before he locked me upstairs, I slipped the tarnished brass <strong>MASTER BEDROOM KEY</strong> behind the amber medicine bottles by the <strong>BATHROOM SINK</strong>.
                </p>
                <p className="text-red-900 font-bold">
                  Do NOT look into the dark bathtub—Clara is still in the water. And never look twice into the bathroom mirror.
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-red-950 hover:bg-red-900 text-red-50 text-xs font-semibold cursor-pointer transition-colors"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        )}

        {/* ==================== 5. BRASS KEY & PRESCRIPTION TAG (BATHROOM) ==================== */}
        {artifact.artifactType === 'key_note' && (
          <div className="bg-zinc-950 text-zinc-100 p-6 sm:p-7 rounded-xl border border-amber-800/50 shadow-[0_30px_90px_rgba(0,0,0,0.98)]">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-950/70 border border-amber-700/60 flex items-center justify-center shrink-0">
                <KeyRound className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="font-mono-data text-[11px] uppercase tracking-widest text-amber-400">
                  Key Obtained · Unlocks Master Bedroom
                </div>
                <h3 className="font-display text-xl font-bold text-zinc-100">
                  Tarnished Brass Skeleton Key
                </h3>
              </div>
            </div>

            <div className="mt-5 p-4 bg-[#e3d7bc] text-stone-900 rounded-sm border border-stone-600 font-serif">
              <div className="text-[10px] font-mono-data uppercase tracking-widest text-stone-600 border-b border-stone-400 pb-1.5">
                Prescription Label · Rx #40819 · Oct 1974
              </div>
              <p className="text-sm mt-2.5 leading-relaxed">
                <strong>Patient:</strong> Arthur Blackwood — Heavy Sedative (Refused Dosage).
              </p>
              <p className="italic text-sm text-red-950 font-bold mt-2">
                Tied with damp twine to the bottle neck is the brass key to the Master Bedroom. Eleanor&apos;s diary and the house deed are still locked inside that room.
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-zinc-950 text-xs font-bold cursor-pointer transition-colors"
              >
                Pocket Brass Key
              </button>
            </div>
          </div>
        )}

        {/* ==================== 6. ELEANOR'S DIARY + SALEM PROPERTY DEED (FINAL CLUE!) ==================== */}
        {artifact.artifactType === 'diary_deed' && (
          <div className="relative bg-[#e6dac0] text-stone-900 p-5 sm:p-7 rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.98)] border border-stone-600 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-stone-800 pb-3">
              <div>
                <div className="font-mono-data text-[11px] uppercase tracking-widest text-red-900 font-bold">
                  Final Truth · Breaks the Demonic Seal
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-black text-stone-950">
                  {diaryPage === 'diary'
                    ? "Eleanor Blackwood's Final Entry"
                    : 'Essex County Property Deed'}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDiaryPage('diary')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                    diaryPage === 'diary'
                      ? 'bg-stone-900 text-stone-100'
                      : 'bg-stone-300 text-stone-800 hover:bg-stone-400'
                  }`}
                >
                  Diary Entry
                </button>
                <button
                  type="button"
                  onClick={handleOpenDeedPage}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer transition-colors ${
                    diaryPage === 'deed'
                      ? 'bg-red-950 text-red-50'
                      : 'bg-red-900/20 text-red-950 border border-red-900/40 hover:bg-red-900/30'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Property Deed (Location)</span>
                </button>
              </div>
            </div>

            {diaryPage === 'diary' ? (
              <div className="mt-4 font-serif italic text-sm sm:text-base leading-relaxed space-y-3 text-stone-900">
                <div className="font-mono-data not-italic text-xs text-stone-600">
                  October 31, 1974 — 3:07 A.M.
                </div>
                <p>
                  The grandfather clock downstairs just struck twice and shattered the silence. Lightning turned the whole room white. When Father opened the bathroom door to call Clara back, the thing that climbed out of the black tub wore my little sister&apos;s face—but its eyes were empty pits.
                </p>
                <p>
                  Mother screamed from the Dining Room and then went silent. Now wet fingernails are scraping against my wardrobe door. I shoved the county house deed underneath this diary page so whoever gets trapped inside next can find where this house really stands and escape the curse.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenDeedPage}
                    className="px-4 py-2 rounded bg-red-950 hover:bg-red-900 text-red-50 not-italic text-xs font-bold cursor-pointer transition-colors"
                  >
                    Turn Page to Inspect Property Deed →
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 relative p-5 bg-[#efe6d0] border-2 border-stone-800/70 font-mono-data text-xs sm:text-sm space-y-3">
                <div className="text-center border-b border-stone-600 pb-2">
                  <div className="text-[10px] tracking-[0.25em] uppercase text-stone-600">
                    Commonwealth of Massachusetts · Registry of Deeds
                  </div>
                  <div className="font-serif text-lg font-black text-stone-950 mt-0.5">
                    CERTIFICATE OF TITLE — BLACKWOOD ESTATE
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-stone-900">
                  <div>
                    <span className="text-[10px] text-stone-600 block">OWNER OF RECORD</span>
                    <span className="font-bold">Arthur &amp; Evelyn Blackwood</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-600 block">MUNICIPALITY</span>
                    <span className="font-bold text-red-900">SALEM, MASSACHUSETTS, USA</span>
                  </div>
                  <div className="sm:col-span-2 p-3 bg-red-950/10 border border-red-900/50 rounded">
                    <span className="text-[10px] text-red-900 block font-bold">
                      VERIFIED LOCATION ADDRESS &amp; SURVEY COORDINATES
                    </span>
                    <span className="text-sm sm:text-base font-black text-red-950">
                      14 DERBY HARBOR RD · SALEM, MASSACHUSETTS, USA · 42°31&apos;N, 70°53&apos;W
                    </span>
                  </div>
                </div>
                <p className="font-serif italic text-xs text-red-950 font-bold">
                  Fresh wet ink drips across the seal: &ldquo;The demonic seal is broken. Pin our house on the map... I am right behind you.&rdquo;
                </p>

                {deedHandprint && (
                  <div className="absolute right-3 bottom-2 text-red-900/25 font-display text-6xl font-black select-none pointer-events-none rotate-[-14deg]">
                    3:07
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded bg-stone-900 hover:bg-red-950 text-stone-100 text-xs font-bold cursor-pointer transition-colors"
              >
                Close Diary &amp; Open World Map
              </button>
            </div>
          </div>
        )}

        {/* ==================== 7. MAP 4 CORRODED ASYLUM PLAQUE ==================== */}
        {artifact.artifactType === 'asylum_plaque' && (
          <div className="bg-[#231d19] text-stone-200 p-6 rounded-lg border-2 border-amber-900/60 shadow-[0_30px_90px_rgba(0,0,0,0.98)]">
            <div className="border border-amber-800/50 bg-[#181310] p-5 text-center">
              <div className="font-mono-data text-[11px] uppercase tracking-[0.28em] text-amber-500/80">
                Corroded Iron Ward Plaque
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-black tracking-wider text-stone-200 mt-2">
                REPARTO ISOLAMENTO · SEZIONE D
              </h3>
              <p className="font-serif italic text-xs text-stone-400 mt-1">
                Ospedale Psichiatrico — [Island Name Rusted Away]
              </p>
            </div>

            <div className="mt-4 p-4 bg-[#dcd0b6] text-stone-900 rounded-sm font-serif text-sm leading-relaxed">
              <div className="font-mono-data text-[10px] uppercase tracking-widest text-red-900 font-bold mb-1">
                Damp Transfer Order Pinned Beneath Plaque:
              </div>
              <p>
                &ldquo;All island quarantine logs and coastal coordinates have been locked inside <strong>ISOLATION CELL 6</strong> straight ahead through the heavy iron door. Do not linger in front of the cell mirror.&rdquo;
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded bg-rose-950 hover:bg-rose-900 text-rose-50 text-xs font-semibold cursor-pointer transition-colors"
              >
                Step Toward Cell 6
              </button>
            </div>
          </div>
        )}

        {/* ==================== 8. MAP 4 QUARANTINE MANIFEST (FINAL LOCATION CLUE) ==================== */}
        {artifact.artifactType === 'quarantine_manifest' && (
          <div className="bg-[#e3d7bc] text-stone-900 p-6 sm:p-7 rounded-sm border border-stone-600 shadow-[0_30px_90px_rgba(0,0,0,0.98)]">
            <div className="border-b-2 border-stone-800 pb-2.5 flex items-center justify-between">
              <div>
                <div className="font-mono-data text-[10px] uppercase tracking-[0.22em] text-red-900 font-bold">
                  Maritime Quarantine Registry · Final Location Clue
                </div>
                <h3 className="font-serif text-2xl font-black text-stone-950 mt-0.5">
                  REGISTRO DI QUARANTENA
                </h3>
              </div>
              <span className="font-mono-data text-xs font-bold text-red-900 border-2 border-red-900 px-2 py-0.5 rotate-[-6deg]">
                ABANDONED
              </span>
            </div>

            <div className="mt-4 space-y-3 font-mono-data text-xs sm:text-sm">
              <div className="p-3.5 bg-red-950/10 border border-red-900/50 rounded">
                <div className="text-[10px] uppercase text-red-900 font-bold">
                  ISLAND FACILITY LOCATION
                </div>
                <div className="text-base font-black text-red-950 mt-0.5">
                  ISOLA DI POVEGLIA · VENETIAN LAGOON, ITALY · 45°22&apos;N, 12°20&apos;E
                </div>
              </div>
              <p className="font-serif italic text-sm text-stone-800 leading-relaxed">
                Final Physician&apos;s Note: &ldquo;The bell towers of Venice are visible through these barred windows across the mist, yet no boat will answer our flares. The patients say the woman in the mirror has sealed the harbor.&rdquo;
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded bg-stone-900 hover:bg-red-950 text-stone-100 text-xs font-bold cursor-pointer transition-colors"
              >
                Seal Broken · Open Map
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
