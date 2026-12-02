# Route 67: Night Shift — 0.1.63

Open **Start → Hard → Try Night Shift**, or use `?prototype=nightshift`. This is a separate solo lighting lab, with an introduction before the first click. It is not an additional numbered Hard campaign world.

## Current sky update — 0.1.63

The shared renderer-managed sky now converts a 3072×1536 panorama once to a **768px cube**, up from 512. Stars have **twice their former angular radius**. This modest resolution increase uses about 13.5–18 MiB of colour texture storage depending on mip allocation; the source panorama is released after conversion. No per-frame sky transform, extra lighting or autonomous movement returns. Powers, four-source count, dark gradient and essential shadow budgets remain as approved. Paris After Dark is now a separate numbered Rage-bait campaign world with saves, co-op and a leaderboard; this lab remains isolated. The older release sections below describe history.

## New geometry policy

The current Paris night level targets **125,000–150,000 scenery triangles**. The two winter upgrades target around **150,000**. This supersedes the earlier 200k target for this request. Existing worlds are not automatically reduced. Preserve the major silhouettes, use appropriate material maps, and spend geometry on visible forms rather than excessive bevel subdivisions or tiny round decoration. Count scenery separately from resident screws, particles and UI; small prototypes may be below the target without padding.

Night Shift's original scenery has **199,016 triangles / 377 batches**. Four simple flood fixtures now bring the static scenery total to **199,072 triangles**, with screws/UI and the renderer's background draw counted separately. The independent `night-*` model uses economical bevels and tiny decoration; baked transforms stay intact. Normal daytime Route 67's 216 fixings, layout 3, geometry and records remain unchanged.

## Puzzle scope and UX

There are **24 screws on 24 assemblies**, using six colours and the familiar matching boxes, free slots, lifelines and Find a Match. A fixed worklamp and background scenery stay in place. Candidate heads that would require removing fixed context are recursively excluded before the screw budget is chosen; never add invisible unlock conditions or crowd heads to meet an arbitrary count. Multiple tested colour seeds have complete no-lifeline routes.

The intro explains the fixed scenery and lack of saves/public times. The HUD calls this a Prototype, and an HTML title stays sharp/readable on both graphics presets. The timer still starts on the first accepted screw. Pause menus keep counting as usual. Reset stays in the prototype; Home/Level Select leave it; refreshing starts a fresh test. Free outlines/colour labels and Find a Match/Show me remain available. Reduced-motion preferences continue to apply to the game's existing transitions.

## Light and performance — 0.1.62

Four fixed floating floodlights sit above the four sides, aimed inward. They remain available for the whole round, replacing the eleven-source rig and corner street fixtures. Each uses **46.8 power**, ten percent below the preceding street-lamp power of 52, with finite range, a soft cone and real blocking on both presets. The retired local pools no longer illuminate signs, cars, store interiors or canopy pieces independently; small emissive surfaces remain decorative cues.

High uses four **512²** maps; Low uses four **256²** maps. Total shadow pixels are **1,048,576 / 262,144**, about 58% lower than 0.1.61. Shadow views fall from eleven to four. Cache them during static play and orbit; actual removals, loose motion and preset changes refresh them. Peeking retains solid shadows without invalidating the cache. Real-device FPS still needs owner testing.

Ambient .055 / hemisphere .12 / directional .075 keep the previously improved unlit visibility. The separate background gradient is darker: #090f1b → #111b29 → #060a12. Ordinary screws stay matte and non-emissive; no global exposure or studio environment boost.

The sky is now one baked panorama, converted once to an explicitly bounded 512px-per-face cube. Three samples it using the final camera orientation. There is no camera-follow frame callback, sky mesh, sprite or separate star draw, eliminating the former before-camera update order. It remains a 360-degree background without autonomous motion or environment illumination. The intermediate panorama is disposed after conversion; the cube target releases and the prior background is restored on exit. About 900 subtle stars and the illustrated crescent are baked into it. The cube costs approximately 6–8 MiB of colour texture storage; it is a frame-work tradeoff, not a claim of lower texture memory than the former tiny moon sprite.

Original scenery remains **199,016 triangles / 377 batches / 24 screws**. Four simple 14-triangle fixtures bring static scenery to **199,072 triangles**, excluding screws, optical halo points and the renderer's background draw. Fixed-context flood fixtures have no picking or collision role. No new puzzle locks, cloud saves, public records or campaign worlds are introduced.
## Isolation

`nightshift` is a typed internal level but is excluded from `LEVEL_IDS` and `CAMPAIGN_LEVELS`. The explicit prototype URL is accepted only by solo routing; normal `?level=nightshift` and co-op level validation reject it. There is no public board/catalog row. App entry bypasses cloud claims and guest-save prompts; the finish effect bypasses campaign completion and score queuing, including for a signed-in player. Prototype menus/finishes never mount a leaderboard. A signed-in account refresh does not discard the session merely because it has no CloudSession.

No database migration, auth change, new Vercel environment variable or Render server rollout is required. The room protocol stays 40. Deploy the frontend through the usual Git workflow.

## Focused verification

`tests/nightShift.test.ts` covers route/campaign/public-score isolation, essential shadow budgets, geometry/rendered heads, fixed-context pruning, six colour proofs and independent day/night texture cleanup. Shared graphics/material and daytime art checks cover the material-library refactor. Browser acceptance checks the actual gallery/intro, hints/Show me, real shadow differences and cached draw work, a complete 24-click route across a quality change, no save/score/campaign result, release on Home, phone touch and fresh-on-refresh behavior. Physical-device smoothness and enjoyment remain the owner's acceptance checks. Skip production build/lint and unrelated full-world solves.

Verified: all 11 focused tests and no-emit TypeScript passed. Chrome entered through the actual Hard gallery lab button without eager night-model loading, used Find a Match/Show me, and completed one real 24-click win (switching to Low after eight). Low retained its 512px shadow map and progress. A render comparison showed 89,573 changed pixels when disabling the lamp's shadows, confirming real occlusion; a cached frame used 193 draws versus 405 with a forced shadow rebuild from that viewing angle. These draw counts demonstrate cached work, not physical-device FPS. The completed lab wrote no cloud progress or casual score, did not mark campaign completion, and released its model on Home. Phone touch and intro fit passed; refreshing discarded the partial test and reopened a fresh 0/24 run. No page errors were reported.

The preceding full-route checks were performed for 0.1.56. For 0.1.57, `tests/nightColour.test.ts` checks albedo preservation, independent daytime materials, non-emissive night paint, neutral lamp and low fill budgets. Browser review covers the darker scene and High→Low→High shadow-receiving matte screws. Prototype rules/layout are unchanged, so the full 24-click route is not repeated.

For 0.1.58, `tests/nightAtmosphere.test.ts` checks deterministic bounded sky resources/disposal, local-light map budgets and emitter recipe isolation. Chrome confirms five real shadow maps across High→Low→High, the moon and stars in view, and phone framing. A cached phone frame used 383 draws versus 1,043 with an intentional refresh of all five shadows; this measures cached rendering work, not device FPS. Leaving through Home released all four sky resources and all five shadow targets. No full puzzle solve is repeated because fixing data and mechanics are unchanged.

For 0.1.59 the atmosphere checks cover screen-space star data, lamp geometry/disposal, emitter-to-lens alignment, bounded nine-light maps and recipe isolation. Chrome confirms visible sky decoration, stronger street lighting (190,096 rendered pixels brighten in the same view when enabling just the four street lights), all nine real shadow maps on Low/High and phone framing. The phone's cached frame used 393 draws versus 2,095 for an intentional refresh of all nine shadows. These counts demonstrate caching, not hardware FPS. Home removes the background and releases all nine shadow targets. The 24-screw route is not repeated because its source/rules are unchanged.

For 0.1.60 the opaque street-lamp shell uses corrected outward normals, and the down-facing diffuser/rim sits beneath the cover. Ray checks from six above-lamp viewpoints hit metal before the lens; an underside view still reaches the diffuser. Graphics tests preserve casting through peeks and current quality-policy restoration. In Chrome, an actual object click faded its surface, and all nine shadow-map hashes remained identical after a forced rebuild. Construction's companion preset/touch/effect checks and no-emit TypeScript pass. Prototype source geometry and the 24-screw route remain unchanged.

For 0.1.61, scoped browser review confirms real warm sign contribution, eleven shadow targets across both presets, camera-relative sky rotation without autonomous drift or scene lighting, phone input and release on Home. Two depth-tested halo batches soften small emitters without bloom. The original 24-screw layout is unchanged; no full route is repeated. The companion Zoo art, effect lifecycle and TypeScript checks are scoped to the changes.
