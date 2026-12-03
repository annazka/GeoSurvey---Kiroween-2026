import { useEffect, useState } from 'react';
import { Eye, FileText, RotateCw, X } from 'lucide-react';
import {
  FAMILY_PHOTO_CORRUPTED,
  FAMILY_PHOTO_NORMAL,
  type ArtifactType,
} from '../data/gameData';
import { soundEngine } from '../lib/audio';
import { SafeSymbolMark } from './EvidenceEntries';
import type { DiscoveredClueItem } from './PanoramaStage';

export interface ActiveArtifact {
  artifactType: ArtifactType;
  clue: DiscoveredClueItem;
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

  // Reset per-artifact interactive state whenever a new item is inspected
  useEffect(() => {
    setPhotoCorrupted(false);
    setNewspaperBleeding(false);
    setCalendarFlipped(false);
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

        {artifact.clue.safeSymbol && (
          <div className="mb-2 rounded border border-stone-500 bg-[#efe4cb] p-3 text-stone-950 sm:p-4">
            <h2 className="flex items-center gap-2 font-serif text-base font-bold">
              <SafeSymbolMark symbol={artifact.clue.safeSymbol} />
              {artifact.clue.title}
            </h2>
            <p className="mt-1 text-sm">{artifact.clue.text}</p>
            <p className="mt-1 text-sm italic text-stone-700">{artifact.clue.hint}</p>
          </div>
        )}

        {/* ==================== 1. CURSED 1974 BLACKWOOD FAMILY PHOTOGRAPH ==================== */}
        {artifact.artifactType === 'family_photo' && (
          <div className="bg-[#e6dcc8] text-zinc-900 p-4 sm:p-6 rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.98)] border border-stone-500/70">
            <div className="relative overflow-hidden bg-black border-2 border-stone-700/80 aspect-[4/3]">
              <img
                src={FAMILY_PHOTO_NORMAL}
                alt="1974 Blackwood Family Photograph"
                className="h-full w-full object-cover"
              />
              <img
                src={FAMILY_PHOTO_CORRUPTED}
                alt=""
                className={'absolute inset-0 h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ' + (photoCorrupted ? 'opacity-100' : 'opacity-0')}
              />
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
                &ldquo;The police lied. Clara came out of the black water at 3:07 AM. The dining room calendar still hangs where I left it. Whatever you do, DO NOT TOUCH THE TV.&rdquo; — Eleanor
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
                I left the crescent note with this letter. Arthur kept the lockbox beneath the television in the Living Room.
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
                  {calendarFlipped ? "Eleanor's Taped Note" : 'OCTOBER 1974'}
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
                  Arthur locked the bedroom key in his little safe under the television. He engraved each wheel with the same mark he left on our notes.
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

        {artifact.artifactType === 'property_deed' && (
          <article className="rounded-sm border-2 border-stone-700 bg-[#efe6d0] p-5 text-stone-950 shadow-2xl sm:p-8">
            <div className="flex items-center gap-3 border-b border-stone-600 pb-4">
              <FileText className="h-6 w-6 shrink-0 text-red-900" aria-hidden="true" />
              <h2 className="font-serif text-xl font-bold">{artifact.clue.title}</h2>
            </div>
            <dl className="my-5 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-stone-700">Owner of record</dt>
                <dd>Arthur &amp; Evelyn Blackwood</dd>
              </div>
              <div className="border border-red-900/40 bg-red-950/5 p-3">
                <dt className="font-semibold text-stone-700">Registered location</dt>
                <dd className="mt-1 text-lg font-bold text-red-950">{artifact.clue.text}</dd>
              </div>
            </dl>
            <p className="text-sm">Location recorded. Open the world map to place your pin.</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 rounded bg-stone-900 px-4 py-2 text-sm font-bold text-stone-100 hover:bg-red-950"
            >
              Put Down Deed
            </button>
          </article>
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
