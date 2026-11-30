# Carnival Fairground — visual upgrade 0.1.57

Carnival remains **Hard Level 3**, stable ID `carnival`, layout 2, with 240 screws. The source geometry, mounting positions, cover rules, seeded colours, physics, co-op and saved/leaderboard identities are unchanged.

## Models, materials and lighting

The render layer in `src/scene/carnivalArt.ts` adds canvas weave, wood grain, stone variation, plush nap, foliage detail and separate painted, brass, iron, rubber, balloon and bulb finishes. Small 256² procedural colour/relief maps are owned by the level. Bulbs use gentle emissive material cues rather than extra lights.

Smooth-normal chamfer geometry replaces wasteful subdivisions on suitable unit boxes. Hero rounded forms use smoother sphere silhouettes; tiny ornaments use lighter forms. Large island/paving silhouettes and baked transformed pieces remain intact. Normals, per-family UVs and subtle vertex shading support the surfaces. These are code-authored procedural assets, not imported sculpted/PBR asset packs.

Rendered scenery is **197,448 triangles / 526 batches / 361 shadow casters**, versus **372,008 source triangles**. Screws, particles and title/UI are counted separately. This meets the owner's approximate 200k scenery target without adding filler geometry. Source buffers are not edited; all textures, base shape caches and merged buffers release with the level.

Carnival joins the balanced shared daylight pipeline: subdued studio reflections, warm key/cool fill and one cached sun shadow in High. Static shadows refresh when parts fade, fall or disappear. Low retains colour maps and the full puzzle geometry, omitting optional relief/reflections/shadows and lowering render resolution. Switching presets retains the scene, camera and progress. Level-card and landscape/portrait home photographs are refreshed.

## Four small ambient effects

1. Existing bulb surfaces breathe gently in brightness, without flashing or updating shadow lights.
2. Small steam wisps rise from the popcorn tray; their rise remains below its canopy until that canopy is removed.
3. Sparse soap bubbles drift beside the balloon stall.
4. Three fine ribbons flutter beneath the rear bunting.

High/Low counts are 6/2 steam particles, 5/2 bubbles and 3/1 ribbons. Effects never block picking or move screwed assemblies. Each retires with its owner. Reduced motion keeps bulbs steady and ribbons static, with drifting particles hidden. Buffers update in place with no per-frame React state; owned particle maps/geometries dispose on unmount.

## Focused checks and rollout

`tests/carnivalArt.test.ts` checks immutable source vertices/fixings, all 240 previously exposed mounting rays, finite geometry/UVs/normals, the render budget, material distinction, Low recipes and texture/batch disposal. `tests/nightColour.test.ts` covers the companion night-light changes. Browser checks cover ambient movement, Low counts, reduced motion, owner removal and disposal, preset transitions, preview generation and one real phone-touch collection. TypeScript is checked without emitting a build. Physical-device performance remains the owner's acceptance check.

Frontend version **0.1.57**, room protocol **40**. No database migration, new environment variable or Render server rollout is needed. Production build/lint and unrelated level solves/audits are intentionally skipped.
