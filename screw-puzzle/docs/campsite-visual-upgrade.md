# Lakeside Camp visual upgrade — 0.1.54

Hard Level 1 is the third world using the enhanced surface/shadow pipeline, after Sakura and Western. Upgrade other worlds individually: authored materials need to distinguish wood, cloth, metal, foliage and water, while render refinements must keep mounting surfaces and the level's silhouette. Increasing triangle counts alone does not produce better art.

Camp's canvas has a restrained weave, timber has longitudinal grain and knots, rocks have granular relief, foliage has soft variation, and the lake has an opaque reflective surface. Colour maps and local contact shading remain in Low; optional relief/reflections and sun shadows belong to High. Canopy cones have more curved/scalloped segments and leafy lobes are rounder. These are render-only refinements. Source pieces, collisions, mechanical mounts, puzzle colours, 240 screws, Hard difficulty, layout 3, account saves, boards and co-op protocol 40 are unchanged.

Scenery changes from 272,252 to **297,752 triangles**, with 368 colour/owner batches and 259 qualifying shadow-casting batches. Small details do not all cast expensive shadows. Material textures and merged buffers release with the level.

## Daylight consistency

The High studio environment previously used intensity .48 on top of the sunlight. It now uses .12, with a slightly softer sun and more diffuse sky fill. Low substitutes inexpensive ambient/hemisphere fill. There is no global exposure change. High keeps surface detail, directional shade and reflections; identical pixels are not expected, but the base palette and brightness should stay close.

A separate live-switch defect caused excessive brightness: Low supplied explicit null map properties which High omitted. R3F's removed-property fallback assigned numeric 0 to some map slots. Three's scene environment intensity applies when `material.envMap === null`, so the numeric value bypassed that intensity. Both presets now keep explicit, stable map-property slots and immutable cached recipes. Test cold High, Low and High-after-Low; checking only the cold load misses this bug.

## Four ambient effects

| Effect | High | Low | Owner |
| --- | --- | --- | --- |
| Fire sparks | 10 points | 4 points | Campfire |
| Water rings | 6 expanding/fading rings | 3 rings | Individual lake tile |
| Reed breeze | 8 blades | 4 blades | Shore meadow tile |
| Butterflies | 3 small pairs of wings | 1 pair | Individual tree trunk |

No moving shadow lights, physics bodies or picking targets are added. Tiny effects use frame refs rather than React state. Effects disappear with their owner; they cannot hover over dismantled scenery. Reduced-motion mode hides sparks/rings/butterflies and leaves reeds still. These counts reduce render work; hardware FPS remains a physical-device acceptance check.

## Focused validation

`tests/campArt.test.ts` checks stable source vertices and fixing data, every previously exposed rendered head, finite attributes, the render budget, distinct/opaque materials and release of textures/batches. The shared Sakura/Western art checks cover the geometry resolver change; graphics quality tests cover explicit High map restoration and existing preference/peek invariants. Browser checks compare matched-camera Low/High views and live switches, then check ambient motion, reduced motion, owner retirement, phone input and release. No production build/lint, full solves or database tests are needed for these visual-only changes.

Deploy the frontend only. No new Vercel environment variables or Render server changes.

Verified: 11 focused art/quality tests and no-emit TypeScript pass. Matched-camera mean scene brightness (0–255) was Western 119.81 High / 119.42 Low, Sakura 126.14 / 125.17, and Camp 148.83 / 145.30; these are comparison captures, not FPS or perceptual-quality guarantees. Browser checks confirmed null map slots and stable camera/batches through live preset changes, a successful phone touch collection, all four ambient motions, reduced counts, live reduced-motion response, retirement of every effect with its owner, geometry disposal and no page errors. The phone check uses a fresh phone viewport and current camera; a stale camera snapshot after resizing a desktop test viewport produces invalid projected tap coordinates. Static previews for the three enhanced worlds were refreshed.
