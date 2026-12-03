import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, KeyRound, X } from 'lucide-react';
import { BLACKWOOD_SAFE_DIALS } from '../data/gameData';
import { soundEngine } from '../lib/audio';
import { EvidenceEntries, SafeSymbolMark } from './EvidenceEntries';
import type { DiscoveredClueItem } from './PanoramaStage';

export type SafeStatus = 'locked' | 'open' | 'key-taken';

interface SafeInspectorProps {
  status: SafeStatus;
  notes: DiscoveredClueItem[];
  onTry: (digits: number[]) => boolean;
  onTakeKey: () => void;
  onClose: () => void;
}

export function SafeInspector({ status, notes, onTry, onTakeKey, onClose }: SafeInspectorProps) {
  const [wheels, setWheels] = useState(() => BLACKWOOD_SAFE_DIALS.map(() => ({ digit: 0, direction: 0 })));
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isOpen = status !== 'locked';
  const codeNotes = notes.filter((clue) => clue.safeSymbol);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const turn = (index: number, direction: number) => {
    soundEngine.playSafeClick('wheel');
    setWheels((previous) => previous.map((wheel, wheelIndex) => (
      wheelIndex === index ? { digit: (wheel.digit + direction + 10) % 10, direction } : wheel
    )));
  };

  const tryCombination = () => {
    if (!onTry(wheels.map(({ digit }) => digit))) setFailedAttempts((count) => count + 1);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="safe-title"
      className="safe-inspector"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-amber-200">Living Room</p>
          <h2 id="safe-title" className="font-display text-2xl font-bold text-stone-100">The Lockbox</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Put down lockbox"
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg border border-white/20 text-stone-100 hover:bg-white/10"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="safe-case my-4" data-open={isOpen}>
        {isOpen && (
          <div className="safe-chamber">
            {status === 'open' ? (
              <button
                type="button"
                onClick={onTakeKey}
                className="group flex min-h-11 cursor-pointer flex-col items-center gap-2 rounded-lg p-3 font-bold text-amber-200 hover:bg-white/10 hover:text-amber-100"
              >
                <KeyRound className="size-12 -rotate-12 drop-shadow-lg transition-transform group-hover:rotate-0 motion-reduce:transition-none" aria-hidden="true" />
                Take Bedroom Key
              </button>
            ) : (
              <p role="status" className="font-semibold text-amber-200">Bedroom key taken.</p>
            )}
          </div>
        )}
        <div className="safe-face" inert={isOpen}>
          <div
            key={failedAttempts}
            className={failedAttempts ? 'safe-bolt safe-bolt-blocked' : 'safe-bolt'}
            aria-hidden="true"
          />
          <div className="grid grid-cols-4 gap-1.5 sm:gap-3">
            {BLACKWOOD_SAFE_DIALS.map(({ symbol }, index) => (
              <div key={symbol} className="grid min-w-0 justify-items-center gap-1">
                <span className="text-xs font-semibold text-amber-200">
                  <SafeSymbolMark symbol={symbol} />
                </span>
                <button type="button" onClick={() => turn(index, 1)} aria-label={`Increase ${symbol} digit`} className="safe-wheel-button">
                  <ChevronUp className="size-5" aria-hidden="true" />
                </button>
                <div
                  className="safe-wheel"
                  tabIndex={0}
                  role="spinbutton"
                  aria-label={`${symbol} digit`}
                  aria-valuemin={0}
                  aria-valuemax={9}
                  aria-valuenow={wheels[index].digit}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
                    event.preventDefault();
                    turn(index, event.key === 'ArrowUp' ? 1 : -1);
                  }}
                >
                  <span key={wheels[index].digit} className={wheels[index].direction < 0 ? 'safe-digit safe-digit-reverse' : 'safe-digit'} aria-hidden="true">
                    {wheels[index].digit}
                  </span>
                </div>
                <button type="button" onClick={() => turn(index, -1)} aria-label={`Decrease ${symbol} digit`} className="safe-wheel-button">
                  <ChevronDown className="size-5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p role="status" className="mb-3 text-sm text-stone-200">
        {isOpen
          ? 'The latch has released.'
          : failedAttempts > 0
            ? 'The latch held. Adjust the wheels and try again.'
            : 'Match the engravings to the notes you found.'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {!isOpen && (
          <button type="button" onClick={tryCombination} className="min-h-11 cursor-pointer rounded-lg bg-amber-200 px-4 py-2 text-sm font-bold text-stone-950 hover:bg-amber-100">
            Try Combination
          </button>
        )}
        <button
          type="button"
          aria-expanded={notesOpen}
          onClick={() => setNotesOpen((open) => !open)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm text-stone-100 hover:bg-white/10"
        >
          <BookOpen className="size-4" aria-hidden="true" />
          Notes · {codeNotes.length}/{BLACKWOOD_SAFE_DIALS.length}
        </button>
      </div>
      {notesOpen && (
        <div aria-label="Combination notes" className="mt-3">
          {codeNotes.length ? (
            <EvidenceEntries clues={codeNotes} />
          ) : (
            <p className="text-sm text-stone-300">You haven’t recorded any marked notes yet.</p>
          )}
        </div>
      )}
    </dialog>
  );
}
