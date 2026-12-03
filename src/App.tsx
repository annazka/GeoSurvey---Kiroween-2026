import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  Flashlight,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  calculateScore,
  haversineKm,
  ROUNDS,
  type RoundResult,
} from './data/gameData';
import { soundEngine, type ScreamType } from './lib/audio';
import { TitleScreen } from './components/TitleScreen';
import { FloatingWorldMinimap, type GuessPin } from './components/WorldAtlasMap';
import { PanoramaStage, type DiscoveredClueItem } from './components/PanoramaStage';
import { PointAndClickStage } from './components/PointAndClickStage';
import {
  FinaleJumpscareOverlay,
  RoomJumpscareOverlay,
  type FinaleJumpscarePayload,
  type RoomJumpscarePayload,
} from './components/JumpscareOverlay';
import { ResultModal } from './components/ResultModal';
import { SummaryModal } from './components/SummaryModal';

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'FINALE_JUMPSCARE' | 'ROUND_RESULT' | 'SUMMARY';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [roundIndex, setRoundIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const [focusOrFlashlightOn, setFocusOrFlashlightOn] = useState(false);

  const [guess, setGuess] = useState<GuessPin | null>(null);
  const [heading, setHeading] = useState(0);
  const [activeRoomName, setActiveRoomName] = useState<string>('');
  const [discoveredClues, setDiscoveredClues] = useState<DiscoveredClueItem[]>([]);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [clueToast, setClueToast] = useState<string | null>(null);
  const [sealWhisper, setSealWhisper] = useState<string | null>(null);
  const [sealBrokenFlash, setSealBrokenFlash] = useState(false);

  const [results, setResults] = useState<RoundResult[]>([]);
  const [pendingFinalResult, setPendingFinalResult] = useState<RoundResult | null>(null);

  // Jumpscare states
  const [roomScare, setRoomScare] = useState<RoomJumpscarePayload | null>(null);
  const [finaleScare, setFinaleScare] = useState<FinaleJumpscarePayload | null>(null);
  const [replayingFromSummary, setReplayingFromSummary] = useState(false);

  const sealBrokenForRoundRef = useRef<number | null>(null);
  const sealWhisperTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentRound = ROUNDS[roundIndex];
  const totalScore = results.reduce((sum, r) => sum + r.score, 0);

  const isPointClick =
    currentRound.mode === 'point_and_click_simple' ||
    currentRound.mode === 'point_and_click_house';

  // Full dark horror immersion kicks in seamlessly when entering Point-and-Click phase (Maps 4 & 5)
  const horrorUI = isPointClick;

  useEffect(() => {
    soundEngine.setEnabled(soundOn);
    if (phase === 'PLAYING' && currentRound) {
      soundEngine.setHauntAmbience(currentRound.hauntLevel, true);
    } else if (phase === 'TITLE_MENU') {
      soundEngine.setHauntAmbience(0, soundOn);
    } else if (phase === 'ROUND_RESULT' && currentRound) {
      soundEngine.setHauntAmbience(currentRound.hauntLevel, true);
    } else {
      soundEngine.setHauntAmbience(0, false);
    }
  }, [phase, currentRound, soundOn]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'PLAYING') return;
      if (e.key === 'f' || e.key === 'F') {
        setFocusOrFlashlightOn((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase]);

  const showSealWhisper = useCallback((msg: string, ms = 4800) => {
    setSealWhisper(msg);
    if (sealWhisperTimerRef.current) clearTimeout(sealWhisperTimerRef.current);
    sealWhisperTimerRef.current = setTimeout(() => {
      setSealWhisper(null);
    }, ms);
  }, []);

  // Trigger dramatic demonic seal break ONLY in Maps 4 & 5 (horrorUI) when all clues are uncovered!
  useEffect(() => {
    if (phase !== 'PLAYING' || !currentRound || !horrorUI) return;
    if (
      discoveredClues.length >= currentRound.totalClues &&
      sealBrokenForRoundRef.current !== currentRound.id
    ) {
      sealBrokenForRoundRef.current = currentRound.id;
      soundEngine.playDemonicSealBreak();
      setSealBrokenFlash(true);
      setTimeout(() => setSealBrokenFlash(false), 650);
      showSealWhisper(
        'THE DEMONIC SEAL HAS SHATTERED — OPEN THE WORLD MAP TO MARK THIS CURSED PLACE.',
        6000
      );
    }
  }, [discoveredClues.length, currentRound, horrorUI, phase, showSealWhisper]);

  const handleToggleSound = () => {
    soundEngine.init();
    setSoundOn((prev) => !prev);
  };

  const resetRoundState = () => {
    setGuess(null);
    setFocusOrFlashlightOn(false);
    setDiscoveredClues([]);
    setNotebookOpen(false);
    setClueToast(null);
    setSealWhisper(null);
    setSealBrokenFlash(false);
    setHeading(0);
    setActiveRoomName('');
    setRoomScare(null);
    sealBrokenForRoundRef.current = null;
  };

  const handleStartGame = () => {
    soundEngine.init();
    soundEngine.playHappyChime();
    setRoundIndex(0);
    setResults([]);
    setPendingFinalResult(null);
    resetRoundState();
    setPhase('PLAYING');
  };

  const handleDiscoverClue = useCallback((clue: DiscoveredClueItem) => {
    setDiscoveredClues((prev) => {
      if (prev.some((c) => c.id === clue.id)) return prev;
      return [...prev, clue];
    });
    const label = `Recorded: ${clue.title}`;
    setClueToast(label);
    setTimeout(() => {
      setClueToast((cur) => (cur === label ? null : cur));
    }, 2600);
  }, []);

  const handlePlacePin = useCallback((pin: GuessPin) => {
    soundEngine.init();
    soundEngine.playHappyPinDrop();
    setGuess(pin);
  }, []);

  const handleTriggerRoomJumpscare = useCallback(
    (entityImg: string, caption: string, screamType: ScreamType) => {
      setRoomScare({ entityImg, caption, screamType });
    },
    []
  );

  const handleLockGuess = () => {
    if (!guess || !currentRound) return;
    if (horrorUI && discoveredClues.length < currentRound.totalClues) return;
    soundEngine.init();

    const distanceKm = haversineKm(guess.lat, guess.lng, currentRound.lat, currentRound.lng);
    const score = calculateScore(distanceKm);

    const roundRes: RoundResult = {
      roundId: currentRound.id,
      name: currentRound.name,
      country: currentRound.country,
      guessLat: guess.lat,
      guessLng: guess.lng,
      actualLat: currentRound.lat,
      actualLng: currentRound.lng,
      distanceKm,
      score,
      cluesFound: discoveredClues.length,
      totalClues: currentRound.totalClues,
    };

    if (currentRound.id === 5) {
      soundEngine.stopAmbience();
      setPendingFinalResult(roundRes);
      setReplayingFromSummary(false);
      const outcome = distanceKm <= 600 ? 'correct' : 'wrong';
      setFinaleScare({ outcome, distanceKm });
      setPhase('FINALE_JUMPSCARE');
    } else {
      if (!horrorUI) {
        soundEngine.playHappyChime();
      } else {
        soundEngine.playStaticBurst(0.22, 0.12);
      }
      setResults((prev) => [...prev, roundRes]);
      setPhase('ROUND_RESULT');
    }
  };

  const handleFinaleJumpscareDone = useCallback(() => {
    setFinaleScare(null);
    if (replayingFromSummary) {
      setReplayingFromSummary(false);
      setPhase('SUMMARY');
      return;
    }
    if (pendingFinalResult) {
      setResults((prev) => [...prev, pendingFinalResult]);
      setPendingFinalResult(null);
    }
    setPhase('ROUND_RESULT');
  }, [pendingFinalResult, replayingFromSummary]);

  const handleNextRound = () => {
    soundEngine.init();
    if (roundIndex + 1 < ROUNDS.length) {
      setRoundIndex((prev) => prev + 1);
      resetRoundState();
      setPhase('PLAYING');
    } else {
      setPhase('SUMMARY');
    }
  };

  const handleReplayJumpscare = (outcome: 'wrong' | 'correct') => {
    soundEngine.init();
    setReplayingFromSummary(true);
    setFinaleScare({
      outcome,
      distanceKm: outcome === 'wrong' ? 4820 : 120,
    });
    setPhase('FINALE_JUMPSCARE');
  };

  const handlePlayAgain = () => {
    soundEngine.stopAmbience();
    handleStartGame();
  };

  const compassDir = (deg: number) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  };

  if (phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        soundOn={soundOn}
        onToggleSound={handleToggleSound}
        onStartGame={handleStartGame}
      />
    );
  }

  const latestResult = results[results.length - 1];

  return (
    <div className="relative w-full h-full overflow-hidden bg-black">
      {/* Main Viewport Stage */}
      {currentRound.mode === 'panorama' ? (
        <PanoramaStage
          round={currentRound}
          focusMode={focusOrFlashlightOn}
          discoveredClues={discoveredClues}
          onDiscoverClue={handleDiscoverClue}
          onHeadingChange={setHeading}
        />
      ) : (
        <PointAndClickStage
          round={currentRound}
          brightFlashlight={focusOrFlashlightOn}
          soundOn={soundOn}
          discoveredClues={discoveredClues}
          onDiscoverClue={handleDiscoverClue}
          onTriggerRoomJumpscare={handleTriggerRoomJumpscare}
          onToggleSound={handleToggleSound}
          onRoomChange={setActiveRoomName}
          externalWhisper={sealWhisper}
        />
      )}

      {/* Crimson pulse when the demonic seal shatters */}
      {sealBrokenFlash && (
        <div className="fixed inset-0 z-30 bg-rose-900/40 pointer-events-none transition-opacity duration-500" />
      )}

      {/* ADAPTIVE NON-OBSTRUCTIVE TOP HUD:
          - Maps 1-3: Crisp compact cheerful travel bar
          - Maps 4-5: Whisper-thin frameless edge HUD so NOTHING blocks the dark horror view! */}
      {horrorUI ? (
        <header className="fixed top-3 left-3 right-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
          {/* Ultra-minimal frameless left status */}
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-white/25 bg-zinc-950/25 px-3 py-2 text-xs text-white shadow-[0_8px_28px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            <button
              type="button"
              onClick={() => {
                soundEngine.stopAmbience();
                setPhase('TITLE_MENU');
              }}
              className="font-display font-bold text-zinc-200/90 hover:text-rose-400 transition-colors cursor-pointer"
            >
              GeoSurvey
            </button>
            <span className="text-zinc-600" aria-hidden="true">·</span>
            <span className="font-mono-data text-rose-400/90 font-semibold">
              {currentRound.id}/5
            </span>
            {activeRoomName && (
              <>
                <span className="hidden sm:inline text-zinc-600" aria-hidden="true">·</span>
                <span className="hidden sm:inline text-zinc-400">{activeRoomName}</span>
              </>
            )}
          </div>

          {/* Ultra-minimal translucent edge controls */}
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl border border-white/25 bg-zinc-950/25 p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl backdrop-saturate-150">
            <button
              type="button"
              onClick={() => setNotebookOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono-data font-semibold backdrop-blur-sm transition-colors cursor-pointer ${
                notebookOpen
                  ? 'bg-rose-500/25 text-rose-100 border border-rose-300/30 shadow-inner shadow-rose-200/10'
                  : 'bg-white/5 hover:bg-white/12 text-zinc-200 border border-white/10'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {discoveredClues.length}/{currentRound.totalClues}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFocusOrFlashlightOn((prev) => !prev)}
              title="Toggle High Beam (F)"
              aria-label="Toggle High Beam"
              className={`w-8 h-8 rounded-lg backdrop-blur-sm border flex items-center justify-center transition-colors cursor-pointer ${
                focusOrFlashlightOn
                  ? 'bg-white/75 text-zinc-950 border-white shadow-lg shadow-white/10'
                  : 'bg-white/5 hover:bg-white/12 text-zinc-200 border-white/10'
              }`}
            >
              <Flashlight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/12 backdrop-blur-sm border border-white/10 text-zinc-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              {soundOn ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-zinc-500" />
              )}
            </button>
          </div>
        </header>
      ) : (
        <header className="fixed top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2.5 pointer-events-none">
          {/* Left: Brand & Round Progress */}
          <div className="pointer-events-auto bg-slate-950/30 backdrop-blur-md border border-white/20 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] px-3 py-1.5 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.stopAmbience();
                setPhase('TITLE_MENU');
              }}
              className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white hover:text-emerald-200 transition-colors whitespace-nowrap cursor-pointer drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
            >
              GeoSurvey
            </button>
            <span className="h-4 w-px bg-white/25" aria-hidden="true" />
            <div className="flex items-center gap-2 text-xs font-semibold text-white/80 whitespace-nowrap">
              <span className="font-mono-data font-bold text-emerald-200">
                Round {currentRound.id}/5
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-white/35">
                ·
              </span>
              <span className="hidden sm:inline text-white/65">{currentRound.modeBadge}</span>
            </div>
          </div>

          {/* Center: Compact Compass */}
          <div className="pointer-events-auto hidden lg:flex items-center gap-2 bg-slate-950/30 backdrop-blur-md border border-white/20 rounded-xl px-3 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] text-xs font-semibold text-white">
            <Compass className="w-4 h-4 text-sky-200 shrink-0" />
            <span className="font-mono-data font-semibold whitespace-nowrap">
              HDG {String(heading).padStart(3, '0')}° {compassDir(heading)}
            </span>
          </div>

          {/* Right: Clues, Score, Focus Lens & Sound */}
          <div className="pointer-events-auto bg-slate-950/30 backdrop-blur-md border border-white/20 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.16)] px-2 py-1 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNotebookOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                notebookOpen
                  ? 'bg-amber-300/20 backdrop-blur-md text-amber-50 border border-amber-100/25 shadow-inner shadow-amber-100/10'
                  : 'bg-white/8 hover:bg-white/15 text-white/90 border border-white/15 backdrop-blur-md'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="font-mono-data">
                {discoveredClues.length}/{currentRound.totalClues}
              </span>
            </button>

            <div className="hidden sm:flex flex-col text-right px-2 border-x border-white/20">
              <span className="text-[10px] font-medium leading-none text-white/60">Score</span>
              <span className="font-mono-data text-xs font-bold mt-0.5 text-white">
                {totalScore.toLocaleString('en-US')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setFocusOrFlashlightOn((prev) => !prev)}
              title="Press F to toggle"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                focusOrFlashlightOn
                  ? 'bg-sky-300/20 text-white border border-sky-100/30 shadow-inner shadow-sky-100/10 backdrop-blur-md'
                  : 'bg-white/8 hover:bg-white/15 text-white/90 border border-white/15 backdrop-blur-md'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Focus Lens</span>
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}
              className="w-8 h-8 rounded-lg bg-white/8 hover:bg-white/15 backdrop-blur-sm border border-white/15 text-white/90 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-zinc-500" />
              )}
            </button>
          </div>
        </header>
      )}

      {/* Map Lock / Unlock Notification in Panorama Mode */}
      {!horrorUI && sealWhisper && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-xl bg-slate-950/40 border border-white/20 text-white text-xs font-semibold shadow-lg shadow-black/20 backdrop-blur-md pointer-events-none text-center max-w-md">
          {sealWhisper}
        </div>
      )}

      {/* Quiet Clue Discovered Toast (only in Panorama mode so Horror stays clean & unobstructed) */}
      {!horrorUI && clueToast && (
        <div className="fixed top-16 right-3 z-40 px-3 py-1 rounded-xl bg-emerald-950/35 border border-white/20 text-white text-xs font-semibold shadow-lg shadow-black/20 backdrop-blur-md pointer-events-none">
          {clueToast}
        </div>
      )}

      {/* Clue Notebook Popover */}
      {notebookOpen && (
        <div
          className="fixed top-14 right-3 z-40 w-[min(350px,calc(100vw-24px))] rounded-xl border border-white/20 bg-slate-950/45 backdrop-blur-md shadow-2xl shadow-black/20 overflow-hidden"
        >
          <div
            className="px-4 py-2.5 bg-white/5 border-b border-white/15 flex items-center justify-between"
          >
            <span className="font-display text-sm font-bold text-white">
              Evidence Notes · Round {currentRound.id}
            </span>
            <button
              type="button"
              onClick={() => setNotebookOpen(false)}
              aria-label="Close clue notes"
              className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-white/10 text-white/70"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 max-h-72 overflow-y-auto space-y-2.5">
            {discoveredClues.length === 0 ? (
              <p className="text-xs leading-relaxed text-white/70">
                {isPointClick
                  ? 'No evidence uncovered yet. Sweep your flashlight over objects and doorways to inspect them.'
                  : 'No clues found yet. Toggle Focus Lens (F) and sweep over the scenery to uncover all clues.'}
              </p>
            ) : (
              discoveredClues.map((clue, idx) => (
                <div
                  key={clue.id}
                  className="p-3 rounded-xl border border-white/15 bg-white/5 backdrop-blur-md"
                >
                  <div
                    className="text-[11px] font-semibold text-sky-100"
                  >
                    0{idx + 1}. {clue.title}
                  </div>
                  <div className="mt-1 font-mono-data text-xs font-bold text-white">
                    {clue.text}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* COLLAPSIBLE WORLD ATLAS MINIMAP — Sealed by Demonic Power until all clues are uncovered! */}
      {phase === 'PLAYING' && (
        <FloatingWorldMinimap
          guess={guess}
          onPlacePin={handlePlacePin}
          onLockGuess={handleLockGuess}
          disabled={Boolean(roomScare)}
          roundNumber={currentRound.id}
          horrorMode={horrorUI}
          cluesFound={discoveredClues.length}
          totalClues={currentRound.totalClues}
          onLockedAttempt={showSealWhisper}
        />
      )}

      {/* Mid-Exploration Room Jumpscare (Map 4 & Map 5) */}
      <RoomJumpscareOverlay scare={roomScare} onComplete={() => setRoomScare(null)} />

      {/* Finale Dual Jumpscare Overlay */}
      {phase === 'FINALE_JUMPSCARE' && (
        <FinaleJumpscareOverlay
          payload={finaleScare}
          onComplete={handleFinaleJumpscareDone}
        />
      )}

      {/* Round Result Modal */}
      {phase === 'ROUND_RESULT' && latestResult && (
        <ResultModal
          round={currentRound}
          result={latestResult}
          totalScore={totalScore}
          isFinalRound={roundIndex === ROUNDS.length - 1}
          horrorMode={horrorUI}
          onNext={handleNextRound}
        />
      )}

      {/* Final Summary Dossier */}
      {phase === 'SUMMARY' && (
        <SummaryModal
          results={results}
          totalScore={totalScore}
          onReplayJumpscare={handleReplayJumpscare}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}
