# GeoSurvey World Tour — Project Steering

## Stack

- React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide, and D3 with World Atlas.
- Synthesized Web Audio. The game runs without runtime API keys.
- Use a Node.js version supported by the installed Vite package. The current Vite package specifies `^20.19.0 || >=22.12.0`.

## Active specification and source

| Responsibility | Path |
| --- | --- |
| Requirements, design, and tasks | `.kiro/specs/geosurvey/` |
| Phase, journal, map locks, and result flow | `src/App.tsx` |
| Round data, room graph, clues, lockbox symbols, and scoring | `src/data/gameData.ts` |
| Panoramas and focus, rounds 1–3 | `src/components/PanoramaStage.tsx` |
| Room exploration and flashlight, rounds 4–5 | `src/components/PointAndClickStage.tsx` and `DepthRoomRenderer.tsx` |
| Evidence and safe UI | `src/components/ArtifactInspector.tsx`, `EvidenceEntries.tsx`, and `SafeInspector.tsx` |
| Dwell timing, audio, and overlays | `src/lib/useBeamScare.ts`, `src/lib/audio.ts`, and `src/components/JumpscareOverlay.tsx` |
| World atlas and scores | `src/components/WorldAtlasMap.tsx`, `ResultModal.tsx`, and `SummaryModal.tsx` |

## Gameplay invariants

- The atlas is available in rounds 1–3. Round 4 requires its two clues. Blackwood uses its property deed as the map gate.
- Blackwood's four symbolic clues lead to the living room lockbox. Taking its key opens both routes to the master bedroom. Its deed reveals Salem and allows a manual pin.
- Use the shared one-second timer for visible beam-triggered apparitions. Preserve stable encounter IDs so aim interruptions reset the countdown and a triggered encounter stays consumed for the run.
- Keep Pripyat's pan and zoom transform independent of the focus reveal. Keep both Blackwood endings and room jumpscares on the nine numbered panels.
- Keep the dedicated background-music gain stage separate from sound effects.

## Assets and conventions

- Game image URLs start at `/assets/images/`. Shared image constants live in `src/data/gameData.ts`.
- Use `map-1-hallstatt/`, `map-2-kyoto/`, `map-3-pripyat/`, `map-4-poveglia/`, and `map-5-blackwood/` under `public/assets/images/`. Use `shared/ghosts/` for the Pripyat and asylum pool. `alternates/` retains older and duplicate artwork.
- Use Tailwind for component styles and `src/index.css` for authored keyframes. Keep scene coordinates and Web Audio state next to the components or sound engine that own them.
- Keep `.kiro/` visible to Git. Keep generated build output and local environment files out of source control.

## Running

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm run dev
npm run lint
npm run build
npm run preview
```

The dev server and production preview use port 3000.
