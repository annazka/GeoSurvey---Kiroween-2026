import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldAtlasData from 'world-atlas/countries-110m.json';
import {
  Compass,
  Flame,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { formatCoords } from '../data/gameData';
import { soundEngine } from '../lib/audio';

interface CountryProperties {
  name?: string;
}

type WorldGeoCollection = FeatureCollection<Geometry, CountryProperties>;

function loadWorldGeo(): WorldGeoCollection {
  const topology = worldAtlasData as unknown as Topology<{
    countries: GeometryCollection<CountryProperties>;
  }>;
  return feature(topology, topology.objects.countries) as WorldGeoCollection;
}

export interface GuessPin {
  lat: number;
  lng: number;
}

interface FloatingMinimapProps {
  guess: GuessPin | null;
  onPlacePin: (pin: GuessPin) => void;
  onLockGuess: () => void;
  disabled?: boolean;
  roundNumber: number;
  horrorMode?: boolean;
  cluesFound: number;
  totalClues: number;
  onLockedAttempt?: (message: string) => void;
}

export function FloatingWorldMinimap({
  guess,
  onPlacePin,
  onLockGuess,
  disabled = false,
  roundNumber,
  horrorMode = false,
  cluesFound,
  totalClues,
  onLockedAttempt,
}: FloatingMinimapProps) {
  const [expanded, setExpanded] = useState(false);
  // Maps 1-3 are freely openable; ONLY Maps 4 & 5 (horrorMode) are sealed by demonic power until all clues are uncovered!
  const isMapLocked = horrorMode && cluesFound < totalClues;
  const [collapsed, setCollapsed] = useState(horrorMode);
  const [hoverCountry, setHoverCountry] = useState<string | null>(null);
  const [sealShaking, setSealShaking] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const projectionRef = useRef<d3.GeoProjection | null>(null);
  const pinGroupRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);
  const onPlacePinRef = useRef(onPlacePin);
  const disabledRef = useRef(disabled);

  onPlacePinRef.current = onPlacePin;
  disabledRef.current = disabled;

  // In Horror Maps (4 & 5), keep collapsed so floating UI never blocks the scene; in Maps 1-3 keep compact & collapsible
  useEffect(() => {
    setCollapsed(horrorMode);
    setExpanded(false);
  }, [horrorMode, roundNumber]);

  const worldGeo = useMemo(() => loadWorldGeo(), []);

  useEffect(() => {
    if (collapsed || isMapLocked) return;
    const svgEl = svgRef.current;
    const containerEl = containerRef.current;
    if (!svgEl || !containerEl) return;

    const w = Math.max(containerEl.clientWidth, 300);
    const h = Math.max(containerEl.clientHeight, 180);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${w} ${h}`);

    const projection = d3.geoNaturalEarth1().fitExtent(
      [
        [8, 8],
        [w - 8, h - 8],
      ],
      { type: 'Sphere' }
    );
    projectionRef.current = projection;
    const path = d3.geoPath(projection);

    const rootG = svg.append('g');

    rootG
      .append('path')
      .datum({ type: 'Sphere' as const })
      .attr('d', path)
      .attr('fill', horrorMode ? '#090b10' : '#bae6fd');

    rootG
      .append('path')
      .datum(d3.geoGraticule10())
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', horrorMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)')
      .attr('stroke-width', 0.6);

    const landFill = horrorMode ? '#1b2029' : '#86efac';
    const landHover = horrorMode ? '#331c24' : '#34d399';
    const landStroke = horrorMode ? '#2f3745' : '#ffffff';

    rootG
      .selectAll('path.country-shape')
      .data(worldGeo.features)
      .join('path')
      .attr('class', 'country-shape')
      .attr('d', path)
      .attr('fill', landFill)
      .attr('stroke', landStroke)
      .attr('stroke-width', 0.65)
      .style('transition', 'fill 140ms ease')
      .on('mouseenter', function (_event, d) {
        d3.select(this).attr('fill', landHover);
        setHoverCountry(d.properties?.name || 'Uncharted Territory');
      })
      .on('mouseleave', function () {
        d3.select(this).attr('fill', landFill);
        setHoverCountry(null);
      });

    const pinG = rootG.append('g').attr('class', 'pin-layer');
    pinGroupRef.current = pinG;

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 10])
      .on('zoom', (event) => {
        rootG.attr('transform', event.transform.toString());
        const k = event.transform.k;
        pinG.selectAll<SVGGElement, unknown>('.pin-marker').attr('transform', function () {
          const cx = Number(d3.select(this).attr('data-x'));
          const cy = Number(d3.select(this).attr('data-y'));
          return `translate(${cx},${cy}) scale(${1 / Math.sqrt(k)})`;
        });
      });

    zoomBehaviorRef.current = zoom;
    svg.call(zoom);

    svg.on('click', function (event: MouseEvent) {
      if (disabledRef.current) return;
      const node = rootG.node();
      if (!node || !projectionRef.current) return;
      const [mx, my] = d3.pointer(event, node);
      const coords = projectionRef.current.invert?.([mx, my]);
      if (!coords || Number.isNaN(coords[0]) || Number.isNaN(coords[1])) return;
      const [lng, lat] = coords;
      if (lat < -85 || lat > 85 || lng < -180 || lng > 180) return;
      onPlacePinRef.current({ lat, lng });
    });

    return () => {
      svg.on('.zoom', null);
      svg.on('click', null);
    };
  }, [worldGeo, expanded, collapsed, horrorMode, isMapLocked]);

  useEffect(() => {
    if (collapsed || isMapLocked) return;
    const pinG = pinGroupRef.current;
    const projection = projectionRef.current;
    const svgEl = svgRef.current;
    if (!pinG || !projection || !svgEl) return;

    pinG.selectAll('*').remove();
    if (!guess) return;

    const pt = projection([guess.lng, guess.lat]);
    if (!pt) return;
    const [x, y] = pt;
    const transform = d3.zoomTransform(svgEl);
    const scaleInv = 1 / Math.sqrt(transform.k || 1);

    const pinColor = horrorMode ? '#e11d48' : '#f97316';
    const pinStroke = horrorMode ? '#fecdd3' : '#ffffff';

    const g = pinG
      .append('g')
      .attr('class', 'pin-marker')
      .attr('data-x', x)
      .attr('data-y', y)
      .attr('transform', `translate(${x},${y}) scale(${scaleInv})`);

    g.append('circle')
      .attr('r', 10)
      .attr('fill', 'none')
      .attr('stroke', pinColor)
      .attr('stroke-width', 2)
      .attr('class', 'pin-pulse');

    g.append('circle')
      .attr('r', 5.5)
      .attr('fill', pinColor)
      .attr('stroke', pinStroke)
      .attr('stroke-width', 1.8);
  }, [guess, expanded, collapsed, horrorMode, isMapLocked]);

  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(180).call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleLockedClick = () => {
    soundEngine.init();
    setSealShaking(true);
    setTimeout(() => setSealShaking(false), 450);

    const remaining = totalClues - cluesFound;
    soundEngine.playDemonicSealBlock();
    onLockedAttempt?.(
      `A demonic force holds the map shut — uncover ${remaining} more ${
        remaining === 1 ? 'truth' : 'truths'
      } inside to shatter the seal.`
    );
  };

  // ==================== LOCKED BY DEMONIC POWER (MAPS 4 & 5 ONLY) ====================
  if (isMapLocked) {
    return (
      <div className="fixed bottom-3 right-3 z-30">
        <button
          type="button"
          onClick={handleLockedClick}
          className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap rounded-lg bg-black/78 hover:bg-rose-950/75 backdrop-blur-sm border border-rose-900/60 text-rose-200/90 shadow-[0_8px_28px_rgba(0,0,0,0.9)] ${
            sealShaking ? 'seal-shake' : ''
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span className="font-mono-data">
            Map Sealed · {cluesFound}/{totalClues}
          </span>
        </button>
      </div>
    );
  }

  // ==================== COMPACT NON-OBSTRUCTIVE CORNER LAUNCHER WHEN COLLAPSED ====================
  if (collapsed) {
    return (
      <div className="fixed bottom-3 right-3 z-30">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
            horrorMode
              ? 'rounded-lg bg-rose-950/90 hover:bg-rose-900 backdrop-blur-md border border-rose-500/60 text-rose-50 shadow-[0_0_24px_rgba(225,29,72,0.4)]'
              : 'rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_10px_28px_rgba(16,185,129,0.38)]'
          }`}
        >
          <MapIcon className="w-4 h-4 shrink-0" />
          <span>
            {guess
              ? 'Open Map · Pin Set'
              : horrorMode
                ? 'Seal Broken · Open Map'
                : 'Map Unlocked · Pin Guess'}
          </span>
        </button>
      </div>
    );
  }

  // ==================== EXPANDABLE INTERACTIVE WORLD ATLAS ====================
  return (
    <aside
      aria-label="World Guess Map"
      className={`fixed bottom-3 right-3 z-40 flex flex-col overflow-hidden backdrop-blur-md transition-all duration-200 ${
        horrorMode
          ? 'rounded-xl bg-zinc-950/94 border border-rose-900/50 shadow-[0_18px_60px_rgba(0,0,0,0.95)]'
          : 'rounded-2xl bg-white/96 border border-sky-200 shadow-[0_14px_38px_rgba(14,116,144,0.25)]'
      } ${
        expanded
          ? 'w-[min(560px,calc(100vw-24px))] h-[min(400px,calc(100vh-110px))]'
          : 'w-[min(320px,calc(100vw-24px))] h-[230px]'
      }`}
    >
      {/* Map Header */}
      <div
        className={`px-3 py-2 border-b flex items-center justify-between gap-2 ${
          horrorMode
            ? 'bg-black/85 border-white/10'
            : 'bg-gradient-to-r from-sky-50 to-emerald-50 border-sky-100'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <MapPin
            className={`w-3.5 h-3.5 shrink-0 ${horrorMode ? 'text-rose-500' : 'text-orange-500'}`}
          />
          <span
            className={`text-xs font-semibold truncate ${
              horrorMode ? 'text-zinc-200' : 'text-slate-700'
            }`}
          >
            {hoverCountry || (guess ? 'Pin placed — click to move' : 'Click map to drop pin')}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => handleZoom(1.5)}
            title="Zoom In Map"
            aria-label="Zoom In Map"
            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              horrorMode
                ? 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-zinc-300'
                : 'bg-white hover:bg-sky-100 border-sky-200 text-slate-700'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.66)}
            title="Zoom Out Map"
            aria-label="Zoom Out Map"
            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              horrorMode
                ? 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-zinc-300'
                : 'bg-white hover:bg-sky-100 border-sky-200 text-slate-700'
            }`}
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            title={expanded ? 'Shrink Map' : 'Expand Map'}
            aria-label={expanded ? 'Shrink Map' : 'Expand Map'}
            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              horrorMode
                ? 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-zinc-300'
                : 'bg-white hover:bg-emerald-100 border-sky-200 text-emerald-700'
            }`}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Hide Map"
            aria-label="Hide Map"
            className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
              horrorMode
                ? 'bg-zinc-900 hover:bg-zinc-800 border-white/10 text-zinc-400 hover:text-zinc-100'
                : 'bg-white hover:bg-slate-100 border-sky-200 text-slate-600'
            }`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive D3 Map Canvas */}
      <div
        ref={containerRef}
        className={`relative flex-1 w-full overflow-hidden ${
          horrorMode ? 'bg-[#090b10]' : 'bg-sky-200'
        }`}
      >
        <svg ref={svgRef} className="w-full h-full block cursor-crosshair select-none" />
      </div>

      {/* Guess Footer */}
      <div
        className={`px-3 py-2 border-t flex items-center justify-between gap-2.5 ${
          horrorMode ? 'bg-black/90 border-white/10' : 'bg-white border-sky-100'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Compass
            className={`w-3.5 h-3.5 shrink-0 ${horrorMode ? 'text-zinc-500' : 'text-sky-500'}`}
          />
          <span
            className={`font-mono-data text-[11px] font-semibold truncate ${
              horrorMode ? 'text-zinc-400' : 'text-slate-600'
            }`}
          >
            {guess ? formatCoords(guess.lat, guess.lng) : 'No pin placed'}
          </span>
        </div>

        <button
          type="button"
          disabled={!guess || disabled}
          onClick={onLockGuess}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
            guess && !disabled
              ? horrorMode
                ? 'bg-rose-900 hover:bg-rose-800 border border-rose-700/80 text-rose-50 active:scale-95 cursor-pointer'
                : 'bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white shadow-sm cursor-pointer'
              : horrorMode
                ? 'bg-zinc-900 text-zinc-600 border border-white/5 cursor-not-allowed'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          {roundNumber === 5 ? 'Mark the House' : 'Lock Guess'}
        </button>
      </div>
    </aside>
  );
}

export interface ResultMapEntry {
  guessLat: number;
  guessLng: number;
  actualLat: number;
  actualLng: number;
}

export function StaticResultAtlas({
  entries,
  horrorMode = false,
}: {
  entries: ResultMapEntry[];
  horrorMode?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const worldGeo = useMemo(() => loadWorldGeo(), []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const w = 680;
    const h = 280;
    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${w} ${h}`);

    const projection = d3.geoNaturalEarth1().fitExtent(
      [
        [16, 14],
        [w - 16, h - 14],
      ],
      { type: 'Sphere' }
    );
    const path = d3.geoPath(projection);
    const root = svg.append('g');

    root
      .append('path')
      .datum({ type: 'Sphere' as const })
      .attr('d', path)
      .attr('fill', horrorMode ? '#090b10' : '#bae6fd');

    root
      .append('path')
      .datum(d3.geoGraticule10())
      .attr('d', path)
      .attr('fill', 'none')
      .attr('stroke', horrorMode ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)')
      .attr('stroke-width', 0.6);

    root
      .selectAll('path.country-shape')
      .data(worldGeo.features)
      .join('path')
      .attr('d', path)
      .attr('fill', horrorMode ? '#1b2029' : '#86efac')
      .attr('stroke', horrorMode ? '#2f3745' : '#ffffff')
      .attr('stroke-width', 0.7);

    entries.forEach((entry) => {
      const lineGeo = {
        type: 'LineString' as const,
        coordinates: [
          [entry.guessLng, entry.guessLat],
          [entry.actualLng, entry.actualLat],
        ],
      };

      root
        .append('path')
        .datum(lineGeo)
        .attr('fill', 'none')
        .attr('stroke', horrorMode ? '#e11d48' : '#f97316')
        .attr('stroke-width', 2.2)
        .attr('stroke-dasharray', '6,4')
        .attr('d', path);

      const gPt = projection([entry.guessLng, entry.guessLat]);
      const aPt = projection([entry.actualLng, entry.actualLat]);

      if (gPt) {
        root
          .append('circle')
          .attr('cx', gPt[0])
          .attr('cy', gPt[1])
          .attr('r', 5.5)
          .attr('fill', horrorMode ? '#a1a1aa' : '#f97316')
          .attr('stroke', horrorMode ? '#090b10' : '#ffffff')
          .attr('stroke-width', 2);
      }

      if (aPt) {
        root
          .append('circle')
          .attr('cx', aPt[0])
          .attr('cy', aPt[1])
          .attr('r', 11)
          .attr('fill', 'none')
          .attr('stroke', horrorMode ? '#e11d48' : '#059669')
          .attr('stroke-width', 2)
          .attr('class', 'pin-pulse');

        root
          .append('circle')
          .attr('cx', aPt[0])
          .attr('cy', aPt[1])
          .attr('r', 6)
          .attr('fill', horrorMode ? '#e11d48' : '#059669')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 2);
      }
    });
  }, [entries, worldGeo, horrorMode]);

  return (
    <div
      className={`relative w-full h-56 sm:h-64 overflow-hidden ${
        horrorMode ? 'bg-[#090b10]' : 'bg-sky-200'
      }`}
    >
      <svg ref={svgRef} className="w-full h-full block" />
      <div
        className={`absolute bottom-3 left-3 flex items-center gap-4 px-3.5 py-1.5 rounded-xl border text-xs font-medium shadow-sm ${
          horrorMode
            ? 'bg-black/85 border-white/10 text-zinc-300'
            : 'bg-white/95 border-sky-200 text-slate-700'
        }`}
      >
        <span className="flex items-center gap-1.5">
          <span
            className={`w-2.5 h-2.5 rounded-full inline-block ${
              horrorMode ? 'bg-zinc-400' : 'bg-orange-500'
            }`}
          />
          Your Pin
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={`w-2.5 h-2.5 rounded-full inline-block ${
              horrorMode ? 'bg-rose-600' : 'bg-emerald-600'
            }`}
          />
          True Location
        </span>
      </div>
    </div>
  );
}
