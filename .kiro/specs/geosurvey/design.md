# GeoSurvey World Tour — Design

## Game flow and component tree

```text
TITLE_MENU → PLAYING → ROUND_RESULT → next round
Round 5 PLAYING → FINALE_JUMPSCARE → ROUND_RESULT → SUMMARY → Play Again

App
├── TitleScreen
├── PanoramaStage (rounds 1–3)
├── PointAndClickStage (rounds 4–5)
│   ├── DepthRoomRenderer
│   ├── ArtifactInspector
│   └── SafeInspector
├── EvidenceEntries (HUD journal and lockbox notes)
├── FloatingWorldMinimap + StaticResultAtlas
├── RoomJumpscareOverlay + FinaleJumpscareOverlay
└── ResultModal + SummaryModal
```

`App.tsx` owns the phase, world-map pin, results, current round's evidence, and map gate. Rounds 1–3 can be guessed immediately. Round 4 checks its two distinct clues. Round 5 checks the property deed's ID directly. The fifth result is held until the finale completes.

## Blackwood room graph

```text
Front Yard → Foyer
Foyer ↔ Living Room
Foyer → Dining Room ↔ Bathroom
Living Room → Dining Room
Dining Room → Foyer
Foyer or Bathroom → Master Bedroom (key required)
Master Bedroom → Foyer
```

| Symbol | Evidence | Room |
| --- | --- | --- |
| Moon | Evelyn's letter | Foyer |
| Key | Family portrait | Foyer |
| Eye | 1974 newspaper | Living Room |
| Clock | Wall calendar | Dining Room |

`BLACKWOOD_SAFE_DIALS` defines the symbol order and combination. `SafeInspector` presents the wheels, feedback, and journal. `PointAndClickStage` keeps the lockbox state as `locked`, `open`, or `key-taken`. Both bedroom doors check for `key-taken`. The deed opens the map and goes into the journal. Collected evidence and lockbox state survive room changes and reset for a new tour.

## Apparition timing and atmosphere

- `useBeamScare.ts` schedules the shared 1,000 ms hold for the current target ID and cancels the pending timer when the target changes or disappears.
- `PanoramaStage` matches the Focus Lens to the nearest eligible Pripyat image using its rendered bounds. Track the two encounter IDs independently. Keep the panorama's inline pan and zoom transform stable and reveal each ghost with an opacity transition.
- `PointAndClickStage` matches the room flashlight to the active encounter's scene coordinates. Eligible targets include a roaming shadow, stalker, window apparition, bathtub apparition, hallway ghost, and the wardrobe. Use stable target IDs and the round's scare set to suppress repeats. The hallway ghost waits in the scene for the beam.
- Pause beam triggers while the journal, evidence, or lockbox is open, during a room transition or a room jumpscare, and while the room flashlight is blacked out. Interactive props such as the CRT and mirror keep their own actions.
- A timed or scripted appearance makes the encounter available. The shared beam timer controls when it turns into a jumpscare. The Pripyat and asylum images come from the shared pool. Every Blackwood jumpscare frame comes from the Blackwood panels.

## Art and audio

| Area | Implementation |
| --- | --- |
| Scene images | Round-specific directories under `public/assets/images/` with shared Pripyat and asylum ghosts in `shared/ghosts/` |
| Blackwood house | Rooms in `map-5-blackwood/rooms/`, including the living room artwork with the lockbox |
| Portrait evidence | Normal and distorted photographs in `map-5-blackwood/evidence/` |
| Blackwood scares | `map-5-blackwood/panels/panel_01.png` through `panel_09.png` |
| Background music | Happy, creepy, and horror sequencers feed a dedicated 2× gain stage |
| Atmosphere and effects | Drone, heartbeat, sound effects, and screams are handled by `SoundEngine` |

Vite serves the images from `public` and copies them to `dist` for production. The `alternates/` folders contain retained older and duplicate artwork.

## Results presentation

- Each round displays the distance, score, and both pins on the result atlas.
- Accuracy labels use thresholds of 250, 900, and 2,500 km. The Blackwood outcome uses its separate 600 km threshold.
- The final dossier totals each round. Rank thresholds are 21,000, 16,500, 11,500, and 6,500 points, in descending order. **Play Again** starts a new run.
