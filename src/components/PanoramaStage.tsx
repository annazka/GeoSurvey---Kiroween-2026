import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type { GameRound } from '../data/gameData';
import { soundEngine } from '../lib/audio';

export interface DiscoveredClueItem {
  id: string;
  title: string;
  text: string;
}

interface PanoramaStageProps {
  round: GameRound;
  focusMode: boolean;
  discoveredClues: DiscoveredClueItem[];
  onDiscoverClue: (clue: DiscoveredClueItem) => void;
  onHeadingChange: (headingDeg: number) => void;
}

export function PanoramaStage({
  round,
  focusMode,
  discoveredClues,
  onDiscoverClue,
  onHeadingChange,
}: PanoramaStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const panLayerRef = useRef<HTMLDivElement | null>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.08);
  const [pointer, setPointer] = useState({ x: -500, y: -500 });
  const [activeClueIds, setActiveClueIds] = useState<Set<string>>(new Set());
  const [entityAlert, setEntityAlert] = useState(false);

  const draggingRef = useRef(false);
  const dragStartRef = useRef({ mx: 0, my: 0, bx: 0, by: 0 });
  const entitySoundCooldownRef = useRef(0);
  const discoveredIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    discoveredIdsRef.current = new Set(discoveredClues.map((c) => c.id));
  }, [discoveredClues]);

  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setZoom(1.08);
    setActiveClueIds(new Set());
    setEntityAlert(false);
    onHeadingChange(0);
  }, [round.id, onHeadingChange]);

  const clampPan = useCallback((nx: number, ny: number, z: number) => {
    const stage = stageRef.current;
    const layer = panLayerRef.current;
    if (!stage || !layer) return { x: nx, y: ny };
    const maxX = Math.max(0, (layer.offsetWidth * z - stage.clientWidth) / 2);
    const maxY = Math.max(0, (layer.offsetHeight * z - stage.clientHeight) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  const updatePan = useCallback(
    (nx: number, ny: number, z = zoom) => {
      const clamped = clampPan(nx, ny, z);
      setPan(clamped);
      const heading = (((-clamped.x * 0.25) % 360) + 360) % 360;
      onHeadingChange(Math.round(heading));
    },
    [clampPan, zoom, onHeadingChange]
  );

  useEffect(() => {
    if (!focusMode || !panLayerRef.current) {
      setActiveClueIds(new Set());
      setEntityAlert(false);
      return;
    }

    const rect = panLayerRef.current.getBoundingClientRect();
    const radius = 158;
    const newlyVisible = new Set<string>();

    (round.scatteredClues || []).forEach((clue) => {
      const cx = rect.left + (clue.x / 100) * rect.width;
      const cy = rect.top + (clue.y / 100) * rect.height;
      const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
      if (dist <= radius) {
        newlyVisible.add(clue.id);
        if (!discoveredIdsRef.current.has(clue.id)) {
          discoveredIdsRef.current.add(clue.id);
          if (round.hauntLevel >= 2) {
            soundEngine.playEerieClueFound();
          } else {
            soundEngine.playHappyChime();
          }
          onDiscoverClue({
            id: clue.id,
            title: 'Street Clue',
            text: clue.text,
          });
        }
      }
    });

    setActiveClueIds(newlyVisible);

    let nearEntity = false;
    (round.entities || []).forEach((ent) => {
      const ex = rect.left + ((ent.leftPct + ent.widthPct / 2) / 100) * rect.width;
      const ey = rect.top + ((ent.topPct + 10) / 100) * rect.height;
      if (Math.hypot(ex - pointer.x, ey - pointer.y) <= 165) {
        nearEntity = true;
      }
    });
    setEntityAlert(nearEntity);

    if (nearEntity && Date.now() - entitySoundCooldownRef.current > 4500) {
      entitySoundCooldownRef.current = Date.now();
      soundEngine.playStaticBurst(0.32, 0.14);
    }
  }, [focusMode, pointer, pan, zoom, round, onDiscoverClue]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    draggingRef.current = true;
    dragStartRef.current = { mx: e.clientX, my: e.clientY, bx: pan.x, by: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    setPointer({ x: e.clientX, y: e.clientY });
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.mx;
    const dy = e.clientY - dragStartRef.current.my;
    updatePan(dragStartRef.current.bx + dx, dragStartRef.current.by + dy);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.14 : -0.14;
    const nextZoom = Math.max(1.0, Math.min(2.3, zoom + delta));
    setZoom(nextZoom);
    updatePan(pan.x, pan.y, nextZoom);
  };

  const handleZoomBtn = (delta: number) => {
    const nextZoom = Math.max(1.0, Math.min(2.3, zoom + delta));
    setZoom(nextZoom);
    updatePan(pan.x, pan.y, nextZoom);
  };

  const handleResetCam = () => {
    setZoom(1.08);
    setPan({ x: 0, y: 0 });
    onHeadingChange(0);
  };

  const isCreepy = round.hauntLevel >= 2;

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      className={`relative w-full h-full overflow-hidden bg-slate-950 flex items-center justify-center select-none touch-none ${
        focusMode ? 'cursor-none' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Panning Panorama Layer */}
      <div
        ref={panLayerRef}
        className={`relative w-[145%] h-[118%] shrink-0 will-change-transform ${
          isCreepy && entityAlert ? 'glitch-active' : ''
        }`}
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
        }}
      >
        <img
          src={round.image}
          alt={`Street view panorama for round ${round.id}`}
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover block pointer-events-none"
        />

        {/* Creepy embedded shadow entity (Map 3 Pripyat) */}
        {(round.entities || []).map((ent) => (
          <img
            key={ent.id}
            src={ent.image}
            alt=""
            draggable={false}
            className="embedded-entity absolute pointer-events-none transition-opacity duration-300"
            style={{
              top: `${ent.topPct}%`,
              left: `${ent.leftPct}%`,
              width: `${ent.widthPct}%`,
              opacity: focusMode && entityAlert ? ent.focusOpacity : ent.baseOpacity,
            }}
          />
        ))}

        {/* Scattered Clues */}
        {(round.scatteredClues || []).map((clue) => {
          const isVisible = focusMode && activeClueIds.has(clue.id);
          return (
            <div
              key={clue.id}
              className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-200 z-20 ${
                isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
              style={{ left: `${clue.x}%`, top: `${clue.y}%` }}
            >
              <div
                className={`px-3.5 py-2 rounded-xl border backdrop-blur-md text-xs sm:text-sm font-mono-data font-bold tracking-wider whitespace-nowrap shadow-xl ${
                  clue.tone === 'haunted'
                    ? 'bg-zinc-950/35 border-white/25 text-white shadow-black/35 backdrop-blur-2xl'
                    : 'bg-white/40 border-white/90 text-sky-950 shadow-sky-900/15 backdrop-blur-2xl'
                }`}
              >
                {clue.text}
              </div>
            </div>
          );
        })}
      </div>

      {/* Focus Mode Optical Tunnel Overlay */}
      {focusMode && (
        <>
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background: isCreepy
                ? `radial-gradient(circle 162px at ${pointer.x}px ${pointer.y}px, rgba(255,255,255,0.03) 0%, rgba(16,12,16,0.48) 56%, rgba(4,4,8,0.92) 100%)`
                : `radial-gradient(circle 162px at ${pointer.x}px ${pointer.y}px, rgba(255,255,255,0.04) 0%, rgba(14,116,144,0.2) 56%, rgba(12,24,46,0.72) 100%)`,
            }}
          />
          <div
            className={`fixed z-20 pointer-events-none w-[320px] h-[320px] -ml-[160px] -mt-[160px] rounded-full border-2 flex items-center justify-center transition-colors duration-200 ${
              isCreepy
                ? 'border-zinc-400/50 shadow-[0_0_28px_rgba(0,0,0,0.65)]'
                : 'border-sky-300/80 shadow-[0_0_28px_rgba(56,189,248,0.28)]'
            }`}
            style={{ left: pointer.x, top: pointer.y }}
          >
            <div
              className={`w-2.5 h-2.5 rounded-full border ${
                isCreepy ? 'border-zinc-300/70' : 'border-sky-200'
              }`}
            />
          </div>
        </>
      )}

      {/* Subtle Creepy Atmosphere ONLY on Map 3 */}
      {isCreepy && (
        <>
          <div className="horror-scanlines absolute inset-0 z-10 opacity-40" />
          {/* Deep breathing vignette */}
          <div className="dread-vignette absolute inset-0 z-10" />
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, transparent 38%, rgba(4, 6, 10, 0.88) 100%)',
            }}
          />
          {/* Subtle green-tinted radiation haze */}
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 80%, rgba(20, 50, 10, 0.18) 0%, transparent 70%)',
            }}
          />
        </>
      )}

      {/* Creepy Whisper when staring at Map 3 doorway figure */}
      {isCreepy && entityAlert && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-zinc-950/35 border border-rose-200/30 text-rose-50 text-xs font-semibold shadow-[0_0_28px_rgba(225,29,72,0.18)] backdrop-blur-2xl backdrop-saturate-150 pointer-events-none max-w-sm text-center">
          <span className="font-mono-data tracking-wider">It hasn't moved in four minutes.</span>
          <br />
          <span className="text-rose-400/70 text-[10px]">— but it was closer before —</span>
        </div>
      )}

      {/* Bottom-Left Camera Controls (Happy bright UI for Maps 1–3) */}
      <div
        title="Drag to pan · Press F for Focus Lens"
        className="fixed bottom-4 left-4 z-30 flex w-fit items-center"
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onPointerCancel={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <div className="flex w-fit items-center gap-0.5 rounded-full border border-white/20 bg-slate-950/30 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md">
          <button
            type="button"
            onClick={() => handleZoomBtn(-0.2)}
            title="Zoom Out"
            aria-label="Zoom Out"
            disabled={zoom <= 1.0}
            className="w-9 h-9 rounded-full hover:bg-white/15 text-white/90 disabled:text-white/30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="min-w-12 px-1 text-center font-mono-data text-[10px] font-semibold tabular-nums text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoomBtn(0.2)}
            title="Zoom In"
            aria-label="Zoom In"
            disabled={zoom >= 2.3}
            className="w-9 h-9 rounded-full hover:bg-white/15 text-white/90 disabled:text-white/30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <span className="mx-0.5 h-5 w-px bg-white/15" aria-hidden="true" />
          <button
            type="button"
            onClick={handleResetCam}
            title="Reset View"
            aria-label="Reset view to center"
            className="w-9 h-9 rounded-full hover:bg-white/15 text-white/90 flex items-center justify-center transition-colors cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
