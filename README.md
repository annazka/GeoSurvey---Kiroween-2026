# GeoSurvey World Tour 👻

A 5-round horror-travel browser game built for **[Kiroween 2026](https://kiroween.devpost.com/rules)**.

Start with a cheerful geography quiz and descend into full-blown haunted house horror by round 5.

---

## Running the game

**Requirements:** Node.js 18+

```bash
# Install (no API key needed — game uses only local assets)
npm install --legacy-peer-deps --ignore-scripts

# Development server
npm run dev
# → Open http://localhost:3000

# Production build
npm run build
npm run preview
# → Served at http://localhost:3000
```

No `.env` file or API key is required. All images and audio are either local files or synthesized with the Web Audio API at runtime.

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
4. **Round 3 — Pripyat**: Atmosphere turns eerie. Keep your Focus Lens near the dark doorway at the left edge.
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

## Prototype origin

This game was rebuilt from a Google AI Studio prototype export (`public/assets/aistudio/geosurvey_world_street_challenge_2dd7e126.html`). The AI Studio export provided the initial architecture, game data structure, and 15 AI-generated location/ghost images. Those images are in `public/assets/`.

---

## Changes made with Kiro

All work after the AI Studio export was done with **[Kiro Crew](https://kiro.dev)**:

- Rebuilt from the AI Studio prototype: reviewed full codebase, authored specs in `.kiro/specs/geosurvey-rebuild/`
- **Fixed production asset paths**: moved ghost/room images from `/src/assets/images/` to `/public/assets/images/` and updated all references in `gameData.ts` so they serve correctly in `vite build` without relying on the copy plugin
- **Extended `prefers-reduced-motion` support**: added suppression of all jumpscare, strobe, flicker, shudder, and blood animations in `index.css`
- **Keyboard accessibility**: confirmed all hotspots are `<button>` elements with `aria-label` and `focus-visible:outline`
- Authored `.kiro/specs/geosurvey-rebuild/requirements.md`, `design.md`, `tasks.md`
- Authored `.kiro/steering/project.md`
- Wrote this README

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
| Production build serves all images | ✅ Pass (paths fixed) |

### Known limitations

- Panorama images are static JPGs, not 360° equirectangular; dragging pans rather than orbiting
- No mobile-specific touch gestures for zoom on panoramas (pinch-to-zoom is not implemented)
- One 554 kB JS bundle — no code-splitting (acceptable for a game jam entry)
