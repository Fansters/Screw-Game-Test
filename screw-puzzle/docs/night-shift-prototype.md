# Route 67: Night Shift — 0.1.59

Open **Start → Hard → Try Night Shift**, or use `?prototype=nightshift`. This is a separate solo lighting lab, with an introduction before the first click. It is not an additional numbered Hard campaign world.

## New geometry policy

Future new levels target **about 200,000 scenery triangles**, until the owner evaluates that detail level and requests another change. Existing worlds are not automatically reduced. Preserve the major silhouettes, use appropriate material maps, and spend geometry on visible forms rather than excessive bevel subdivisions or tiny round decoration. Count scenery separately from resident screws, particles and UI; small prototypes may be below the target without padding.

Night Shift's original scenery has **199,016 triangles / 377 batches**. Four 1,080-triangle street-lamp fixtures and the 12-triangle ceiling fixture bring the static visual total to **203,348 triangles**, with screws/UI counted separately. The background sky has no 3D triangles. The independent `night-*` model uses economical bevels and tiny decoration; baked transforms stay intact. Normal daytime Route 67's 216 fixings, layout 3, geometry and records remain unchanged.

## Puzzle scope and UX

There are **24 screws on 24 assemblies**, using six colours and the familiar matching boxes, free slots, lifelines and Find a Match. A fixed worklamp and background scenery stay in place. Candidate heads that would require removing fixed context are recursively excluded before the screw budget is chosen; never add invisible unlock conditions or crowd heads to meet an arbitrary count. Multiple tested colour seeds have complete no-lifeline routes.

The intro explains the fixed scenery and lack of saves/public times. The HUD calls this a Prototype, and an HTML title stays sharp/readable on both graphics presets. The timer still starts on the first accepted screw. Pause menus keep counting as usual. Reset stays in the prototype; Home/Level Select leave it; refreshing starts a fresh test. Free outlines/colour labels and Find a Match/Show me remain available. Reduced-motion preferences continue to apply to the game's existing transitions.

## Light and performance

- One near-white, stationary, shadowed spotlight represents the fixed worklamp. Intensity 16 (formerly 42) and #fffaf4 (formerly #ffe2ad) limit bleaching and colour casts without changing its position, cone or physical distance falloff.
- Directional .025, hemisphere .02 and ambient .004 fill leave unlit areas close to silhouettes. The primary worklamp is blocked by real geometry and has distance/angle falloff.
- Resident screw heads, recesses and shafts receive shadows in this prototype; previously they could remain illuminated behind an occluder. Night heads use matte roughness .85 / metalness 0 and night enamel is less glossy. Albedo colours stay unchanged, with no emissive screw boost. Daytime screw materials are unchanged. Strong light can still alter perceived brightness naturally; it is not an unlit/flat colour overlay.
- Four tall corner street lamps now provide broad, neutral inward light pools, at intensity 52 / range 10.5. Each has a tapered post, curved arm, bell shade, reflector and visible diffuser rim. The real emitter sits immediately below its lens, clear of the housing. They stay fixed, outside the screw corridors, with no click/collision owner added.
- Four small fixed sources remain: combined headlights (14), store ceiling (12), motel-sign spill (10) and a dim red beacon (1.1). Existing headlight, sign and window finishes supply emitter cues. Opaque shop walls/door/window still block actual light; removing a cover exposes the lit interior. There are no transparent-window or screw-rule changes.
- Both presets retain all nine sources' positions, intensities, cones and essential occlusion. High uses a **1024²** primary map, four **512²** street maps and four **256²** local maps. Low uses **512² / 256² / 128²** respectively. Total shadow pixels are **2,359,296 High / 589,824 Low**. Single-view spots avoid six-face point-light shadow work.
- No studio environment or global exposure change is used. Secondary pools stay local through inverse-square distance attenuation, finite range, cone edges and real shadows. The dim red beacon affects nearby fixed tower context; main puzzle illumination remains near-white.
- Cache shadows while static. Refresh after fades/removals and while loose parts settle/poof; camera orbit alone does not rebuild them. The worklamp housing cannot shadow its own emitter. All emitters remain fixed context in this prototype.
- Independent material caches, source/merged buffers and the spotlight shadow target release with the prototype. Daytime Route 67 can hold its own lease without sharing disposable night texture objects.

The sky is now part of the background screen: an illustrated crescent moon and **76 static CSS stars**, behind the transparent Canvas. It has no scene light, WebGL texture/geometry, shadow pass, camera motion or external asset request. It stays sharp on Low, retains its position through camera/quality changes, fits desktop/phone layouts and cannot intercept input. No realistic cratered moon or twinkling animation remains.

This lab keeps its lights fixed deliberately. Rules for removable lamps, an Expert campaign, flashlights and shared multiplayer lighting remain future design decisions.

## Isolation

`nightshift` is a typed internal level but is excluded from `LEVEL_IDS` and `CAMPAIGN_LEVELS`. The explicit prototype URL is accepted only by solo routing; normal `?level=nightshift` and co-op level validation reject it. There is no public board/catalog row. App entry bypasses cloud claims and guest-save prompts; the finish effect bypasses campaign completion and score queuing, including for a signed-in player. Prototype menus/finishes never mount a leaderboard. A signed-in account refresh does not discard the session merely because it has no CloudSession.

No database migration, auth change, new Vercel environment variable or Render server rollout is required. The room protocol stays 40. Deploy the frontend through the usual Git workflow.

## Focused verification

`tests/nightShift.test.ts` covers route/campaign/public-score isolation, essential shadow budgets, geometry/rendered heads, fixed-context pruning, six colour proofs and independent day/night texture cleanup. Shared graphics/material and daytime art checks cover the material-library refactor. Browser acceptance checks the actual gallery/intro, hints/Show me, real shadow differences and cached draw work, a complete 24-click route across a quality change, no save/score/campaign result, release on Home, phone touch and fresh-on-refresh behavior. Physical-device smoothness and enjoyment remain the owner's acceptance checks. Skip production build/lint and unrelated full-world solves.

Verified: all 11 focused tests and no-emit TypeScript passed. Chrome entered through the actual Hard gallery lab button without eager night-model loading, used Find a Match/Show me, and completed one real 24-click win (switching to Low after eight). Low retained its 512px shadow map and progress. A render comparison showed 89,573 changed pixels when disabling the lamp's shadows, confirming real occlusion; a cached frame used 193 draws versus 405 with a forced shadow rebuild from that viewing angle. These draw counts demonstrate cached work, not physical-device FPS. The completed lab wrote no cloud progress or casual score, did not mark campaign completion, and released its model on Home. Phone touch and intro fit passed; refreshing discarded the partial test and reopened a fresh 0/24 run. No page errors were reported.

The preceding full-route checks were performed for 0.1.56. For 0.1.57, `tests/nightColour.test.ts` checks albedo preservation, independent daytime materials, non-emissive night paint, neutral lamp and low fill budgets. Browser review covers the darker scene and High→Low→High shadow-receiving matte screws. Prototype rules/layout are unchanged, so the full 24-click route is not repeated.

For 0.1.58, `tests/nightAtmosphere.test.ts` checks deterministic bounded sky resources/disposal, local-light map budgets and emitter recipe isolation. Chrome confirms five real shadow maps across High→Low→High, the moon and stars in view, and phone framing. A cached phone frame used 383 draws versus 1,043 with an intentional refresh of all five shadows; this measures cached rendering work, not device FPS. Leaving through Home released all four sky resources and all five shadow targets. No full puzzle solve is repeated because fixing data and mechanics are unchanged.

For 0.1.59 the atmosphere checks cover screen-space star data, lamp geometry/disposal, emitter-to-lens alignment, bounded nine-light maps and recipe isolation. Chrome confirms visible sky decoration, stronger street lighting (190,096 rendered pixels brighten in the same view when enabling just the four street lights), all nine real shadow maps on Low/High and phone framing. The phone's cached frame used 393 draws versus 2,095 for an intentional refresh of all nine shadows. These counts demonstrate caching, not hardware FPS. Home removes the background and releases all nine shadow targets. The 24-screw route is not repeated because its source/rules are unchanged.
