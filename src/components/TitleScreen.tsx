import { Compass, Eye, MapPin, Play, Sun, Volume2, VolumeX } from 'lucide-react';
import { HALLSTATT_IMAGE } from '../data/gameData';

interface TitleScreenProps {
  soundOn: boolean;
  onToggleSound: () => void;
  onStartGame: () => void;
}

export function TitleScreen({ soundOn, onToggleSound, onStartGame }: TitleScreenProps) {
  return (
    <div className="min-h-screen w-full overflow-y-auto bg-gradient-to-b from-sky-50 via-white to-amber-50/60 text-slate-900 flex flex-col">

      {/* ── TOP NAV ── */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between gap-8 border-b border-sky-100/80">
        <a
          href="#top"
          className="font-display text-2xl font-extrabold tracking-tight text-sky-900 whitespace-nowrap shrink-0"
        >
          GeoSurvey
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
          <a href="#how-to-play" className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap">How to Play</a>
          <a href="#destinations" className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap">5-Round Tour</a>
          <a href="#scoring" className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap">Scoring</a>
        </nav>

        <button
          type="button"
          onClick={onStartGame}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white text-sm font-bold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          Play Now
        </button>
      </header>

      {/* ── HERO ── */}
      <main id="top" className="w-full max-w-6xl mx-auto px-6 py-12 lg:py-16 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">

          {/* Left copy */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-sm font-semibold text-sky-700 mb-3">
              <Sun className="w-4 h-4 text-amber-500 shrink-0" />
              <span>World Explorer Quiz</span>
              <span aria-hidden="true" className="text-sky-300">·</span>
              <span>5 Global Stops</span>
              <span aria-hidden="true" className="text-sky-300">·</span>
              <span>Free to Play</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
              Explore the Globe &amp; Pin Your Location!
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              A cheerful 5-round journey across remarkable places around the world. Look around each street view, uncover hidden geographic clues, and drop your pin as close as you can on the world map.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-bold text-base shadow-[0_10px_28px_rgba(16,185,129,0.28)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Start World Tour</span>
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                className="inline-flex items-center gap-2 px-5 py-4 rounded-2xl bg-white hover:bg-sky-50 border border-slate-200 text-slate-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {soundOn ? (
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                <span>{soundOn ? 'Sound: On' : 'Sound: Off'}</span>
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500">
              <span>Drag to look around</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Press <kbd className="font-mono-data px-1 py-0.5 rounded bg-slate-100 text-slate-700 text-xs border border-slate-200">F</kbd> for Focus Lens</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Click map to drop pin</span>
            </div>
          </div>

          {/* Right: cheerful postcard preview */}
          <div className="lg:col-span-5 flex">
            <div className="w-full rounded-3xl bg-white border border-sky-100 p-5 shadow-[0_18px_48px_rgba(14,116,144,0.12)] flex flex-col justify-between">
              <div className="relative rounded-2xl overflow-hidden aspect-[16/11] bg-sky-100">
                <img
                  src={HALLSTATT_IMAGE}
                  alt="Sunny lakeside Alpine village of Hallstatt in Austria"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-amber-300">Opening Stop · Europe</div>
                    <div className="font-display text-xl font-bold text-white mt-0.5">Classic World Tour</div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/90 text-emerald-600 flex items-center justify-center shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Score strip */}
              <div id="scoring" className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="font-display text-2xl font-extrabold text-slate-900 font-mono-data">5</div>
                  <div className="text-xs text-slate-500 mt-0.5">Rounds</div>
                </div>
                <div className="border-x border-slate-100">
                  <div className="font-display text-2xl font-extrabold text-emerald-600 font-mono-data">25,000</div>
                  <div className="text-xs text-slate-500 mt-0.5">Max Score</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-amber-500 font-mono-data">100%</div>
                  <div className="text-xs text-slate-500 mt-0.5">Interactive</div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* ── HOW TO PLAY ── */}
        <section id="how-to-play" className="mt-14 pt-10 border-t border-sky-100 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">01. Survey the Scene</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">Pan across street views and explore interactive locations to recognize regional landmarks and geography.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">02. Uncover Clues</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">Activate Focus Lens or examine items to reveal hidden place names, local signs, and geographic coordinates.</p>
            </div>
          </div>

          <div className="flex items-start gap-4" id="destinations">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">03. Drop Your Pin</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">Place your marker on the interactive world atlas. The closer your guess, the higher your score.</p>
            </div>
          </div>
        </section>


      </main>

      {/* ── FOOTER ── */}
      <footer className="w-full max-w-6xl mx-auto px-6 py-5 border-t border-sky-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>GeoSurvey World Tour · Interactive World Atlas</span>
        <span>Tip: Keep sound enabled for the full travel experience</span>
      </footer>
    </div>
  );
}
