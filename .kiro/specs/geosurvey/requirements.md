# GeoSurvey World Tour — Requirements

GeoSurvey is a five-round horror-travel browser game for Kiroween 2026.

## Player journey

1. Start the tour from the travel-brochure landing page. Use the HUD sound toggle to control audio.
2. Explore each scene to find evidence. Use the Focus Lens in panoramas and inspect objects in the point-and-click rounds.
3. Place and adjust a pin in the world atlas, then lock the guess. Show the distance, score, and the route between the guessed and actual locations.
4. After the fifth round, show the final dossier with all five results, the total score, a rank, and **Play Again**.

## Round catalogue

| Round | Destination | Mode | Map access |
| --- | --- | --- | --- |
| 1 | Hallstatt, Austria | Daylight panorama with three optional clues | Available immediately |
| 2 | Gion, Kyoto, Japan | Lantern-lit panorama with three optional clues | Available immediately |
| 3 | Pripyat, Ukraine | Panorama with three optional clues and two apparitions | Available immediately |
| 4 | Poveglia Island, Italy | Asylum corridor and isolation cell | Unlocks after the two evidence entries are recorded |
| 5 | Blackwood House, Salem, Massachusetts, USA | Six-room house investigation | Unlocks after the property deed is inspected |

## Scoring

- Calculate distance in kilometres with Haversine.
- Guesses under 25 km receive 5,000 points. Otherwise, round `5000 × exp(−distanceKm / 1850)` to the nearest integer and clamp the score to 0–5,000.
- For the Blackwood finale, a distance of 600 km or less selects the correct ending. Greater distances select the wrong ending. Both paths play a distinct jumpscare and continue to the round result.

## Blackwood House

- The four marked notes are Evelyn's letter and the family portrait in the foyer, the newspaper in the living room, and the calendar in the dining room. Each note implies one digit and carries a symbol that matches one of the four wheels on the living room lockbox. The notes can be found in any order.
- Record each inspected note once in the journal with its text, hint, symbol, and room. The player can consult the same notes while setting the lock.
- The lockbox has four rotating 0–9 wheels with a click sound. A wrong attempt leaves it locked and allows an immediate retry. A correct attempt opens the lid and exposes the bedroom key. The player has to take the key explicitly.
- Both routes to the master bedroom require the key. The lockbox, collected key, and journal survive room changes.
- The property deed in the bedroom records `Salem, Massachusetts, USA` as the fifth evidence entry and unlocks the atlas. The player still sets the pin manually.

## Apparitions and presentation

- In Pripyat, aim the enabled Focus Lens at the doorway or slide apparition. In Poveglia and Blackwood, aim the room flashlight at a visible apparition. Hold the beam on the same target for one continuous second.
- Moving the beam off the target or interrupting it resets the timer. Each encounter can trigger its jumpscare once per playthrough. This covers the roaming shadow, stalker, window or hallway figure, bathtub apparition, and wardrobe where present.
- Keep Pripyat's pan and zoom transform steady while the player focuses near either apparition. Use opacity for the apparition reveal.
- Blackwood's room and finale jumpscares draw all image frames from `panel_01.png` through `panel_09.png`. Keep the normal and distorted family photographs available as inspectable evidence.

## Controls and technical constraints

- The `F` shortcut toggles Focus Lens or the stronger flashlight beam. Aiming uses a mouse or touch. Room buttons and the lockbox controls support keyboard interaction.
- Use the existing reduced-motion rules for CSS effects. The global sound toggle controls Web Audio, and the background music bus uses 2× gain independently of the sound effects.
- Store gameplay images in `public/assets/images/` and build with Vite. The game runs without runtime API keys.
- `npm run lint` and `npm run build` must succeed.
