import { ArrowRight, MapPin } from 'lucide-react';
import { formatCoords, type GameRound, type RoundResult } from '../data/gameData';
import { StaticResultAtlas } from './WorldAtlasMap';

interface ResultModalProps {
  round: GameRound;
  result: RoundResult;
  totalScore: number;
  isFinalRound: boolean;
  horrorMode?: boolean;
  onNext: () => void;
}

export function ResultModal({
  round,
  result,
  totalScore,
  isFinalRound,
  horrorMode = false,
  onNext,
}: ResultModalProps) {
  const scorePct = Math.round((result.score / 5000) * 100);
  const accuracyLabel =
    result.distanceKm <= 250
      ? 'Spot On!'
      : result.distanceKm <= 900
        ? 'Very Close!'
        : result.distanceKm <= 2500
          ? 'Getting Warm'
          : 'Far Off Course';

  return (
    <section
      className={`fixed inset-0 z-50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto ${
        horrorMode ? 'bg-black/88' : 'bg-sky-950/60'
      }`}
    >
      <div
        className={`w-full max-w-2xl overflow-hidden my-auto shadow-2xl ${
          horrorMode
            ? 'rounded-2xl bg-zinc-950 border border-white/12 text-zinc-100'
            : 'rounded-3xl bg-white border border-sky-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`px-6 py-5 border-b flex flex-wrap items-center justify-between gap-4 ${
            horrorMode
              ? 'bg-black/80 border-white/10'
              : 'bg-gradient-to-r from-sky-50 via-white to-emerald-50 border-sky-100'
          }`}
        >
          <div>
            <div
              className={`flex items-center gap-2 text-xs font-semibold ${
                horrorMode ? 'text-zinc-400' : 'text-sky-700'
              }`}
            >
              <span>Round {round.id} of 5</span>
              <span aria-hidden="true" className={horrorMode ? 'text-zinc-600' : 'text-sky-300'}>
                ·
              </span>
              <span className={horrorMode ? 'text-rose-400' : 'text-emerald-600'}>
                {accuracyLabel}
              </span>
            </div>
            <h2
              className={`font-display text-2xl font-extrabold mt-1 ${
                horrorMode ? 'text-zinc-100' : 'text-slate-900'
              }`}
            >
              {round.name}
            </h2>
          </div>

          <div className="text-right">
            <div className={`text-xs font-medium ${horrorMode ? 'text-zinc-500' : 'text-slate-500'}`}>
              Round Score
            </div>
            <div
              className={`font-mono-data text-2xl sm:text-3xl font-extrabold ${
                horrorMode ? 'text-rose-400' : 'text-emerald-600'
              }`}
            >
              +{result.score.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        {/* Flight-Path World Map */}
        <div className={`border-b ${horrorMode ? 'border-white/10' : 'border-sky-100'}`}>
          <StaticResultAtlas
            horrorMode={horrorMode}
            entries={[
              {
                guessLat: result.guessLat,
                guessLng: result.guessLng,
                actualLat: result.actualLat,
                actualLng: result.actualLng,
              },
            ]}
          />
        </div>

        {/* Details & Score Bar */}
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm mb-2.5">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                horrorMode ? 'text-zinc-200' : 'text-slate-800'
              }`}
            >
              <MapPin
                className={`w-4 h-4 ${horrorMode ? 'text-rose-500' : 'text-orange-500'}`}
              />
              Distance:{' '}
              <span
                className={`font-mono-data font-bold ${
                  horrorMode ? 'text-white' : 'text-slate-900'
                }`}
              >
                {Math.round(result.distanceKm).toLocaleString('en-US')} km
              </span>
            </span>
            <span
              className={`font-mono-data text-xs ${
                horrorMode ? 'text-zinc-500' : 'text-slate-500'
              }`}
            >
              {formatCoords(round.lat, round.lng)}
            </span>
          </div>

          <div
            className={`w-full h-3 rounded-full overflow-hidden ${
              horrorMode ? 'bg-zinc-900' : 'bg-sky-100'
            }`}
          >
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                horrorMode
                  ? 'bg-gradient-to-r from-rose-800 to-rose-500'
                  : 'bg-gradient-to-r from-emerald-400 to-sky-500'
              }`}
              style={{ width: `${scorePct}%` }}
            />
          </div>

          <p
            className={`mt-4 text-sm leading-relaxed ${
              horrorMode ? 'text-zinc-400' : 'text-slate-600'
            }`}
          >
            {round.dossier}
          </p>

          <div
            className={`mt-6 pt-5 border-t flex flex-wrap items-center justify-between gap-4 ${
              horrorMode ? 'border-white/10' : 'border-slate-100'
            }`}
          >
            <div className={`text-sm ${horrorMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Total Score:{' '}
              <span
                className={`font-mono-data font-bold ${
                  horrorMode ? 'text-zinc-100' : 'text-slate-900'
                }`}
              >
                {totalScore.toLocaleString('en-US')}
              </span>{' '}
              / 25,000
            </div>

            <button
              type="button"
              onClick={onNext}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer whitespace-nowrap active:scale-[0.98] ${
                horrorMode
                  ? 'bg-rose-900 hover:bg-rose-800 border border-rose-700/70 text-rose-50'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
              }`}
            >
              <span>{isFinalRound ? 'View Final Dossier' : `Continue to Round ${round.id + 1}`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
