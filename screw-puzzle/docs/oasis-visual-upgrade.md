# Egyptian Oasis — visual upgrade 0.1.58

Oasis remains **Hard Level 4**, stable ID `oasis`, layout 1, with **198 screws**. This is a presentation upgrade: authoritative geometry, mounting positions, physical cover rules, seeds, cloud saves, board identities and co-op physics are unchanged.

## Surfaces and small details

`src/scene/oasisArt.ts` provides per-family UVs and small procedural colour/relief maps for striated sandstone, sand, woven cloth/rope, wood grain, pottery bands, gold, foliage, fur and opaque water. Lantern panes use restrained emissive cues. Waterfall textures are a separate family from the pool so their flow transforms cannot move other surfaces.

Economical smooth-normal bevels retain major shapes, and smoother economical rounded forms support animals and vegetation. Baked transformed geometry and the large foundation remain intact. Same-owner contact shading and the shared balanced daylight pipeline add depth without baking shadows from another removable object. High has one cached sun shadow; Low retains the colour maps/full scenery and removes optional shadow/reflection/relief work.

New shallow gravel clusters, small stones and desert grass tufts fill clear patches of sand. They belong to existing paving owners and disappear/fall with those panels. Scatter candidates reject existing prop bounds and every screw's extraction corridor. Decorations do not become new puzzle owners or change screw count. The card and both high-resolution home photographs are refreshed.

Rendered scenery is **170,248 triangles / 428 batches / 232 shadow casters**, below the approximate 200k authoring target. Screws, title and ambient particles are separate. The factory still owns its original source geometry; only the render layer changes. Maps, reusable detail shapes and merged buffers release with the level.

## Four quiet ambient effects

- Waterfall colour/relief textures flow downward; there is no moving collider.
- Three thin ripple rings expand gently on the pool.
- Eight small mist particles rise at the waterfall foot.
- Three fine fabric fringes sway below the shade canopy.

Low reduces these to one ripple, three mist particles and one fringe. Reduced motion stops waterfall flow, hides drifting mist/ripples and leaves fringes still. Each effect stops with its owner. Effects retain depth testing, do not cast shadows, intercept clicks or update React state per frame. Current mesh materials are read so peeking and preset switches remain compatible.

## Focused verification and rollout

`tests/oasisArt.test.ts` verifies source/fixing immutability, all 198 heads against their own rendered owner and newly introduced cross-owner blockers, finite UVs/normals, decorative ownership, material distinction, budget and disposal. Browser checks cover High/Low material/shadow transitions with the same scene/camera, one real phone-touch collection, all four effects, reduced motion, removed owners and resource release. No-emit TypeScript passes. Hardware FPS remains the owner's device acceptance check.

Version **0.1.58**, room protocol **40** unchanged. Deploy only the frontend through the normal workflow; no migration, environment variable or Render server change is required. Production build/lint, unrelated world audits and full unchanged puzzle solves are skipped.
