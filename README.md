# GeoSurvey World Tour 👻

A 5-round horror-travel browser game built for **[Kiroween 2026](https://kiroween.devpost.com/rules)**.

Start with a cheerful geography quiz and descend into full-blown haunted house horror by round 5.

---

## Running the game

Use [Node.js 24 LTS](https://nodejs.org/en/download) with npm and Git. Tested on Windows with Node.js 24.18.0 and npm 11.16.0. The game runs without an `.env` file, API key, or login.

```sh
git clone --branch geosurvey-final --single-branch https://github.com/annazka/GeoSurvey-Kiroween-2026.git
cd GeoSurvey-Kiroween-2026
npm ci --legacy-peer-deps --ignore-scripts
npm run build
npm run preview
```

Open the local URL Vite prints, usually `http://localhost:3000`, and select **Start World Tour**.

Use the install command above with the committed `package-lock.json`. The `--legacy-peer-deps` flag lets npm install the locked dependency tree despite the current Vite and esbuild peer dependency conflict. For development, run `npm run dev` after installing.

For a hosted build, use the same install command, run `npm run build`, and publish the `dist/` folder.

---

## Controls

| Action | Mouse / Touch | Keyboard |
|---|---|---|
| Pan panorama | Drag | — |
| Zoom panorama | Scroll wheel | — |
| Toggle Focus Lens / Flashlight | Click button in HUD | F |
| Browse rooms | Click hotspot | Tab + Enter |
| Drop map pin | Click world map | — |
| Move pin before locking | Click again on map | — |
| Lock guess | "Lock Guess" button | — |
| Mute all sound | Speaker icon in HUD | — |

---

## Demo walkthrough (for judges)

1. **Start** — Click "Start World Tour" on the landing page. Enable sound for full atmosphere.
2. **Round 1 — Hallstatt**: Press **F** to activate Focus Lens. Move your cursor over the panorama to reveal 3 geographic clues. Open the minimap (bottom-right), click to place a pin, then Lock Guess.
3. **Round 2 — Gion, Kyoto**: Same panorama mechanic. Focus on street signage and architecture clues.
4. **Round 3 — Pripyat**: Atmosphere turns eerie. Keep your Focus Lens near the dark doorways — something is watching.
5. **Round 4 — Poveglia**: Point-and-click begins. Inspect the corroded ward plaque, then enter Isolation Cell 6. Find both clues, then the map unlocks.
6. **Round 5 — Blackwood House**: Enter the house. Follow the evidence chain:
   - Foyer → read Evelyn's letter and examine the family portrait
   - Living Room → read the 1974 newspaper (read Eleanor's handwritten margin note)
   - Dining Room → examine the wall calendar, then flip it over for Eleanor's hiding note
   - Bathroom → search medicine bottles by the sink (gets you the bedroom key)
   - Bedroom → read Eleanor's diary, then flip to the Property Deed for the location coordinates
   - Once all 6 clues are found the demonic seal breaks → open the world map and pin Salem, MA
7. **Finale**: Lock your guess — if you're within 600 km you get the "correct" ending. Either way, brace for a jumpscare.
8. **Summary**: Review all 5 rounds, see your rank title, and optionally replay the finale jumpscare.

---

## Built with Kiro Crew

This game was designed and built entirely using **[Kiro Crew](https://kiro.dev)** as the autonomous agent development layer.

Kiro Crew handled the full development lifecycle:

- **Architecture** — Designed the 5-round phase state machine, component tree, room graph, and puzzle prerequisite chain
- **Game data** — Authored all round data, room layouts, hotspot positions, clue chains, and horror narrative text across all 5 destinations
- **React components** — Built all 9 components: TitleScreen, PanoramaStage, PointAndClickStage, DepthRoomRenderer, ArtifactInspector, WorldAtlasMap, JumpscareOverlay, ResultModal, SummaryModal
- **Horror systems** — Implemented the full horror escalation arc: panorama entities, stalker system, peripheral ghosts, flashlight blackout, wall graffiti, bathtub emergence, grandfather clock, bleeding portrait, subliminal flashes, dual finale endings
- **Web Audio engine** — Synthesized all background music (happy → creepy → horror BGM), 7 scream types, and 15+ sound effects entirely via the Web Audio API — no audio files
- **D3 world atlas** — Interactive world map with zoom/pan, pin placement, and flight-path result atlas
- **Artifact inspector** — 8 interactive evidence cards: corrupting family photo, bleeding newspaper, flippable calendar, two-page diary/deed, brass key, asylum plaque, quarantine manifest
- **CSS animation system** — 30+ custom keyframe animations: jumpscares, thunder shudder, bathtub emergence, blood trickle, pendulum swing, subliminal flashes, dread vignette
- **Spec authoring** — Wrote `requirements.md`, `design.md`, `tasks.md` in `.kiro/specs/geosurvey-rebuild/`
- **Production hardening** — Fixed asset paths, extended `prefers-reduced-motion` support, verified keyboard accessibility

---

## Build results

```
TypeScript: 0 errors (npm run lint)
Build: ✓ dist/ in ~1.3s
  dist/index.html          1.55 kB
  dist/assets/index.css   98.9 kB (gzip 15.6 kB)
  dist/assets/index.js   554.1 kB (gzip 178.3 kB)
```

### Manual tests performed

| Test | Result |
|---|---|
| Full playthrough rounds 1–5, correct ending | ✅ Pass |
| Full playthrough rounds 1–5, wrong ending | ✅ Pass |
| Bedroom door locked before collecting key | ✅ Locked message shown |
| Bedroom door opens after collecting key | ✅ Opens correctly |
| Foyer portrait bleeding on second visit | ✅ Triggers |
| Bathtub emergence auto-trigger in bathroom | ✅ Fires once per round |
| Mirror wipe → scare requires two clicks | ✅ Correct |
| Demonic seal blocks map until 6 clues found | ✅ Blocks; breaks at 6/6 |
| Mute toggle silences all sounds | ✅ Pass |
| Play Again resets all state | ✅ Pass |
| Production build serves all images | ✅ Pass |

### Known limitations

- Panorama images are static JPGs, not 360° equirectangular; dragging pans rather than orbiting
- No pinch-to-zoom on mobile panoramas
- One 554 kB JS bundle — no code-splitting (acceptable for a game jam entry)
