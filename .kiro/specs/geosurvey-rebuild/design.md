# GeoSurvey World Tour — Design

## Component tree

```
App (phase state machine)
├── TitleScreen          — brochure landing page
├── [PLAYING phase]
│   ├── PanoramaStage    — rounds 1–3; drag/zoom image, focus-lens clue reveal
│   ├── PointAndClickStage — rounds 4–5; room graph, hotspots, artifacts
│   │   ├── DepthRoomRenderer (WebGL-ish parallax + lighting)
│   │   └── ArtifactInspector (full-screen evidence card)
│   ├── FloatingWorldMinimap (D3 world atlas; locked until clues found in horror modes)
│   ├── RoomJumpscareOverlay
│   └── HUD (adaptive: bright for 1–3, edge-minimal for 4–5)
├── FinaleJumpscareOverlay  — round 5 dual-ending cinematic
├── ResultModal             — per-round result with StaticResultAtlas
└── SummaryModal            — final dossier + replay jumpscare buttons
```

## Room graph (round 5)

```
Exterior
  └─► Foyer (locked bedroom door upstairs)
        ├─► Living Room ──► Dining Room ──► Bathroom ──(key)─► Bedroom
        └──────────────────────────────────────────────────────────┘
              (all corridors are bidirectional)
```

## Puzzle prerequisite chain

```
Living Room — Read newspaper ──► clue: "calendar in dining room"
Dining Room — Examine calendar ──► clue: "key behind bathroom sink"
Bathroom    — Search medicine bottles ──► collects bedroom-key
Bedroom     — Unlocked; inspect diary/deed ──► 6th clue (location proof)
```

Additional clues (collectible in any order):
- Foyer: bloodstained letter, family portrait
- Living Room: newspaper (triggers chain)
- Dining Room: wall calendar (triggers chain)
- Bathroom: medicine bottles / key (triggers chain + grants key)
- Bedroom: diary + property deed (location clue)

## Horror escalation arc

| Round | Atmosphere |
|---|---|
| 1–2 | Bright, cheerful. No scare, no dark overlay. Happy BGM. |
| 3 | Desaturated fog filter, scanlines. Creepy BGM. One entity visible in focus lens. |
| 4 | Full dark. Horror BGM + heartbeat. Corridor stalker, mirror bride scare. |
| 5 | Maximum. Bathtub emergence, flashlight blackout, wall graffiti, peripheral ghosts, grandfather clock, two finale endings. |

## Jumpscare taxonomy

| Type | Trigger | Reset |
|---|---|---|
| Room jumpscare | Hotspot `kind: scare` or corridor transition | Overlay clears, state preserved |
| Stalker | Random timer; click-to-trigger | Auto-dismisses after 5.6 s |
| Peripheral ghost | Random timer; flashlight proximity | Vanishes with breath SFX |
| Bathtub | Auto-trigger at 4.5 s in bathroom, or h-curtain click | One-shot per round |
| Subliminal | Random timer; 125 ms flash | No player control |
| Finale | Lock guess on round 5 | Full cinematic, then result modal |

## State persistence across rooms

- `collectedKeys`: Set that persists for the round.
- `discoveredClues`: Array that persists for the round.
- `triggeredScares`: Set — scare fires once; re-visit gives "nothing there" message.
- `roomVisits`: Counter — drives bleeding portrait on foyer revisit, TV static on living room revisit.
- `mirrorWiped`: Boolean — mirror needs two interactions (wipe → scare).
- `autoBathtubTriggeredRef`: one-shot ref — bathtub emergence fires exactly once per round.

## Audio design

| Mode | Driver | When |
|---|---|---|
| Happy BGM | Web Audio tone sequencer | Rounds 1–2 |
| Creepy BGM | Sparse descending sine sequencer | Round 3 |
| Horror BGM | Dissonant overtone sequencer + drone + heartbeat | Rounds 4–5 |
| Screams | Instant `ScreamType` dispatch | Jumpscare events |
| FX | One-shot synthesis: footsteps, breath, thunder, clock, water, static | Interaction events |

All audio routes through `soundEngine.setEnabled(soundOn)`.

## Scoring display

- Per-round: score bar width = `(roundScore / 5000) × 100 %`.
- Accuracy label: ≤ 250 km "Spot On!", ≤ 900 "Very Close!", ≤ 2500 "Getting Warm", else "Far Off Course".
- Rank titles (summary): Master World Cartographer ≥ 21 000, Fearless Explorer ≥ 16 500, Nightmare Wayfarer ≥ 11 500, Lost Traveler ≥ 6 500, Claimed by the House otherwise.
