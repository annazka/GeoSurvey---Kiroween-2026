import { useEffect, useState } from 'react';
import { BLACKWOOD_SCARE_IMAGES } from '../data/gameData';
import { soundEngine, type ScreamType } from '../lib/audio';

export interface RoomJumpscarePayload {
  entityImg: string;
  caption: string;
  screamType: ScreamType;
}

export interface FinaleJumpscarePayload {
  outcome: 'correct' | 'wrong';
  distanceKm: number;
}

interface RoomJumpscareProps {
  scare: RoomJumpscarePayload | null;
  images: readonly string[];
  onComplete: () => void;
}

export function RoomJumpscareOverlay({ scare, images, onComplete }: RoomJumpscareProps) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!scare) return;
    setTick(0);
    // Instant 0ms deafening scream on frame 0!
    soundEngine.playScream(scare.screamType);

    const frameInterval = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 60);

    const endTimer = setTimeout(() => {
      clearInterval(frameInterval);
      onComplete();
    }, 1600);

    return () => {
      clearInterval(frameInterval);
      clearTimeout(endTimer);
    };
  }, [scare, onComplete]);

  if (!scare) return null;

  const primary = images.includes(scare.entityImg) ? scare.entityImg : images[0];
  const alternates = images.filter((image) => image !== primary);
  const currentImg = tick % 3 === 2 && alternates.length
    ? alternates[Math.floor(tick / 3) % alternates.length]
    : primary;

  return (
    <div
      role="alert"
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden select-none"
    >
      <img
        src={currentImg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover jumpscare-extreme z-10"
        style={tick === 0 || tick % 4 === 2 ? { filter: 'invert(0.95) contrast(2.5) saturate(1.8)' } : undefined}
      />
      <div className="absolute inset-0 strobe-active z-20 pointer-events-none" />
      <div
        className="absolute inset-0 z-25 pointer-events-none horror-scanlines opacity-50"
      />
      <div
        className="absolute inset-0 z-30 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, transparent 18%, rgba(210, 0, 28, 0.97) 100%)',
        }}
      />
      <div className="relative z-40 px-6 text-center pointer-events-none">
        <p className="font-display text-3xl sm:text-5xl font-extrabold tracking-wider text-white drop-shadow-[0_0_32px_#e11d48] [text-shadow:0_0_40px_#e11d48,0_0_80px_#e11d48]">
          {scare.caption}
        </p>
      </div>
    </div>
  );
}

interface FinaleJumpscareProps {
  payload: FinaleJumpscarePayload | null;
  onComplete: () => void;
}

export function FinaleJumpscareOverlay({ payload, onComplete }: FinaleJumpscareProps) {
  const [stage, setStage] = useState<'fakeout' | 'lunge'>('fakeout');
  const [frameTick, setFrameTick] = useState(0);

  useEffect(() => {
    if (!payload) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    let frameInterval: ReturnType<typeof setInterval> | null = null;

    const isWrong = payload.outcome === 'wrong';
    setStage('fakeout');
    setFrameTick(0);

    if (isWrong) {
      // Brief 0.62s deceptive distance readout -> INSTANT ZERO-WARNING EXTREME LUNGE!
      soundEngine.playStaticBurst(0.16, 0.2);

      timers.push(
        setTimeout(() => {
          setStage('lunge');
          soundEngine.playScream('finale_wrong');
          frameInterval = setInterval(() => {
            setFrameTick((n) => n + 1);
          }, 62);
        }, 620)
      );

      timers.push(
        setTimeout(() => {
          if (frameInterval) clearInterval(frameInterval);
          onComplete();
        }, 3200)
      );
    } else {
      // Brief 0.78s cheerful green "EXACT MATCH!" fakeout -> INSTANT ZERO-WARNING CUT TO SCREAMING PHANTOM!
      soundEngine.playHappyChime();

      timers.push(
        setTimeout(() => {
          setStage('lunge');
          soundEngine.playScream('finale_correct');
          frameInterval = setInterval(() => {
            setFrameTick((n) => n + 1);
          }, 72);
        }, 780)
      );

      timers.push(
        setTimeout(() => {
          if (frameInterval) clearInterval(frameInterval);
          onComplete();
        }, 2850)
      );
    }

    return () => {
      timers.forEach(clearTimeout);
      if (frameInterval) clearInterval(frameInterval);
    };
  }, [payload, onComplete]);

  if (!payload) return null;

  const isWrong = payload.outcome === 'wrong';
  const firstFrame = isWrong ? 4 : 0;
  const currentGhost = BLACKWOOD_SCARE_IMAGES[(firstFrame + frameTick) % BLACKWOOD_SCARE_IMAGES.length];
  const flashInvert = frameTick === 0 || (isWrong && frameTick % 3 === 1);

  return (
    <div
      role="alert"
      className={`fixed inset-0 z-[110] flex items-center justify-center overflow-hidden select-none ${
        stage === 'fakeout' && !isWrong ? 'bg-emerald-500' : 'bg-black'
      }`}
    >
      {/* Ultra-short deceptive fakeout right before instant shock lunge */}
      {stage === 'fakeout' && !isWrong && (
        <div className="text-center px-6">
          <p className="font-mono-data text-sm tracking-widest uppercase text-emerald-100">
            Distance: {Math.round(payload.distanceKm).toLocaleString('en-US')} km
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold text-white">
            EXACT MATCH!
          </h2>
          <p className="mt-2 text-emerald-50 font-semibold">
            You pinpointed Blackwood House...
          </p>
        </div>
      )}

      {stage === 'fakeout' && isWrong && (
        <div className="relative z-20 text-center px-6 max-w-2xl">
          <p className="font-mono-data text-base sm:text-xl tracking-[0.22em] text-rose-500 uppercase font-bold">
            DISTANCE: {Math.round(payload.distanceKm).toLocaleString('en-US')} KM — WRONG
          </p>
          <p className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-white">
            SO I FOUND YOU INSTEAD.
          </p>
        </div>
      )}

      {/* Cycle the Blackwood panels during the lunge */}
      {stage === 'lunge' && (
        <>
          <img
            src={currentGhost}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover z-30 ${
              isWrong ? 'jumpscare-extreme' : 'jumpscare-lunge'
            }`}
            style={flashInvert ? { filter: 'invert(1) contrast(2.5) saturate(2)' } : undefined}
          />
          <div className="absolute inset-0 strobe-active z-40 pointer-events-none" />
          {/* Crimson blood burst */}
          <div
            className="absolute inset-0 z-40 pointer-events-none"
            style={{
              background: isWrong
                ? 'radial-gradient(circle at center, transparent 10%, rgba(220, 0, 28, 0.98) 100%)'
                : 'radial-gradient(circle at center, transparent 18%, rgba(185, 0, 28, 0.96) 100%)',
            }}
          />
          {/* Horror scanlines overlay during finale */}
          <div className="horror-scanlines absolute inset-0 z-45 opacity-60 pointer-events-none" />
          <div className="relative z-50 px-6 text-center pointer-events-none">
            <p className="font-display text-3xl sm:text-6xl font-extrabold tracking-widest text-white drop-shadow-[0_0_40px_#e11d48] [text-shadow:0_0_60px_#e11d48,0_0_20px_#ffffff]">
              {isWrong ? 'YOU CANNOT ESCAPE' : 'IT IS BEHIND YOU'}
            </p>
            <p className="mt-3 font-mono-data text-xs sm:text-sm tracking-[0.3em] text-rose-200/80 uppercase">
              {isWrong ? '— it has been following you since round 3 —' : '— you found the house. it found you first —'}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
