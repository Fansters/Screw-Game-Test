# Route 67: Night Shift — 0.1.56

Open **Start → Hard → Try Night Shift**, or use `?prototype=nightshift`. This is a separate solo lighting lab, with an introduction before the first click. It is not an additional numbered Hard campaign world.

## New geometry policy

Future new levels target **about 200,000 scenery triangles**, until the owner evaluates that detail level and requests another change. Existing worlds are not automatically reduced. Preserve the major silhouettes, use appropriate material maps, and spend geometry on visible forms rather than excessive bevel subdivisions or tiny round decoration. Count scenery separately from resident screws, particles and UI; small prototypes may be below the target without padding.

Night Shift demonstrates the target with **199,016 scenery triangles / 377 batches**. It derives its own `night-*` geometry from the Route 67 factory and uses economical one-segment unit-box bevels and lower-detail tiny decorations. Baked transforms are retained. The normal daytime world's 216 fixings, layout 3, model geometry and saved records remain unchanged.

## Puzzle scope and UX

There are **24 screws on 24 assemblies**, using six colours and the familiar matching boxes, free slots, lifelines and Find a Match. A fixed worklamp and background scenery stay in place. Candidate heads that would require removing fixed context are recursively excluded before the screw budget is chosen; never add invisible unlock conditions or crowd heads to meet an arbitrary count. Multiple tested colour seeds have complete no-lifeline routes.

The intro explains the fixed scenery and lack of saves/public times. The HUD calls this a Prototype, and an HTML title stays sharp/readable on both graphics presets. The timer still starts on the first accepted screw. Pause menus keep counting as usual. Reset stays in the prototype; Home/Level Select leave it; refreshing starts a fresh test. Free outlines/colour labels and Find a Match/Show me remain available. Reduced-motion preferences continue to apply to the game's existing transitions.

## Light and performance

- One warm, stationary, shadowed spotlight represents the fixed worklamp.
- A restrained cool directional/hemisphere/ambient combination approximates moonlight and diffuse night fill. The primary worklamp is blocked by real geometry and has distance/angle falloff.
- Both quality settings retain that same lamp, position, intensity, cone and essential shadow occlusion. High uses a **1024²** shadow map; Low uses **512²**. Low also uses the existing lower 3D resolution/material relief policy.
- No studio environment or global exposure change is used. Signs/windows can have emissive material cues, without extra shadow lights.
- Cache the lamp shadow while static. Refresh after fades/removals and while loose parts settle/poof; camera orbit alone does not rebuild it. The lamp housing cannot shadow its own emitter.
- Independent material caches, source/merged buffers and the spotlight shadow target release with the prototype. Daytime Route 67 can hold its own lease without sharing disposable night texture objects.

This first lab keeps its lamp fixed deliberately. Rules for removable lamps, an Expert campaign, flashlights and shared multiplayer lighting are future design decisions, not silently introduced mechanics.

## Isolation

`nightshift` is a typed internal level but is excluded from `LEVEL_IDS` and `CAMPAIGN_LEVELS`. The explicit prototype URL is accepted only by solo routing; normal `?level=nightshift` and co-op level validation reject it. There is no public board/catalog row. App entry bypasses cloud claims and guest-save prompts; the finish effect bypasses campaign completion and score queuing, including for a signed-in player. Prototype menus/finishes never mount a leaderboard. A signed-in account refresh does not discard the session merely because it has no CloudSession.

No database migration, auth change, new Vercel environment variable or Render server rollout is required. The room protocol stays 40. Deploy the frontend through the usual Git workflow.

## Focused verification

`tests/nightShift.test.ts` covers route/campaign/public-score isolation, essential shadow budgets, geometry/rendered heads, fixed-context pruning, six colour proofs and independent day/night texture cleanup. Shared graphics/material and daytime art checks cover the material-library refactor. Browser acceptance checks the actual gallery/intro, hints/Show me, real shadow differences and cached draw work, a complete 24-click route across a quality change, no save/score/campaign result, release on Home, phone touch and fresh-on-refresh behavior. Physical-device smoothness and enjoyment remain the owner's acceptance checks. Skip production build/lint and unrelated full-world solves.

Verified: all 11 focused tests and no-emit TypeScript passed. Chrome entered through the actual Hard gallery lab button without eager night-model loading, used Find a Match/Show me, and completed one real 24-click win (switching to Low after eight). Low retained its 512px shadow map and progress. A render comparison showed 89,573 changed pixels when disabling the lamp's shadows, confirming real occlusion; a cached frame used 193 draws versus 405 with a forced shadow rebuild from that viewing angle. These draw counts demonstrate cached work, not physical-device FPS. The completed lab wrote no cloud progress or casual score, did not mark campaign completion, and released its model on Home. Phone touch and intro fit passed; refreshing discarded the partial test and reopened a fresh 0/24 run. No page errors were reported.
