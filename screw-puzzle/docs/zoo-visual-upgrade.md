# Zoo Adventure Park visual upgrade — 0.1.61

Stable `zoo`, layout 2, Medium Level 3, **231 screws**. This is a render-only upgrade: source solids, pivots, mounts, extraction rules, randomization, physics, co-op, saves and public boards retain their identities.

## Surfaces and forms

Stone and soil grain, timber and bark, subtle fur/feather nap, leaf veins, cloth weave, painted trim, metal, warm glass and opaque water now use the shared balanced daylight pipeline. High adds bump response, subdued environment reflection and cached sun shadows; Low retains albedo and opaque covers with cheaper materials and no decorative shadows.

Scenery changes from **585,928 source triangles** to **195,760 rendered triangles / 525 batches / 306 potential shadow casters**. Smooth-normal chamfers, economical animal forms and pointed leaves concentrate geometry where it reads. Zoo bakes rotations/scales into some primitive buffers: the art layer reconstructs their original linear basis before simplifying. Preserve those transforms; do not substitute an untransformed unit primitive for a baked limb or leaf. Source buffers remain immutable.

## Cosmetic motion

- Slow waterfall texture movement, with a separate owned waterfall map so pools do not scroll.
- Three pool ripples on High, one on Low.
- Eight waterfall mist particles on High, three on Low.
- Two small banner-fringe movements on High, one on Low.

Effects retire with their owners. Reduced motion stops texture/fringe movement and hides particles/ripples. No screwed assembly, light or collider moves; decoration has no picking or shadow role. Current mesh materials are read for peek/preset compatibility. Maps, base forms, merged batches and effect buffers release normally.

The card photograph and landscape/portrait home photographs are refreshed; Home's three-photo sequence is Autumn/Construction/Zoo.

## Scoped validation

The art regression checks finite UV/normals/colours, unchanged source buffers/fixings, exposed head clearance for all 231 screws, a bounded scenery budget, separated material families, Low material behavior and resource release. Browser review covers presets, one actual phone touch collection, ambient motion/reduced motion/owner retirement and cleanup. No repeated full puzzle solves, production build or lint.
