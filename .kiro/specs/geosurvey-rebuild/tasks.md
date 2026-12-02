# GeoSurvey World Tour — Tasks

## Status legend
- ✅ Done (prototype already implements this)
- 🔧 Needs work / fix
- ➕ Missing / to add

---

## Core game flow
- ✅ Title screen (brochure landing page)
- ✅ 5-round phase state machine (TITLE → PLAYING → FINALE_JUMPSCARE → ROUND_RESULT → SUMMARY)
- ✅ Panorama stage (rounds 1–3) with drag, zoom, focus-lens clue reveal
- ✅ Point-and-click stage (rounds 4–5) with rooms, hotspots, doors, artifacts
- ✅ D3 world minimap (draggable, zoomable, pin placement)
- ✅ Haversine scoring with 600 km Blackwood threshold
- ✅ Result modal per round with StaticResultAtlas flight path
- ✅ Summary modal with all-5 atlas + replay jumpscare buttons
- ✅ Mute toggle applied to all sounds
- ✅ Play-again restarts cleanly

## Round-specific scenes
- ✅ Round 1: Hallstatt panorama, 3 cheerful clues, hauntLevel 0
- ✅ Round 2: Gion Kyoto panorama, 3 cheerful clues, hauntLevel 0
- ✅ Round 3: Pripyat panorama, 3 haunted clues, shadow entity, hauntLevel 2
- ✅ Round 4: Poveglia 2-room point-and-click, 2 clues, asylum scare
- ✅ Round 5: Blackwood House 6-room, 6 clues, full horror

## Round 5 — Blackwood House detail
- ✅ 6 rooms (Exterior → Foyer → Living → Dining → Bathroom → Bedroom)
- ✅ Bedroom locked until bathroom key collected
- ✅ Cross-room puzzle chain (newspaper → calendar → key → diary)
- ✅ 6 evidence clues across rooms
- ✅ Map locked until all 6 found
- ✅ Bathtub emergence (auto-trigger + curtain hotspot)
- ✅ Peripheral ghosts, flashlight blackout, wall graffiti, stalker
- ✅ Grandfather clock Ding-Dong trigger
- ✅ Bleeding portrait on foyer revisit
- ✅ Mirror wipe → scare (two-click)
- ✅ Finale dual endings (correct/wrong) with distinct text + audio

## Horror systems
- ✅ Web Audio synthesized BGM (happy / creepy / horror)
- ✅ Heartbeat on hauntLevel 4
- ✅ 7 scream types dispatched instantly
- ✅ Psychological FX (breath, footsteps, hum, static, thunderclap, water, clock)
- ✅ Subliminal ghost flash (125 ms)
- ✅ DepthRoomRenderer parallax + lighting WebGL shader
- ✅ 3D doorway dolly transition

## Artifacts
- ✅ All 8 artifact types: envelope, family_photo, newspaper, calendar, key_note, diary_deed, asylum_plaque, quarantine_manifest
- ✅ Interactive: photo corrupts after 2.6 s, newspaper bleeds, calendar flips, diary has two pages (diary + deed)

## UI / UX
- ✅ Adaptive HUD (bright for rounds 1–3, edge-minimal for 4–5)
- ✅ Clue notebook popover
- ✅ Clue toast (panorama only)
- ✅ Seal whisper / demonic seal break flash
- ✅ Compass heading in top bar
- ✅ Keyboard shortcut F for focus/flashlight

## Missing / gaps to fix

### 🔧 Keyboard accessibility (hotspots not Tab-reachable)
Hotspots in PointAndClickStage are absolutely-positioned divs with onClick. 
Add `tabIndex={0}`, `role="button"`, `onKeyDown` (Enter/Space) handlers.

### 🔧 Reduced-motion CSS
`prefers-reduced-motion: reduce` should suppress: `jumpscare-extreme`, `jumpscare-lunge`,
`strobe-active`, `clock-pendulum`, `blood-trickle`, `animate-sunny-float`, `glitch-active`,
`room-flicker`, `thunder-shudder`, camera shake.

### 🔧 Round 5 missing Blackwood panorama image
No `round5_blackwood.jpg` in `/public/assets/extracted/`. 
Round 5 uses `house_exterior_1796203596044.jpg` from `/src/assets/images/` which is correct —
just verify the first exterior hotspot opens correctly.

### ➕ README update
Add: how to run (`npm install --legacy-peer-deps --ignore-scripts && npm run dev`),
controls guide, demo walkthrough for judges, AI Studio prototype origin,
Kiro changes summary, build/test results, known limitations.

### ➕ .gitignore check
Ensure `node_modules/`, `dist/`, `.env` are ignored but `.kiro/` is tracked.

### ➕ Steering file
Add `.kiro/steering/project.md` with tech stack, asset paths, and coding conventions.

### 🔧 DepthRoomRenderer — verify image paths load in production build
Images in `/src/assets/images/` are imported as relative paths in `gameData.ts` 
using `/src/assets/images/...` which works in dev but may 404 in `vite build`.
Vite only processes imports that go through the module graph; direct URL strings 
starting with `/src/` are NOT copied to dist. Must move images to `public/assets/images/`
or use `import` statements / `new URL(...)` with `import.meta.url`.

### ✅ Audio API key — none needed (pure Web Audio synthesis)
