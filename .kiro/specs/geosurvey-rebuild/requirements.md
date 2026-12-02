# GeoSurvey World Tour — Requirements

Built for **Kiroween 2026** (devpost.com/kiroween-2026).

## Player journey

The game is a 5-round horror-travel experience:

1. The player opens a **landing page** styled as a cheerful travel brochure.
2. Each round shows a **location scene**; the player uncovers geographic clues, then drops a pin on a draggable/zoomable world map.
3. After locking a guess the player sees **distance, score, and a result map** with a flight-path line.
4. After all 5 rounds a **summary dossier** shows total score and a rank title.

## Round catalogue

| # | Location | Mode | Horror level |
|---|---|---|---|
| 1 | Hallstatt, Austria | Panorama | 0 — no scares |
| 2 | Gion, Kyoto, Japan | Panorama | 0 — no scares |
| 3 | Pripyat, Ukraine | Panorama | 2 — creepy atmosphere, one shadow entity |
| 4 | Poveglia Island, Italy | Point-and-click (simple) | 3 — asylum horror |
| 5 | Blackwood House, Salem | Point-and-click (house) | 4 — full horror house |

## Scoring

- Haversine distance, same formula in `haversineKm()`.
- Score = `5000 × exp(−distance / 1850)`, floored at 0, capped at 5 000.
- Round 5 finale: ≤ 600 km → "correct" ending, > 600 km → "wrong" ending.

## Blackwood House requirements (round 5)

- Rooms: Exterior → Foyer → Living Room → Dining Room → Bathroom → Master Bedroom.
- Six evidence clues across all rooms; map unlocks only after all six are found.
- One cross-room puzzle chain: Living Room newspaper → Dining Room calendar → Bathroom key → Master Bedroom diary.
- Bedroom locked until bathroom key is collected.
- Horror responds to exploration: stalker appearances, peripheral ghosts, flashlight blackout, wall graffiti, bathtub emergence (Clara), jumpscare on bathtub click.
- Two finale endings with distinct jumpscare sequences and audio.

## Accessibility & settings

- Global mute applies to every sound.
- `prefers-reduced-motion` suppresses CSS animations.
- All interactive hotspots reachable by keyboard (Tab + Enter) and touch.
- Hotspot positions stay correct when window is resized.

## Technical constraints

- React 19 + TypeScript + Vite (already in repo).
- No runtime API keys required; all assets are local.
- Production build: `npm run build` succeeds, TypeScript passes `npm run lint`.
- Assets served from `/assets/` and `/src/assets/images/` paths as already wired.
