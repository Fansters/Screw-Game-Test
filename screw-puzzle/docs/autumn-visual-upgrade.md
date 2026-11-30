# Autumn Countryside — visual upgrade 0.1.59

Autumn remains **Medium Level 5**, stable ID `autumn`, layout 1, with **180 screws**. This presentation upgrade leaves its authoritative model, mounts, physical covers, seed generation, saves, online boards and co-op rules unchanged.

## Models and surfaces

`src/scene/autumnArt.ts` supplies material-family UVs, procedural colour/relief maps and distinct finishes: painted barn wood, raw timber, bark, straw, woven canvas, slate/plaster, metal/rubber, foliage, vegetables and opaque glass. Small maps stay level-owned. Lantern panes have restrained emissive cues; no new moving lights are added.

Economical smooth-normal bevels and appropriately sized round forms reduce wasted subdivisions. Custom leaf meshes, baked transforms, the curved silo dome and large island panels retain their shapes. Same-owner contact shading and the shared balanced daylight pipeline add depth without baking another removable owner's shadow into a surface. High uses a cached sun shadow, subdued reflections and relief; Low retains colour maps, all scenery and fixing positions while omitting optional shadow/reflection/relief work.

Rendered scenery is **208,576 triangles / 408 batches / 248 shadow casters**, versus **346,936 authoritative triangles**. Screws, title and small animated leaves/motes are separate. This is close to the approximate 200k target; geometry is not padded to a fixed number. Source vertices are never edited. Recipes/maps, reusable forms and merged buffers release with the level.

## Small ambient effects

- Nine maple leaves drift near the three tree canopies; Low draws three.
- Six soft straw motes drift beside a hay bale; Low draws two.
- Existing lantern panes breathe very slightly in brightness, with no flashing or moving shadow lights.

Each effect stops with its owner. Reduced motion hides drifting leaves/motes and keeps lanterns steady. Fastened windmill sails, tractor panels and other puzzle assemblies remain still. Effects do not intercept clicks, cast shadows or create physics bodies. Buffers update in place; current materials are read for peek/preset compatibility. The gallery photograph and both high-resolution home variants are refreshed, with Autumn joining the existing three-image home cycle.

## Verification and rollout

`tests/autumnArt.test.ts` checks source/fixing immutability, all 180 mounting heads against render detail, finite UVs/normals, the scenery budget, material distinction and cleanup. Browser acceptance checks preset changes with the same scene/camera, a real phone-touch collection, all three ambient effects, Low counts, reduced motion, owner retirement and disposal. TypeScript passes without emitting a build.

Frontend version **0.1.59**, protocol **40** unchanged. No database migration, environment variable or Render update is required. Production build/lint, unrelated world audits and repeated full puzzle solves are skipped. Physical-device frame rate remains an owner acceptance check.
