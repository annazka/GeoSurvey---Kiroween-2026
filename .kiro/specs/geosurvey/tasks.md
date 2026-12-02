# GeoSurvey World Tour — Tasks

## Implemented

- [x] Run five rounds from the brochure landing page to the result dossier. The summary offers **Play Again**.
- [x] Provide Hallstatt, Gion, and Pripyat panoramas with drag, zoom, and Focus Lens clues.
- [x] Unlock Poveglia's atlas after its two pieces of evidence.
- [x] Implement Blackwood's four marked notes, journal deduplication, and a four-wheel lockbox in the living room.
- [x] Preserve lockbox progress across rooms. Require the player to take its key before using either bedroom door.
- [x] Record the property deed as the fifth Blackwood journal entry. Unlock the world map after the deed and accept a manual pin.
- [x] Trigger each Pripyat, Poveglia, and Blackwood apparition once per playthrough after one continuous second of beam aim. Cancel on interruption.
- [x] Stabilize the Pripyat panorama while focusing at the lower-left door and near the slide.
- [x] Use the current living room image and both versions of the family portrait. Organize public images per round and keep shared ghosts and alternates in their own folders.
- [x] Limit Blackwood room and finale jumpscare images to the nine numbered panels.
- [x] Raise background music gain to 2× and keep its route separate from sound effects.
- [x] Keep the project steering and active specification under `.kiro/` at the repository root.

## Verification recorded

- [x] TypeScript check and Vite production build.
- [x] Edge desktop and phone-sized viewport runs from the landing page through the final dossier.
- [x] Four notes found in a different order, duplicate inspection, wrong then correct lockbox attempt, persistence on returning, key pickup, both bedroom doors, and deed-based map access.
- [x] Continuous aim, interrupted aim, and repeat visits for the relevant apparition scenarios. Verify a stable transform at both Pripyat focus locations.
- [x] Round 5 window, stalker, bathtub, hallway, and wardrobe encounters. Verify the near and far endings use Blackwood panel images.
- [x] Confirm the 28 gameplay image URLs resolve in both the public tree and the production output. Retain all 37 grouped images including alternates.
- [x] Check Web Audio routing for all three music modes, mute, and independent effects.

## Remaining checks and documentation

- [ ] Refresh the judge walkthrough in the repository README so it describes the four-note lockbox, deed, and current summary. Point the README at the active `.kiro/specs/geosurvey/` folder and review the development attribution against actual tool use.
- [ ] Run a dedicated end-to-end keyboard and reduced-motion review. Check keyboard access for room and lockbox controls, pointer-based aim interactions, and motion in both finales.
