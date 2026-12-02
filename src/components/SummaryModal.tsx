import { RotateCcw, Skull, Trophy } from 'lucide-react';
import { getRankTitle, type RoundResult } from '../data/gameData';
import { StaticResultAtlas } from './WorldAtlasMap';

interface SummaryModalProps {
  results: RoundResult[];
  totalScore: number;
  onReplayJumpscare: (outcome: 'wrong' | 'correct') => void;
  onPlayAgain: () => void;
}

export function SummaryModal({
  results,
  totalScore,
  onReplayJumpscare,
  onPlayAgain,
}: SummaryModalProps) {
  const rank = getRankTitle(totalScore);

  return (
    <section className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-zinc-950 border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.95)] overflow-hidden my-auto text-zinc-100">
        {/* Dark Horror Post-Tour Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-black via-rose-950/30 to-black border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-800/50 text-rose-400 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-mono-data uppercase tracking-widest text-rose-400/90">
                Survey Complete · Final Dossier
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-100 mt-0.5">
                {rank}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-medium text-zinc-500">Final Score</div>
            <div className="font-mono-data text-3xl font-extrabold text-rose-400">
              {totalScore.toLocaleString('en-US')}{' '}
              <span className="text-base font-semibold text-zinc-500">/ 25,000</span>
            </div>
          </div>
        </div>

        {/* All 5 Flight Paths on Dark Haunted Atlas */}
        <div className="border-b border-white/10">
          <StaticResultAtlas
            horrorMode
            entries={results.map((r) => ({
              guessLat: r.guessLat,
              guessLng: r.guessLng,
              actualLat: r.actualLat,
              actualLng: r.actualLng,
            }))}
          />
        </div>

        {/* Tabular Breakdown Table */}
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-zinc-500">
                  <th className="py-2.5 pr-3">Round</th>
                  <th className="py-2.5 pr-3">Location</th>
                  <th className="py-2.5 pr-3 text-right">Clues</th>
                  <th className="py-2.5 pr-3 text-right">Distance</th>
                  <th className="py-2.5 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {results.map((r) => (
                  <tr key={r.roundId} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 pr-3 font-mono-data font-bold text-zinc-400">
                      0{r.roundId}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-zinc-200">{r.name}</td>
                    <td className="py-3 pr-3 text-right font-mono-data text-zinc-400">
                      {r.cluesFound}/{r.totalClues}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono-data text-zinc-400">
                      {Math.round(r.distanceKm).toLocaleString('en-US')} km
                    </td>
                    <td className="py-3 text-right font-mono-data font-bold text-rose-400">
                      {r.score.toLocaleString('en-US')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onReplayJumpscare('wrong')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900/80 border border-rose-800/60 text-rose-200 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Skull className="w-3.5 h-3.5" />
                <span>Replay Scare (Wrong)</span>
              </button>
              <button
                type="button"
                onClick={() => onReplayJumpscare('correct')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <Skull className="w-3.5 h-3.5" />
                <span>Replay Scare (Correct)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.98] text-zinc-950 font-bold text-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
