# Paris After Dark — 0.1.63

Rage-bait Level 1 is the first actual night campaign world. Stable identity: paris, layout 1; public board: paris:layout-1:casual-1. It is available in solo and co-op, with normal signed-in cloud checkpoints and Google-at-finish casual records. The separate Night Shift lighting prototype remains isolated.

## Scene and budget

The reference drives an Eiffel Tower with three lattice stages, two flower-lined galleries and four arched feet; a furnished two-storey café with inward shutters and an awning; a domed pâtisserie; fountain, canal and arched bridge; flower cart, benches, trees, quay rails and small planters. Windows, interiors and underside routes use actual geometry. Small decoration belongs to removable assemblies.

There are **150 screws on 150 owners** and **147,008 scenery triangles**, excluding resident screws, the 56-triangle fixed flood fixtures, particles and UI. This fits the requested 125k–150k scenery budget without adding a fixing to every detail.

## Difficulty

The final opening audit finds **10 of 150 heads (6.67%)** accessible across sampled views. Initial match-colour generation offers one or two screws. Darkness, real cover layers, inward faces, side views and underside routes create difficulty. Source head spacing is at least .37 world units globally.

The physical extraction graph is acyclic, with depths 0–11. The 5–8 layer profile is an authoring target for difficult chains, not a promise that every part has that depth. Camera occlusion also matters: a physically clear extraction does not necessarily mean a head can be seen. No arbitrary logical locks are added. solutionAfter guides puzzle generation from validated geometry/view paths and never blocks a click by itself. Sampling is a design metric rather than proof of every possible camera position.

The familiar rules remain: five waiting slots, three extra-box lifelines, unlimited Find a Match with a one-minute cooldown. Co-op keeps assigned matching boxes, partner-colour reservations, leader-controlled abilities and the shared lifeline box.

## Rendering and lifetime

Four fixed floodlights retain the approved power 46.8, range 13 and cone .95. Paris raises their placement to 7.6 and targets to 2.2 for the tall landmark; no extra lights are created. Essential shadow maps are 512 square on High and 256 on Low, cached while still. Moon/stars are background art without environment illumination. Paint and screw caps remain matte; decorative windows have restrained emission.

Stone, painted wood, metal/gold, cloth, foliage, glass and water use owned procedural maps, UVs and contact shading. Eight/three High/Low dust motes, four/two chimney steam particles and mild window breathing never move screwed solids or cast shadows. Reduced motion hides particles and steadies emission. Removed owners retire their effects; release libraries, batches, particle buffers and maps on exit. Real scene captures supply level/home previews.

## Authoring and verification

- tools/place_paris_mounts.ts authors source-surface fixing candidates using actual extraction and camera paths. Re-run only when the new source layout changes; check its output before publishing a layout.
- tools/audit_paris.ts asserts screw/triangle/opening/spacing budgets and acyclic physical blockers before writing parisAudit.ts and paris-difficulty.json. Head sampling uses the actual .18 face depth in this world.
- tests/paris.test.ts checks source attachment, clearance, one full physical/view route, three winning colour seeds, checkpoint/cooldown replay, board metadata and all owners' release/one-second poof.
- The scoped Paris room test checks selection, shared start, disconnect/rejoin, complete shared collection and restart.
- Browser checks cover four-tab phone navigation, real touch collection, fixed powers/maps, both quality presets and zero page errors. Software-rendered browser checks do not establish physical-device FPS.

## Publishing

Migration 20261202181740_add_paris_casual_board.sql is already applied to the connected Supabase project. It adds only the new active catalog row (150 screws), preserving records and permissions. Its public leaderboard endpoint returns the new empty board. Database tests accept 150-screw finishes and reject mismatched counts without submitting test records to the public board.

Publish **both the Vercel frontend and Render room server from the same revision**: room protocol is now **41**. No new environment variables. No production build or lint was run in this task.
