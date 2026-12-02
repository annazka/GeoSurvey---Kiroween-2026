# GeoSurvey World Tour — Project Steering

## Stack
- React 19 + TypeScript + Vite 8 + Tailwind CSS v4
- D3 v7 (world atlas map), Motion (Framer Motion v12), Lucide icons
- Pure Web Audio API (no external audio files)
- No runtime API keys required

## Project structure
```
src/
  App.tsx               — phase state machine (TITLE → PLAYING → FINALE → RESULT → SUMMARY)
  main.tsx              — React root mount
  index.css             — Tailwind + all custom CSS animations
  components/
    TitleScreen.tsx       — brochure landing page
    PanoramaStage.tsx     — rounds 1–3 drag/zoom panorama
    PointAndClickStage.tsx — rounds 4–5 room graph
    DepthRoomRenderer.tsx  — WebGL parallax + lighting shader
    ArtifactInspector.tsx  — full-screen evidence cards
    WorldAtlasMap.tsx      — D3 minimap + StaticResultAtlas
    JumpscareOverlay.tsx   — room scare + finale cinematic
    ResultModal.tsx        — per-round result
    SummaryModal.tsx       — final dossier
  data/
    gameData.ts           — all game data (rounds, rooms, hotspots, scoring)
  lib/
    audio.ts              — SoundEngine (Web Audio synthesis)
public/
  assets/
    extracted/            — round panorama images (round1-4 JPGs + 2 entity JPGs)
    images/               — ghost + house room images (15 JPGs)
.kiro/
  specs/geosurvey-rebuild/  — requirements, design, tasks docs
  steering/project.md       — this file
```

## Asset paths
All game images use root-relative URLs starting with `/assets/`:
- Panoramas: `/assets/extracted/round1_hallstatt.jpg` … `round4_poveglia.jpg`
- Extracted entities: `/assets/extracted/entity_1.jpg`, `entity_2.jpg`
- Ghost/room images: `/assets/images/<filename>.jpg`

The vite config also copies `src/assets/` to `dist/src/assets/` as a fallback.

## Coding conventions
- Tailwind utility classes for all styling; custom CSS only in `index.css`.
- Component props typed with inline interfaces.
- `useCallback` for all handlers passed as props.
- `useRef` for mutable timers, counters, and Web Audio nodes (never useState for these).
- CSS animation class names match the keyframe name in kebab-case.
- Horror / normal UI split is `horrorUI = isPointClick` (rounds 4–5).

## Running
```bash
npm install --legacy-peer-deps --ignore-scripts
npm run dev        # dev server on :3000
npm run build      # production build to dist/
npm run lint       # TypeScript type check (zero errors expected)
npm run preview    # serve dist/ on :3000
```
