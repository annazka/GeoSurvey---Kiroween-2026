import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, DoorOpen, Lock, Search, Tv } from 'lucide-react';
import { createPortal } from 'react-dom';
import {
  ALL_GHOSTS,
  DROWNED_BATHTUB_HEAD,
  GHOST_CLOSET_STALKER,
  GHOST_HOLLOW_NUN,
  GHOST_MIRROR_BRIDE,
  type GameRound,
  type PointClickRoom,
  type RoomHotspot,
} from '../data/gameData';
import { soundEngine, type ScreamType } from '../lib/audio';
import type { DiscoveredClueItem } from './PanoramaStage';
import { ArtifactInspector, type ActiveArtifact } from './ArtifactInspector';
import { DepthRoomRenderer, type RoomFxProfile } from './DepthRoomRenderer';
import { TelevisionExperience } from './TelevisionExperience';

interface PointAndClickStageProps {
  round: GameRound;
  brightFlashlight: boolean;
  soundOn: boolean;
  discoveredClues: DiscoveredClueItem[];
  onDiscoverClue: (clue: DiscoveredClueItem) => void;
  onTriggerRoomJumpscare: (entityImg: string, caption: string, screamType: ScreamType) => void;
  onToggleSound: () => void;
  onRoomChange?: (roomName: string) => void;
  externalWhisper?: string | null;
}

interface PeripheralGhost {
  img: string;
  x: number;
  y: number;
  widthPct: number;
  vanishing: boolean;
}

type BathtubStage = 'hidden' | 'rising' | 'sinking';

function pickRandomGhost(exclude?: string): string {
  const pool = exclude ? ALL_GHOSTS.filter((g) => g !== exclude) : ALL_GHOSTS;
  return pool[Math.floor(Math.random() * pool.length)] || GHOST_HOLLOW_NUN;
}

function getRoomFxProfile(roomId: string): RoomFxProfile {
  switch (roomId) {
    case 'm4-hallway':
      return 'corridor';
    case 'm4-ward':
      return 'ward';
    case 'house-exterior':
      return 'exterior';
    case 'house-foyer':
      return 'foyer';
    case 'house-living':
      return 'living';
    case 'house-dining':
      return 'dining';
    case 'house-bathroom':
      return 'bathroom';
    case 'house-bedroom':
      return 'bedroom';
    default:
      return 'corridor';
  }
}

const DUST_MOTES = [
  { left: '18%', top: '76%', delay: '0s', size: 3 },
  { left: '34%', top: '64%', delay: '1.8s', size: 2 },
  { left: '52%', top: '82%', delay: '3.2s', size: 3 },
  { left: '68%', top: '70%', delay: '0.9s', size: 2 },
  { left: '82%', top: '78%', delay: '4.1s', size: 3 },
  { left: '44%', top: '42%', delay: '2.5s', size: 2 },
];

export function PointAndClickStage({
  round,
  brightFlashlight,
  soundOn,
  discoveredClues,
  onDiscoverClue,
  onTriggerRoomJumpscare,
  onToggleSound,
  onRoomChange,
  externalWhisper,
}: PointAndClickStageProps) {
  const rooms = useMemo(() => round.rooms || [], [round.rooms]);
  const [currentRoomId, setCurrentRoomId] = useState<string>(rooms[0]?.id || '');
  const [hasEnteredHouse, setHasEnteredHouse] = useState<boolean>(
    round.mode !== 'point_and_click_house'
  );
  const [collectedKeys, setCollectedKeys] = useState<Set<string>>(new Set());
  const [roomVisits, setRoomVisits] = useState<Record<string, number>>({});
  const [pointer, setPointer] = useState({ x: 640, y: 360 });
  const [normPointer, setNormPointer] = useState({ x: 0.5, y: 0.5 });
  const [hoveredHotspot, setHoveredHotspot] = useState<RoomHotspot | null>(null);

  // Interactive Artifact & Psychological Horror state
  const [activeArtifact, setActiveArtifact] = useState<ActiveArtifact | null>(null);
  const [eventMessage, setEventMessage] = useState<string | null>(null);
  const [roomFlickering, setRoomFlickering] = useState(false);
  const [roomShuddering, setRoomShuddering] = useState(false);
  const [flashlightBlackout, setFlashlightBlackout] = useState(false);
  const [subliminalGhost, setSubliminalGhost] = useState<string | null>(null);
  const [wallGraffiti, setWallGraffiti] = useState<string | null>(null);
  const [dreadIntensity, setDreadIntensity] = useState(0);

  // Continuous WebGL-driven Room Motion States
  const [lightningIntensity, setLightningIntensity] = useState(0);
  const [bathtubStage, setBathtubStage] = useState<BathtubStage>('hidden');
  const [portraitBleeding, setPortraitBleeding] = useState(false);
  const [mirrorWiped, setMirrorWiped] = useState(false);
  const [windowWatcherVisible, setWindowWatcherVisible] = useState(false);

  // 3D Doorway Dolly Transition State
  const [dollyOrigin, setDollyOrigin] = useState({ x: 50, y: 50 });
  const [transitionState, setTransitionState] = useState<'idle' | 'entering' | 'emerging'>('idle');

  // Silent Stalker & Peripheral Apparition
  const [stalkerActive, setStalkerActive] = useState(false);
  const [stalkerImg, setStalkerImg] = useState(GHOST_HOLLOW_NUN);
  const [stalkerWhisper, setStalkerWhisper] = useState<string | null>(null);
  const [peripheralGhost, setPeripheralGhost] = useState<PeripheralGhost | null>(null);

  const [triggeredScares, setTriggeredScares] = useState<Set<string>>(new Set());
  const [tvExperienceOpen, setTvExperienceOpen] = useState(false);
  const [tvScareSeen, setTvScareSeen] = useState(false);
  const markTvScareSeen = useCallback(() => setTvScareSeen(true), []);
  const closeTvExperience = useCallback(() => setTvExperienceOpen(false), []);
  const hallwayScareUsedRef = useRef(false);
  const autoBathtubTriggeredRef = useRef(false);
  const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bathtubTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lightningRafRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const discoveredIdSet = useMemo(
    () => new Set(discoveredClues.map((c) => c.id)),
    [discoveredClues]
  );

  // Reset room state cleanly when switching rounds
  useEffect(() => {
    const firstRoom = rooms[0];
    setCurrentRoomId(firstRoom?.id || '');
    setHasEnteredHouse(round.mode !== 'point_and_click_house');
    setCollectedKeys(new Set());
    setRoomVisits(firstRoom ? { [firstRoom.id]: 1 } : {});
    setActiveArtifact(null);
    setEventMessage(null);
    setHoveredHotspot(null);
    setFlashlightBlackout(false);
    setSubliminalGhost(null);
    setWallGraffiti(null);
    setLightningIntensity(0);
    setDreadIntensity(0);
    setBathtubStage('hidden');
    setPortraitBleeding(false);
    setMirrorWiped(false);
    setWindowWatcherVisible(false);
    setStalkerActive(false);
    setStalkerWhisper(null);
    setPeripheralGhost(null);
    setTriggeredScares(new Set());
    setTvExperienceOpen(false);
    setTvScareSeen(false);
    setTransitionState('idle');
    hallwayScareUsedRef.current = false;
    autoBathtubTriggeredRef.current = false;
  }, [round.id, round.mode, rooms]);

  const currentRoom: PointClickRoom | undefined = useMemo(
    () => rooms.find((r) => r.id === currentRoomId) || rooms[0],
    [rooms, currentRoomId]
  );

  useEffect(() => {
    if (currentRoom && onRoomChange) {
      onRoomChange(currentRoom.name);
    }
  }, [currentRoom, onRoomChange]);

  const showTemporaryMessage = useCallback((msg: string, ms = 4800) => {
    setEventMessage(msg);
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    messageTimerRef.current = setTimeout(() => {
      setEventMessage(null);
    }, ms);
  }, []);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
      if (bathtubTimerRef.current) clearTimeout(bathtubTimerRef.current);
      if (lightningRafRef.current) cancelAnimationFrame(lightningRafRef.current);
    };
  }, []);

  // Pulse psychological dread warp briefly during unsettling events
  const pulseDread = useCallback((peak = 0.85, durationMs = 2400) => {
    setDreadIntensity(peak);
    setTimeout(() => setDreadIntensity(0), durationMs);
  }, []);

  // REAL-TIME DOUBLE-STRIKE THUNDERSTORM LIGHTNING CURVE DRIVING WEBGL DIRECTIONAL ILLUMINATION!
  const triggerThunderstorm = useCallback(
    (showWatcher = false, customMsg?: string) => {
      if (lightningRafRef.current) cancelAnimationFrame(lightningRafRef.current);
      const start = performance.now();
      const totalMs = 760;

      soundEngine.playThunderclap();
      setRoomShuddering(true);
      setTimeout(() => setRoomShuddering(false), 620);

      if (showWatcher) {
        setWindowWatcherVisible(true);
        setTimeout(() => setWindowWatcherVisible(false), 900);
      }

      if (customMsg) {
        showTemporaryMessage(customMsg, 4800);
      }

      const step = (now: number) => {
        const t = (now - start) / totalMs;
        if (t >= 1) {
          setLightningIntensity(0);
          lightningRafRef.current = null;
          return;
        }
        // Realistic forked double-flash intensity profile (peaks at t=0.07 and t=0.28)
        let intensity = 0;
        if (t < 0.08) intensity = t / 0.08;
        else if (t < 0.18) intensity = 1.0 - ((t - 0.08) / 0.1) * 0.82;
        else if (t < 0.28) intensity = 0.18 + ((t - 0.18) / 0.1) * 0.78;
        else intensity = Math.max(0, 0.96 * Math.pow(1 - (t - 0.28) / 0.72, 2.2));

        setLightningIntensity(intensity);
        lightningRafRef.current = requestAnimationFrame(step);
      };
      lightningRafRef.current = requestAnimationFrame(step);
    },
    [showTemporaryMessage]
  );

  // DEPTH-OCCLUDED BATHTUB EMERGENCE: Strictly ONCE per round!
  const triggerBathtubEmergence = useCallback(
    (msg?: string) => {
      if (autoBathtubTriggeredRef.current || bathtubStage !== 'hidden') {
        soundEngine.playEerieBreath();
        showTemporaryMessage(
          'The dark bathwater sits completely still now... only cold ripples cling to the porcelain rim.',
          3600
        );
        return;
      }
      autoBathtubTriggeredRef.current = true;
      if (bathtubTimerRef.current) clearTimeout(bathtubTimerRef.current);

      soundEngine.dropToSilence(4400);
      soundEngine.playWaterRiseSplash();
      setBathtubStage('rising');
      showTemporaryMessage(
        msg ||
          'The dark bathwater begins churning... sweep your flashlight over the tub rim...',
        5400
      );

      bathtubTimerRef.current = setTimeout(() => {
        soundEngine.playEerieBreath();
        setBathtubStage('sinking');
        bathtubTimerRef.current = setTimeout(() => {
          setBathtubStage('hidden');
        }, 1850);
      }, 6000);
    },
    [bathtubStage, showTemporaryMessage]
  );

  // LOUD GRANDFATHER CLOCK DING-DONG + ROOM SHUDDER
  const triggerGrandfatherClockToll = useCallback(
    (msg?: string) => {
      setRoomShuddering(true);
      pulseDread(0.6, 2600);
      soundEngine.dropToSilence(3600);
      soundEngine.playGrandfatherClockDingDong();
      showTemporaryMessage(
        msg || 'DING... DONG... The grandfather clock violently strikes 3:07 AM by itself!',
        4800
      );
      setTimeout(() => {
        setRoomShuddering(false);
        setTimeout(() => setRoomShuddering(true), 60);
        setTimeout(() => setRoomShuddering(false), 620);
      }, 1060);
    },
    [pulseDread, showTemporaryMessage]
  );

  // Spontaneous Bathroom horror: Clara rises silently out of the rippling bathwater after ~4.5s!
  useEffect(() => {
    if (
      currentRoomId !== 'house-bathroom' ||
      autoBathtubTriggeredRef.current ||
      activeArtifact ||
      transitionState !== 'idle'
    ) {
      return;
    }
    const t = setTimeout(() => {
      if (!autoBathtubTriggeredRef.current && currentRoomId === 'house-bathroom') {
        triggerBathtubEmergence(
          'Splash... something just broke the surface of the black water inside the bathtub...'
        );
      }
    }, 4500);
    return () => clearTimeout(t);
  }, [currentRoomId, activeArtifact, transitionState, triggerBathtubEmergence]);

  // PERIPHERAL SHADOW DETECTION: Vanishes with cold breath when your flashlight hits it!
  useEffect(() => {
    if (!peripheralGhost || peripheralGhost.vanishing || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const gx = rect.left + (peripheralGhost.x / 100) * rect.width;
    const gy = rect.top + (peripheralGhost.y / 100) * rect.height;
    const dist = Math.hypot(pointer.x - gx, pointer.y - gy);

    if (dist < 175) {
      setPeripheralGhost((prev) => (prev ? { ...prev, vanishing: true } : null));
      soundEngine.playEerieBreath();
      pulseDread(0.45, 1100);
      showTemporaryMessage('Something just slipped out of your flashlight beam...', 3600);
      setTimeout(() => {
        setPeripheralGhost(null);
      }, 360);
    }
  }, [pointer, peripheralGhost, pulseDread, showTemporaryMessage]);

  // PSYCHOLOGICAL & ATMOSPHERIC HORROR DIRECTOR
  useEffect(() => {
    if (tvExperienceOpen) return;

    const isHouse = round.mode === 'point_and_click_house';
    const intervalMs = isHouse ? 9200 : 12800;

    const timer = setInterval(() => {
      if (tvExperienceOpen || activeArtifact || transitionState !== 'idle') return;

      if (!hasEnteredHouse) {
        if (Math.random() < 0.65) {
          triggerThunderstorm(
            true,
            'CRACK! Lightning floods the porch — a pale figure stood staring from the broken upstairs window...'
          );
        }
        return;
      }

      const roll = Math.random();
      const hasWindow =
        currentRoomId === 'house-living' ||
        currentRoomId === 'house-bedroom' ||
        currentRoomId === 'm4-ward';

      if (hasWindow && roll < 0.25) {
        triggerThunderstorm(
          true,
          'BOOM! Lightning turns the walls blinding white — a silhouette hovered just outside the glass!'
        );
      } else if (currentRoomId === 'house-living' && roll < 0.43) {
        triggerGrandfatherClockToll();
      } else if (roll < 0.58) {
        const sideLeft = Math.random() < 0.5;
        setPeripheralGhost({
          img: pickRandomGhost(),
          x: sideLeft ? 16 + Math.random() * 14 : 72 + Math.random() * 14,
          y: 34 + Math.random() * 20,
          widthPct: 12,
          vanishing: false,
        });
        setTimeout(() => {
          setPeripheralGhost(null);
        }, 7000);
      } else if (roll < 0.74) {
        soundEngine.dropToSilence(3200);
        setFlashlightBlackout(true);
        pulseDread(0.9, 2700);
        soundEngine.playApproachingFootsteps();
        showTemporaryMessage(
          'Your flashlight sputters dead... slow wet footsteps walk closer from behind you.',
          3400
        );
        setTimeout(() => {
          setFlashlightBlackout(false);
          const writings = ['BEHIND YOU', '3:07 AM', 'SHE DROWNED HERE', 'DO NOT LEAVE'];
          setWallGraffiti(writings[Math.floor(Math.random() * writings.length)]);
          soundEngine.playEerieBreath();
          setTimeout(() => setWallGraffiti(null), 5500);
        }, 2350);
      } else if (roll < 0.86) {
        setSubliminalGhost(pickRandomGhost());
        soundEngine.playSubliminalThud();
        pulseDread(0.75, 450);
        setTimeout(() => {
          setSubliminalGhost(null);
        }, 125);
      } else {
        soundEngine.dropToSilence(3800);
        soundEngine.playGhostlyHum();
        pulseDread(0.55, 4200);
        setStalkerImg(pickRandomGhost());
        setStalkerActive(true);
        setStalkerWhisper(
          isHouse
            ? 'The house drops into dead silence... a child’s faint humming echoes inside the room.'
            : 'Everything falls silent... someone is standing completely motionless in the dark.'
        );
        setTimeout(() => {
          setStalkerActive(false);
          setStalkerWhisper(null);
        }, 5600);
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    round.mode,
    hasEnteredHouse,
    currentRoomId,
    activeArtifact,
    transitionState,
    tvExperienceOpen,
    pulseDread,
    showTemporaryMessage,
    triggerThunderstorm,
    triggerGrandfatherClockToll,
  ]);

  // 3D DOORWAY CAMERA DOLLY TRANSITION: Physically zooms into the clicked doorway!
  const navigateToRoom = useCallback(
    (targetId: string, doorX = 50, doorY = 50, enteringHouse = false) => {
      if (targetId === currentRoomId || transitionState !== 'idle') return;
      soundEngine.init();
      soundEngine.playDoorCreak();
      setHoveredHotspot(null);
      setStalkerActive(false);
      setStalkerWhisper(null);
      setPeripheralGhost(null);
      setWallGraffiti(null);
      setBathtubStage('hidden');
      setDollyOrigin({ x: doorX, y: doorY });
      setTransitionState('entering');

      const shouldHallwayScare =
        !enteringHouse &&
        round.mode === 'point_and_click_house' &&
        !hallwayScareUsedRef.current &&
        discoveredClues.length >= 3 &&
        Math.random() < 0.55;

      const delay = enteringHouse ? 460 : 320;

      setTimeout(() => {
        setCurrentRoomId(targetId);
        let nextVisitCount = 1;
        setRoomVisits((prev) => {
          nextVisitCount = (prev[targetId] || 0) + 1;
          return { ...prev, [targetId]: nextVisitCount };
        });

        if (enteringHouse) {
          setHasEnteredHouse(true);
        }
        setTransitionState('emerging');
        setTimeout(() => setTransitionState('idle'), 340);

        if (enteringHouse) {
          setTimeout(() => {
            soundEngine.playDoorSlam();
            setRoomFlickering(true);
            setRoomShuddering(true);
            pulseDread(0.85, 1600);
            setTimeout(() => {
              setRoomFlickering(false);
              setRoomShuddering(false);
            }, 720);
            showTemporaryMessage(
              'SLAM! The front door bolted shut behind you. A demonic force seals the map until every truth inside is uncovered.',
              5600
            );
          }, 260);
        } else if (shouldHallwayScare) {
          hallwayScareUsedRef.current = true;
          onTriggerRoomJumpscare(
            GHOST_HOLLOW_NUN,
            'SHE WAS WAITING IN THE HALLWAY',
            'corridor_screech'
          );
        } else if (round.mode === 'point_and_click_house') {
          if (targetId === 'house-foyer' && nextVisitCount >= 2) {
            soundEngine.playEerieBreath();
            showTemporaryMessage(
              'Look at the family portrait on the wall... dark liquid is trickling from their eyes.',
              4200
            );
          } else if (targetId === 'house-living' && nextVisitCount >= 2) {
            soundEngine.playStaticBurst(0.28, 0.16);
            showTemporaryMessage(
              'The old TV crackles louder on its own... cold static light spills across the floor.',
              4000
            );
          } else if (targetId === 'house-dining' && nextVisitCount >= 2) {
            setWallGraffiti('TURN AROUND');
            soundEngine.playDoorCreak();
            setTimeout(() => setWallGraffiti(null), 5000);
          } else if (Math.random() < 0.35) {
            setPeripheralGhost({
              img: pickRandomGhost(),
              x: 50,
              y: 40,
              widthPct: 11,
              vanishing: false,
            });
          }
        }
      }, delay);
    },
    [
      currentRoomId,
      transitionState,
      round.mode,
      discoveredClues.length,
      onTriggerRoomJumpscare,
      pulseDread,
      showTemporaryMessage,
    ]
  );

  const handleHotspotClick = (spot: RoomHotspot) => {
    soundEngine.init();

    if (spot.kind === 'door' && spot.targetRoomId) {
      if (spot.requiresKey && !collectedKeys.has(spot.requiresKey)) {
        soundEngine.playGhostKnock();
        showTemporaryMessage(
          spot.lockedMessage || 'The door is bolted shut. You need a key to open it.',
          4800
        );
        return;
      }
      navigateToRoom(spot.targetRoomId, spot.x, spot.y, Boolean(spot.entersHouse));
      return;
    }

    if (spot.kind === 'tv') {
      soundEngine.cancelDreadSilence();
      void soundEngine.resumeAudio();
      setRoomShuddering(false);
      setHoveredHotspot(null);
      setTvExperienceOpen(true);
      return;
    }

    if (spot.kind === 'clue' && spot.clueId && spot.clueText) {
      const isNew = !discoveredIdSet.has(spot.clueId);
      let grantedKey = false;

      if (spot.grantsKey && !collectedKeys.has(spot.grantsKey)) {
        grantedKey = true;
        setCollectedKeys((prev) => new Set(prev).add(spot.grantsKey!));
        soundEngine.playKeyPickup();
      } else if (spot.id === 'h-diary') {
        soundEngine.playMusicBox();
      } else {
        soundEngine.playEerieClueFound();
      }

      if (isNew) {
        onDiscoverClue({
          id: spot.clueId,
          title: spot.clueTitle || spot.label,
          text: spot.clueText,
        });
      }

      setActiveArtifact({
        artifactType: spot.artifactType || 'envelope',
        title: spot.clueTitle || spot.label,
        clueText: spot.clueText,
        subtext: spot.clueSubtext || '',
        isNew,
        isLocationClue: spot.clueRole === 'location',
        grantedKey,
      });
      return;
    }

    if (spot.kind === 'scare') {
      if (spot.requiresSecondClickForScare && !mirrorWiped) {
        setMirrorWiped(true);
        soundEngine.dropToSilence(2800);
        soundEngine.playEerieBreath();
        pulseDread(0.65, 2200);
        showTemporaryMessage(spot.spookyMessage || 'Something is written on the glass...', 4600);
        return;
      }

      const alreadyScared = triggeredScares.has(spot.id);
      if (!alreadyScared) {
        setTriggeredScares((prev) => new Set(prev).add(spot.id));
        onTriggerRoomJumpscare(
          spot.scareEntityImg || GHOST_HOLLOW_NUN,
          spot.scareText || 'IT IS RIGHT IN FRONT OF YOU',
          spot.scareScream || 'asylum_shriek'
        );
      } else {
        soundEngine.playEerieBreath();
        showTemporaryMessage('Nothing is there now... yet you still feel icy breath on your neck.', 3400);
      }
      return;
    }

    if (spot.kind === 'spooky') {
      switch (spot.spookyEffect) {
        case 'flicker':
          setRoomFlickering(true);
          pulseDread(0.5, 1100);
          soundEngine.playStaticBurst(0.35, 0.16);
          setTimeout(() => setRoomFlickering(false), 950);
          if (spot.spookyMessage) showTemporaryMessage(spot.spookyMessage, 4600);
          break;
        case 'window_watcher':
          triggerThunderstorm(true, spot.spookyMessage);
          break;
        case 'porch_steps':
          soundEngine.playApproachingFootsteps();
          if (spot.spookyMessage) showTemporaryMessage(spot.spookyMessage, 4600);
          break;
        case 'blood_eyes':
          setPortraitBleeding(true);
          soundEngine.dropToSilence(2600);
          soundEngine.playEerieBreath();
          if (spot.spookyMessage) showTemporaryMessage(spot.spookyMessage, 4600);
          break;
        case 'shadow_stairs':
          setRoomFlickering(true);
          pulseDread(0.65, 2400);
          soundEngine.playDoorCreak();
          setStalkerImg(GHOST_HOLLOW_NUN);
          setStalkerActive(true);
          setTimeout(() => setRoomFlickering(false), 850);
          setTimeout(() => setStalkerActive(false), 2800);
          if (spot.spookyMessage) showTemporaryMessage(spot.spookyMessage, 4600);
          break;
        case 'clock':
          triggerGrandfatherClockToll(spot.spookyMessage);
          break;
        case 'cabinet':
          soundEngine.dropToSilence(3200);
          soundEngine.playDoorSlam();
          pulseDread(0.7, 2000);
          setRoomFlickering(true);
          setStalkerImg(GHOST_CLOSET_STALKER);
          setStalkerActive(true);
          setTimeout(() => setRoomFlickering(false), 750);
          setTimeout(() => setStalkerActive(false), 2100);
          if (spot.spookyMessage) showTemporaryMessage(spot.spookyMessage, 4600);
          break;
        case 'bathtub':
          triggerBathtubEmergence(spot.spookyMessage);
          break;
        case 'lightning':
          triggerThunderstorm(true, spot.spookyMessage);
          break;
        default:
          soundEngine.playStaticBurst(0.25, 0.12);
          if (spot.spookyMessage) showTemporaryMessage(spot.spookyMessage, 4600);
      }
    }
  };

  const handleStalkerClick = () => {
    const img = stalkerImg;
    setStalkerActive(false);
    setStalkerWhisper(null);
    onTriggerRoomJumpscare(img, 'DO NOT LOOK AT IT', 'corridor_screech');
  };

  const handleBathtubHeadClick = () => {
    setBathtubStage('hidden');
    onTriggerRoomJumpscare(
      DROWNED_BATHTUB_HEAD,
      'CLARA PULLED YOU INTO THE WATER',
      'mirror_wail'
    );
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    setPointer({ x: e.clientX, y: e.clientY });
    if (rect && rect.width > 0 && rect.height > 0) {
      setNormPointer({
        x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      });
    }
  };

  if (!currentRoom) return null;

  const isHouse = round.mode === 'point_and_click_house';
  const roomProfile = getRoomFxProfile(currentRoom.id);
  const hoveredLocked = Boolean(
    hoveredHotspot?.requiresKey && !collectedKeys.has(hoveredHotspot.requiresKey)
  );
  const currentVisits = roomVisits[currentRoom.id] || 1;
  const activeSubtitle = externalWhisper || stalkerWhisper || eventMessage;

  // Room elements stay 100% rock-steady with the rigid room; only foreground dust/mist glides gently for spatial depth!
  const midShiftX = 0;
  const midShiftY = 0;
  const fgMistX = (normPointer.x - 0.5) * -10;
  const fgMistY = (normPointer.y - 0.5) * -6;

  // Compute flashlight proximity [0..1] to any room coordinate so entities catch REAL flashlight light
  // instead of glowing like bright pasted PNGs in pitch darkness!
  const beamLightAt = (pctX: number, pctY: number) => {
    if (lightningIntensity > 0.25) return Math.min(1, 0.45 + lightningIntensity * 0.75);
    if (flashlightBlackout) return 0.06;
    const dx = normPointer.x - pctX / 100;
    const dy = normPointer.y - pctY / 100;
    const dist = Math.hypot(dx * 1.4, dy);
    const rad = brightFlashlight ? 0.46 : 0.31;
    return Math.max(0.14, Math.min(1, 1.15 - dist / rad));
  };

  // 3D Doorway Dolly transform
  const dollyStyle: React.CSSProperties = {
    transformOrigin: `${dollyOrigin.x}% ${dollyOrigin.y}%`,
    transform:
      transitionState === 'entering'
        ? 'scale(1.24)'
        : transitionState === 'emerging'
          ? 'scale(1.04)'
          : 'scale(1)',
    opacity: transitionState === 'entering' ? 0 : 1,
    filter: transitionState === 'entering' ? 'blur(4px) brightness(0.2)' : 'none',
  };

  const tubLight = beamLightAt(79, 46);
  const stalkerLight = beamLightAt(currentRoom.stalkerSpot.x, currentRoom.stalkerSpot.y);

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      className="relative w-full h-full overflow-hidden bg-black select-none"
    >
      {/* 3D DEPTH-DISPLACED, NORMAL-LIT ROOM VIEWPORT WITH DOORWAY DOLLY */}
      <div
        style={dollyStyle}
        className={`relative w-full h-full transition-all duration-350 ease-out ${
          roomFlickering ? 'room-flicker' : ''
        } ${roomShuddering ? 'thunder-shudder' : ''}`}
      >
        {/* LIVE WEBGL 3D DEPTH-PARALLAX & VOLUMETRIC NORMAL-MAPPED ROOM SHADER */}
        <DepthRoomRenderer
          imageSrc={currentRoom.image}
          alt={currentRoom.name}
          profile={roomProfile}
          normPointer={normPointer}
          brightFlashlight={brightFlashlight}
          flashlightBlackout={flashlightBlackout}
          lightningIntensity={lightningIntensity}
          waterAgitation={bathtubStage === 'rising' ? 1.0 : bathtubStage === 'sinking' ? 0.55 : 0.12}
          dreadIntensity={dreadIntensity}
          isHouse={isHouse}
        />

        {/* ==================== DEPTH-SYNCHRONIZED ENVIRONMENTAL LAYER ==================== */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            transform: `translate3d(${midShiftX}px, ${midShiftY}px, 0)`,
            transition: 'transform 120ms ease-out',
          }}
        >
          {/* 1. Exterior Upstairs Window: Only backlit during real lightning flash! */}
          {currentRoom.id === 'house-exterior' && windowWatcherVisible && lightningIntensity > 0.12 && (
            <img
              src={GHOST_HOLLOW_NUN}
              alt=""
              draggable={false}
              className="embedded-entity absolute pointer-events-none"
              style={{
                left: '50.8%',
                top: '20%',
                width: '8.2%',
                opacity: Math.min(0.85, lightningIntensity * 0.9),
                filter: 'grayscale(100%) contrast(1.8) brightness(0.6) blur(0.6px)',
                transform: 'translate(-50%, -50%)',
              }}
            />
          )}

          {/* 2. Foyer: Bleeding Portrait Eyes synced to room wall */}
          {currentRoom.id === 'house-foyer' && (portraitBleeding || currentVisits >= 2) && (
            <div
              className="absolute pointer-events-none flex gap-2.5"
              style={{
                left: '70.8%',
                top: '28%',
                opacity: beamLightAt(71, 30),
                transform: 'translate(-50%, 0)',
              }}
            >
              <div className="w-1.5 h-10 rounded-b-full bg-red-950/95 shadow-[0_0_8px_#dc2626] blood-trickle" />
              <div className="w-1.5 h-12 rounded-b-full bg-red-950/95 shadow-[0_0_8px_#dc2626] blood-trickle" />
            </div>
          )}

          {/* 4. Bathroom: DEPTH-OCCLUDED & FLASHLIGHT-LIT BATHTUB EMERGENCE (Zero flat PNG look!) */}
          {currentRoom.id === 'house-bathroom' && (
            <>
              {/* Dripping faucet droplet catching flashlight */}
              <div
                className="faucet-drip absolute pointer-events-none w-1.5 h-2.5 rounded-full bg-rose-900/75"
                style={{ left: '42.4%', top: '61.5%', opacity: beamLightAt(42, 62) }}
              />

              {/* Perspective-slanted clip along the clawfoot bathtub rim — smaller, natural scale! */}
              {bathtubStage !== 'hidden' && (
                <div
                  className="absolute overflow-hidden pointer-events-auto"
                  style={{
                    left: '72.5%',
                    top: '41%',
                    width: '13.5%',
                    height: '21%',
                    clipPath: 'polygon(0% 0%, 100% 0%, 100% 98%, 0% 80%)',
                  }}
                >
                  <button
                    type="button"
                    onClick={handleBathtubHeadClick}
                    aria-label="Drowned apparition rising from bathtub"
                    className={`relative w-full h-full bg-transparent border-0 p-0 cursor-pointer focus:outline-none ${
                      bathtubStage === 'rising' ? 'bathtub-head-rise' : 'bathtub-head-sink'
                    }`}
                  >
                    <img
                      src={DROWNED_BATHTUB_HEAD}
                      alt=""
                      draggable={false}
                      className="w-full h-full object-contain transition-opacity duration-150"
                      style={{
                        mixBlendMode: 'lighten',
                        opacity: 0.18 + tubLight * 0.78,
                        filter: `grayscale(100%) contrast(1.45) brightness(${(0.28 + tubLight * 0.65).toFixed(2)})`,
                        WebkitMaskImage:
                          'radial-gradient(ellipse 56% 62% at 50% 56%, black 38%, transparent 88%)',
                        maskImage:
                          'radial-gradient(ellipse 56% 62% at 50% 56%, black 38%, transparent 88%)',
                      }}
                    />
                  </button>

                  {/* Water surface foam & ripples at the exact bathtub waterline */}
                  <div
                    className="water-ripple absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[82%] h-3 rounded-full border border-zinc-300/30 pointer-events-none"
                    style={{ opacity: tubLight * 0.65 }}
                  />
                </div>
              )}

              {/* Bloody warning scratched onto Bathroom mirror */}
              {mirrorWiped && (
                <div
                  className="absolute pointer-events-none text-center"
                  style={{
                    left: '37%',
                    top: '28%',
                    opacity: beamLightAt(37, 28),
                    transform: 'translate(-50%, -50%) rotate(-4deg)',
                  }}
                >
                  <span className="font-display font-extrabold text-sm sm:text-base tracking-widest text-rose-700/90 drop-shadow-[0_0_10px_rgba(225,29,72,0.8)]">
                    DO NOT LOOK AGAIN
                  </span>
                </div>
              )}
            </>
          )}

          {/* 5. Master Bedroom: Blinking Wardrobe Eyes + Lightning-Only Storm Window Silhouette */}
          {currentRoom.id === 'house-bedroom' && (
            <>
              {!triggeredScares.has('h-closet') && (
                <div
                  className="wardrobe-eyes absolute pointer-events-none flex items-center gap-2.5"
                  style={{ left: '63.2%', top: '34.5%', transform: 'translate(-50%, -50%)' }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-200/75 shadow-[0_0_8px_#ffffff]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-200/75 shadow-[0_0_8px_#ffffff]" />
                </div>
              )}

              {windowWatcherVisible && lightningIntensity > 0.12 && (
                <img
                  src={GHOST_MIRROR_BRIDE}
                  alt=""
                  draggable={false}
                  className="embedded-entity absolute pointer-events-none"
                  style={{
                    left: '39%',
                    top: '34%',
                    width: '12.5%',
                    opacity: Math.min(0.85, lightningIntensity * 0.85),
                    filter: 'grayscale(100%) contrast(1.8) brightness(0.65) blur(0.6px)',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )}
            </>
          )}

          {/* Psychological Wall Scratches lit organically by flashlight */}
          {wallGraffiti && (
            <div
              className="absolute pointer-events-none text-center"
              style={{
                left: '50%',
                top: '34%',
                opacity: beamLightAt(50, 34) * 0.85,
                transform: 'translate(-50%, -50%) rotate(-3deg)',
              }}
            >
              <span className="font-display font-extrabold text-2xl sm:text-4xl tracking-[0.22em] text-rose-800/80 drop-shadow-[0_0_12px_rgba(0,0,0,0.95)]">
                {wallGraffiti}
              </span>
            </div>
          )}

          {/* Silent Peripheral Shadow — lit only by dim edge light, vanishes cleanly when swept */}
          {peripheralGhost && (
            <img
              src={peripheralGhost.img}
              alt=""
              draggable={false}
              className={`embedded-entity absolute pointer-events-none transition-all duration-300 ${
                peripheralGhost.vanishing ? 'opacity-0 scale-110' : 'ghost-drift'
              }`}
              style={{
                left: `${peripheralGhost.x}%`,
                top: `${peripheralGhost.y}%`,
                width: `${peripheralGhost.widthPct}%`,
                opacity: peripheralGhost.vanishing
                  ? 0
                  : 0.15 + beamLightAt(peripheralGhost.x, peripheralGhost.y) * 0.52,
                filter: 'grayscale(100%) contrast(1.6) brightness(0.48) blur(0.5px)',
                transform: 'translate(-50%, -50%)',
              }}
            />
          )}

          {/* Motionless Depth-Lit Stalker (Blends into dark shadows until your beam reveals it!) */}
          {stalkerActive && (
            <button
              type="button"
              onClick={handleStalkerClick}
              aria-label="Shadowy figure"
              className="absolute z-15 pointer-events-auto cursor-pointer bg-transparent border-0 p-0 focus:outline-none ghost-drift"
              style={{
                left: `${currentRoom.stalkerSpot.x}%`,
                top: `${currentRoom.stalkerSpot.y}%`,
                width: `${currentRoom.stalkerSpot.widthPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <img
                src={stalkerImg}
                alt=""
                draggable={false}
                className="embedded-entity w-full h-auto transition-opacity duration-150"
                style={{
                  opacity: 0.18 + stalkerLight * 0.68,
                  filter: `grayscale(100%) contrast(1.6) brightness(${(0.32 + stalkerLight * 0.45).toFixed(2)})`,
                }}
              />
            </button>
          )}
        </div>

        {/* ==================== FOREGROUND 3D DEPTH LAYER (Faster Parallax Dust & Volumetric Mist) ==================== */}
        <div
          className="absolute inset-0 pointer-events-none z-15 overflow-hidden"
          style={{
            transform: `translate3d(${fgMistX}px, ${fgMistY}px, 0)`,
            transition: 'transform 140ms ease-out',
          }}
        >
          {/* Floating dust motes closer to lens for unmistakable 3D spatial depth */}
          {DUST_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="dust-mote absolute rounded-full bg-amber-100/40 blur-[0.8px]"
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                animationDelay: m.delay,
              }}
            />
          ))}

          {/* Atmospheric foreground cold mist drift */}
          <div
            className="absolute -bottom-12 -left-16 w-[65%] h-44 rounded-full opacity-20 blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(160, 175, 195, 0.28) 0%, transparent 72%)',
            }}
          />
          <div
            className="absolute -bottom-16 -right-12 w-[58%] h-40 rounded-full opacity-18 blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(145, 160, 180, 0.24) 0%, transparent 72%)',
            }}
          />
        </div>

        {/* PURE INVISIBLE ZERO-OUTLINE IMMERSIVE HOTSPOTS */}
        {currentRoom.hotspots.map((spot) => (
          <button
            key={spot.id}
            type="button"
            onClick={() => handleHotspotClick(spot)}
            onMouseEnter={() => setHoveredHotspot(spot)}
            onMouseLeave={() => setHoveredHotspot((prev) => (prev?.id === spot.id ? null : prev))}
            aria-label={spot.label}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-1 focus-visible:outline-rose-500/40"
            style={{
              left: `${spot.x}%`,
              top: `${spot.y}%`,
              width: `${spot.w}%`,
              height: `${spot.h}%`,
            }}
          />
        ))}
      </div>

      {/* Subtle Blinding Glare Peak synced to WebGL directional lightning */}
      {lightningIntensity > 0.35 && (
        <div
          className="fixed inset-0 z-30 bg-sky-50 pointer-events-none"
          style={{ opacity: Math.min(0.62, (lightningIntensity - 0.35) * 0.95) }}
        />
      )}

      {/* 125ms Subliminal Apparition Flash */}
      {subliminalGhost && (
        <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center bg-black/35">
          <img
            src={subliminalGhost}
            alt=""
            className="w-full h-full object-cover opacity-35 mix-blend-lighten contrast-150"
          />
        </div>
      )}

      {/* Subtle film scanlines */}
      <div className="horror-scanlines absolute inset-0 z-20 opacity-30" />

      {/* Persistent dread vignette — always present in horror rooms */}
      <div className="dread-vignette absolute inset-0 z-20" />

      {/* Eye-strain subliminal flicker */}
      <div className="eye-strain-flash fixed inset-0 z-20" />

      {/* Breathing dark overlay synced to heartbeat rhythm */}
      {isHouse && <div className="breathing-dark fixed inset-0 z-20" />}

      {/* ULTRA-MINIMAL NON-OBSTRUCTIVE BOTTOM SUBTITLE */}
      {hoveredHotspot && !activeArtifact && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 text-zinc-200/95 text-xs sm:text-sm font-medium tracking-wide pointer-events-none drop-shadow-[0_2px_10px_rgba(0,0,0,1)]">
          {hoveredLocked ? (
            <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          ) : hoveredHotspot.kind === 'door' ? (
            <DoorOpen className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          ) : hoveredHotspot.kind === 'tv' ? (
            <Tv className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          ) : hoveredHotspot.clueId && discoveredIdSet.has(hoveredHotspot.clueId) ? (
            <Check className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          ) : (
            <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          )}
          <span>{hoveredHotspot.label}</span>
        </div>
      )}

      {/* Atmospheric Whisper / Story Event Subtitle */}
      {activeSubtitle && !activeArtifact && (
        <div className="fixed bottom-11 left-1/2 -translate-x-1/2 z-30 max-w-2xl px-4 text-center text-rose-100/92 text-xs sm:text-sm font-medium italic tracking-wide pointer-events-none drop-shadow-[0_2px_14px_rgba(0,0,0,1)]">
          {activeSubtitle}
        </div>
      )}

      {/* REAL INTERACTIVE PHYSICAL ARTIFACT INSPECTOR */}
      <ArtifactInspector
        artifact={activeArtifact}
        onClose={() => setActiveArtifact(null)}
        onPhotoCorrupted={() => setPortraitBleeding(true)}
      />

      {tvExperienceOpen && (
        <TelevisionExperience
          shouldScare={!tvScareSeen}
          soundOn={soundOn}
          onFirstScare={markTvScareSeen}
          onClose={closeTvExperience}
          onToggleSound={onToggleSound}
        />
      )}
    </div>
  );
}
