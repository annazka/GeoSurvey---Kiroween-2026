import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RotateCw, Volume2, VolumeX, X } from 'lucide-react';
import { GHOST_MIRROR_BRIDE, GHOST_TV_STATIC } from '../data/gameData';
import { soundEngine } from '../lib/audio';

type TelevisionStage = 'entering' | 'signal' | 'off' | 'reveal' | 'jumpscare' | 'channels';

const CHANNELS = [
  { number: '03', label: 'NO SIGNAL', style: 'snow' },
  { number: '07', label: 'COLOR TEST', style: 'bars' },
  { number: '11', label: 'LOST BROADCAST', style: 'drift' },
  { number: '00', label: 'DEAD AIR', style: 'dark' },
] as const;

interface TelevisionExperienceProps {
  shouldScare: boolean;
  soundOn: boolean;
  onFirstScare: () => void;
  onClose: () => void;
  onToggleSound: () => void;
}

export function TelevisionExperience({
  shouldScare,
  soundOn,
  onFirstScare,
  onClose,
  onToggleSound,
}: TelevisionExperienceProps) {
  const [stage, setStage] = useState<TelevisionStage>('entering');
  const [channel, setChannel] = useState(0);
  const [channelGlitch, setChannelGlitch] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const channelFlashTimerRef = useRef<number | null>(null);
  const signalBurstTimerRef = useRef<number | null>(null);
  const openingScare = useRef(shouldScare).current;
  const onFirstScareRef = useRef(onFirstScare);
  onFirstScareRef.current = onFirstScare;

  const changeChannel = useCallback(() => {
    setChannel((current) => (current + 1) % CHANNELS.length);
    setChannelGlitch(true);
    soundEngine.playStaticBurst(0.13, 0.035);

    if (channelFlashTimerRef.current !== null) {
      window.clearTimeout(channelFlashTimerRef.current);
    }
    channelFlashTimerRef.current = window.setTimeout(() => setChannelGlitch(false), 260);
  }, []);

  useEffect(() => {
    closeButtonRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const timers: number[] = [];
    const schedule = (callback: () => void, delay: number) => {
      timers.push(window.setTimeout(callback, delay));
    };
    const cleanup = () => {
      timers.forEach(window.clearTimeout);
      if (signalBurstTimerRef.current !== null) {
        window.clearInterval(signalBurstTimerRef.current);
        signalBurstTimerRef.current = null;
      }
    };

    if (!openingScare) {
      schedule(() => setStage('channels'), 640);
      return cleanup;
    }

    schedule(() => {
      setStage('signal');
      soundEngine.playStaticBurst(0.28, 0.12);
      signalBurstTimerRef.current = window.setInterval(
        () => soundEngine.playStaticBurst(0.14, 0.045),
        760
      );
      schedule(() => {
        if (signalBurstTimerRef.current !== null) {
          window.clearInterval(signalBurstTimerRef.current);
          signalBurstTimerRef.current = null;
        }
        setStage('off');
        soundEngine.playStaticBurst(0.16, 0.06);
        schedule(() => {
          setStage('reveal');
          void soundEngine.resumeAudio().then((ready) => {
            if (ready) soundEngine.playEerieBreath();
          });
          // Let the face approach for a beat longer before the sudden cut to the scare.
          schedule(() => {
            setStage('jumpscare');
            void soundEngine.playScream('tv_banshee');
            onFirstScareRef.current();
            schedule(() => setStage('channels'), 1180);
          }, 1100);
        }, 450);
      }, 3000);
    }, 640);

    return cleanup;
  }, [openingScare]);

  useEffect(() => {
    if (stage !== 'channels') return;
    const interval = window.setInterval(changeChannel, 2700);
    return () => window.clearInterval(interval);
  }, [changeChannel, stage]);

  useEffect(
    () => () => {
      if (channelFlashTimerRef.current !== null) {
        window.clearTimeout(channelFlashTimerRef.current);
      }
    },
    []
  );

  const activeChannel = CHANNELS[channel];
  const overlay = (
    <div
      className={'tv-experience tv-experience--' + stage}
      role="dialog"
      aria-modal="true"
      aria-label="Blackwood House television"
    >
      <div className="tv-room-shadow" aria-hidden="true" />

      <div className="tv-cabinet" aria-live="off">
        <div className={'tv-screen tv-screen--' + stage + (channelGlitch ? ' tv-screen--channel-glitch' : '')}>
          {stage === 'signal' && (
            <div className="tv-tuning-screen">
              <div className="crt-static-snow tv-tuning-static" aria-hidden="true" />
              <div className="tv-screen-scanlines" aria-hidden="true" />
              <p className="tv-tuning-label">TUNING...</p>
            </div>
          )}

          {stage === 'off' && <div className="tv-power-down" aria-hidden="true" />}

          {stage === 'reveal' && (
            <div className="tv-reveal-screen" aria-hidden="true">
              <img src={GHOST_MIRROR_BRIDE} alt="" className="tv-reveal-face" draggable={false} />
              <div className="tv-reveal-vignette" />
              <div className="tv-screen-scanlines" />
            </div>
          )}

          {stage === 'jumpscare' && (
            <div className="tv-jumpscare-screen" role="alert">
              <img src={GHOST_TV_STATIC} alt="" className="tv-jumpscare-face jumpscare-extreme" draggable={false} />
              <div className="strobe-active tv-screen-strobe" aria-hidden="true" />
              <div className="tv-jumpscare-caption">THE STATIC SCREAMED AT YOU</div>
            </div>
          )}

          {stage === 'channels' && (
            <button
              type="button"
              className="tv-channel-button"
              onClick={changeChannel}
              aria-label={'Change channel from ' + activeChannel.number + ', ' + activeChannel.label}
            >
              <div className={'tv-channel-feed tv-channel-feed--' + activeChannel.style} data-channel={channel}>
                <div className="tv-channel-bars" aria-hidden="true" />
                <div className="crt-static-snow tv-channel-static" aria-hidden="true" />
                <div className="tv-screen-scanlines" aria-hidden="true" />
                <span className="tv-channel-label">CH {activeChannel.number} · {activeChannel.label}</span>
                <span className="tv-channel-footer">CLICK TO CHANGE CHANNEL</span>
              </div>
            </button>
          )}

          <div className="tv-glass-glare" aria-hidden="true" />
        </div>

        <div className="tv-lower-bezel" aria-hidden="true">
          <span className="tv-brand">BLACKWOOD</span>
          <span className="tv-speaker-grille" />
          <span className="tv-power-led" />
        </div>
      </div>

      <button
        type="button"
        className="tv-sound-button"
        onClick={onToggleSound}
        aria-label={soundOn ? 'Mute TV sound' : 'Unmute TV sound'}
      >
        {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        <span>{soundOn ? 'SOUND ON' : 'MUTED'}</span>
      </button>

      <button
        ref={closeButtonRef}
        type="button"
        className="tv-close-button"
        onClick={onClose}
        aria-label="Close television"
      >
        <X className="h-4 w-4" />
        <span>ESC</span>
      </button>

      {stage === 'channels' && (
        <p className="tv-channel-hint">
          <RotateCw className="h-3.5 w-3.5" />
          Channels keep drifting. Press Esc to return.
        </p>
      )}
    </div>
  );

  return createPortal(overlay, document.body);
}
