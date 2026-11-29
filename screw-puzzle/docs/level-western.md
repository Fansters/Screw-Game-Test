# Wild West Junction — 0.1.52

Stable level ID `western`, layout 1, Hard Level 6. Available immediately in solo and co-op. Existing worlds, saves, layouts, difficulty numbers and public records retain their identities.

## Scene

The warm red/cream/blue/gold reference drives a furnished two-storey saloon with a false-front sign, creased cowboy hat, balcony/bunting, bar/bottles, piano, table and bedroom. The sheriff's office has a desk, safe, barred cell and cot. A four-legged braced water tower, quarter-shell stave tank, removable water and conical cap form the skyline alongside layered sandstone mesas. A separate mine arch, timber frame, shutter, gold seam and loaded ore cart provide another dismantling route.

Foreground objects include a curved railway, covered wagon with a two-sided cloth hood and spoked wheels, baggage, saddled horse, trough, corral/hitch, money sack, barrels, skull, signs and flowering cacti. Small rocks, plants, rope, cloth seams, planks and metal fastenings are owned details, not extra puzzle charges. Warm windows/lamps use emissive materials; water stays opaque.

## Difficulty and geometry

- 216 screw fixings, 158 removable owners, 3,380 primitive/detail pieces.
- 330,142 scenery triangles in both source and rendered batches; shared screw/title geometry adds to a full frame.
- 86 extraction-clear opening screws, of which 38 (17.59%) are visible across sampled opening orbit views. A clear extraction is not necessarily a visible head from a current camera angle.
- Physical owner extraction chains range from depth 0 to 7. Many reveal routes pass through 4–6 layers; the typical Hard target is not a blanket depth for every owner.
- `westernPlan.ts` contains assembly/contact intent, `westernModel.ts` builds the real solids and projects the fixings. `node tools/audit_western.ts` regenerates actual blockers, opening IDs and `western-difficulty.json` after edits, rejecting cycles and an out-of-budget model before writing the cache.
- Generation-only `solutionAfter` hints open rooms for the tested camera route. Runtime removal always uses actual extraction/picking, including live falling parts. Every generated colour assignment includes a replayed no-lifeline winning route; arbitrary choices can still lose. Tray-pressure targets describe designed routes, not a guaranteed human outcome.

## Materials, loading and cleanup

`westernArt.ts` adds object-scaled UVs and level-owned procedural timber, sandstone, woven canvas, painted wood, iron, brass, fur and water recipes. Contact darkening only uses pieces from the same removable owner. The source buffers and mounting data are untouched by batching.

`SceneryLighting` is shared with Sakura, with a local PMREM studio environment and one warm filtered sun shadow. Maps are 2048² on desktop and 1024² on narrow/coarse-pointer devices. Shadows cache while static and refresh during removals, peeking and fall/poof motion. Orbit alone does not trigger a shadow redraw. The under-island catcher cannot intercept picking or collide. Scene/renderer settings restore on exit, and geometry/texture resources release through the existing level leases.

Browsing cards only loads preview metadata and the real scene JPG. Scenery still loads on selection. Low/High settings are not included: a future device-local setting should reduce shadows/material effects/resolution while preserving all silhouettes, screws, colliders and puzzle rules.

## Online rollout

Applied `20261129185714_add_western_casual_board.sql` registers `western:layout-1:casual-1`, exact count 216, using the existing Google-only casual board and account cloud-save permissions. No new tables, grants, auth flows or environment variables were needed; no fabricated live scores were submitted.

Deploy the Vercel frontend and Render room server from the same revision. Room protocol is 40, so mismatched clients are rejected with the existing update guidance. Keep `VITE_ROOM_SERVER`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as already configured.

## Scoped verification

Checks cover measured geometry/exposure, eight fresh colour solutions, an entire actual-geometry viewing route, attachment and head spacing, all 158 Rapier owners and one-second poof, checkpoint restore, finite UVs/normals and exposed render heads, source/texture release, cloud/board exact counts and permissions, a complete owned-box co-op solve/reconnect/ready-up, real WebSocket screw actions, and no-emit TypeScript. Desktop/phone browser checks inspect rendering, cached shadow resolution and touch collection. Physical-device appearance/performance remains an owner acceptance check. Production build/lint and unchanged-world geometry audits are not repeated.
