import { Clock, Eye, KeyRound, Moon } from 'lucide-react';
import type { SafeSymbol } from '../data/gameData';
import type { DiscoveredClueItem } from './PanoramaStage';

const symbolIcons = { moon: Moon, key: KeyRound, eye: Eye, clock: Clock };

export function SafeSymbolMark({ symbol }: { symbol: SafeSymbol }) {
  const Icon = symbolIcons[symbol];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 capitalize">
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span>{symbol}</span>
    </span>
  );
}

export function EvidenceEntries({ clues }: { clues: DiscoveredClueItem[] }) {
  return (
    <ul className="space-y-2">
      {clues.map((clue) => (
        <li key={clue.id} className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm text-white">
          <h3 className="font-semibold text-sky-100">{clue.title}</h3>
          {(clue.safeSymbol || clue.room) && (
            <div className="my-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-amber-100">
              {clue.safeSymbol && <SafeSymbolMark symbol={clue.safeSymbol} />}
              {clue.room && <span>{clue.room}</span>}
            </div>
          )}
          <p className="mt-1">{clue.text}</p>
          {clue.hint && <p className="mt-1 italic text-stone-300">{clue.hint}</p>}
        </li>
      ))}
    </ul>
  );
}
