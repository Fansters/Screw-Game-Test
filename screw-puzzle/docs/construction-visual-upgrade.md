# Construction Crew — visual upgrade 0.1.60

Construction remains **Medium Level 2**, stable ID `construction`, layout 2, with **204 screws**. Source geometry, mount positions, cover rules, seeds, physics, cloud saves, boards and co-op rules are unchanged.

The render layer in `src/scene/constructionArt.ts` adds distinct aggregate concrete, fired brick, sand, timber grain, steel, paint, rubber, woven canvas, opaque glass, paper and foliage finishes. Small procedural colour/relief maps stay level-owned. Green office panels use paint rather than leaf textures, and the bulldozer beacon finish has a restrained emissive cue.

Economical one-segment padded boxes and appropriately sized round forms retain authored bounds. Baked geometry, the folded tarp, hollow mixer and other custom forms remain intact. Same-owner contact shading and the shared balanced daylight rig add depth. High uses one cached sun shadow and full material relief/reflections; Low retains colour maps and every solid/head while reducing optional work.

Rendered scenery is **206,740 triangles / 339 batches / 219 shadow casters**, versus **319,428 source triangles**. Screws, UI and tiny ambient effects are separate. Maps, recipes, reusable forms and merged buffers release with the level. Card and landscape/portrait home photographs are refreshed; the three-image home cycle is Autumn/Construction/Oasis.

Three small cosmetic effects add life: slowly breathing bulldozer beacon surfaces, eight dust motes near the brick pallet (three on Low), and one small fluttering strap at the tarp's free edge. No fastened machine, actual light or collider moves. Effects are depth-tested and non-pickable, stop with their owners, and release resources on unmount. Reduced motion hides dust, stills the strap and steadies beacon brightness. Current materials are read for peek/preset compatibility.

`tests/constructionArt.test.ts` checks immutable source/fixings, all 204 mounting heads against render detail, finite UVs/normals, budget, material distinction and disposal. Browser checks cover Low/High transitions with the same camera/scene, one real phone-touch collection, ambient movement, reduced motion, owner retirement and cleanup. TypeScript passes without emitting a build. Physical-device performance remains an owner acceptance check.

Version **0.1.60**, room protocol **40** unchanged. No database migration, new environment variable or Render-server update is required. Production build/lint, unrelated world audits and repeated full puzzle solves are skipped.
