# Sakura Sanctuary — Hard Level 5

Release 0.1.49, stable world `sakura`, layout 1. Solo and co-op share the same authored geometry. Existing worlds, seeds, board IDs and group-local numbers are unchanged.

## Reference and geometry

The main composition is a two-storey red pagoda with curved indigo hip roofs, gold finial/bells, lattice screens, balcony rails, doors and furnished rooms. A curved torii cap, braided shimenawa/tassels, gnarled cherry trees, tea stall, arched bridge, turquoise koi stream, spoked-wheel rickshaw, stone and paper lanterns, bamboo, banners, umbrella, sweets, foxes and lucky cat complete the scene. Blossom crowns have lobed silhouettes, separate five-petal flowers visible from front/back, and small petals scattered over paths/planting. Tiny lattice bars use simpler geometry so the budget goes into visible curves and silhouettes.

The factory returns 4,851 pieces grouped into 162 screwed assemblies. Decorative detail never gets a screw per petal. Shared geometry and per-owner/material batching preserve independent physics without a draw call for every petal. The real WebGL preview is `public/images/levels/sakura.jpg`.

## Difficulty measurements

| Measure | Result |
|---|---:|
| Screws | 216 (Hard target 198–240) |
| Colours | 12, whole triples |
| Initially orbit-visible | 38 / 216 = 17.59% (target ~10–18%) |
| Clear short extraction paths initially | 76 |
| Scenery triangles | 322,054 (budget 250k–350k) |
| Actual extraction depth | 0–9, including buried island/support chains |

`HARD_PROFILE` records the authoring targets, including typical 4–6-layer reveal routes and a planned tray ceiling of three. These are not invisible gameplay restrictions. The common colour generator builds a safe route using active box colours, so a zero-tray proof remains possible; it does not enforce a minimum tray pressure or measure a human win rate. The difficulty here comes from fewer visible starting targets, multiple layered rooms and interconnected physical reveals. The full depth histogram is preserved in `sakura-difficulty.json`, including exposed outer props and deeper foundations.

`audit_sakura.ts` derives actual extraction covers, rejects cycles, checks the geometry budget and samples orbit-wide visibility before writing caches. Mounts are projected onto their own real mesh faces. `solutionAfter` only guides a viewable generated proof and never blocks a physically clear player action. Trunk tips are closed; underside fixings sit on feet/posts. Bridge side heads sit behind removable curved rail aprons, allowing a natural rail -> deck -> koi/water reveal rather than requiring the whole island to disappear first.

## Verification

- Twelve fresh seeded complete solves, distinct random puzzles and no lifeline required on their safe route.
- Actual attachment, exposed-head spacing, physical cover cache and clear viewing angles along every step of a complete solution.
- All 162 assemblies release with Rapier and begin poof after one second; checkpoint replay restores the puzzle.
- Source/merged buffers dispose after leaving; rebuilding reproduces the template.
- Full co-op solve with owned boxes, reconnect and same-room ready-up; real WebSocket guests remove and ping without disconnecting.
- PostgreSQL tests verify exact 216-screw submissions, rejected wrong counts, public boards and account-owned cloud progress. The additive live migration is applied; the public reader returns the empty new board. No fake live accounts or scores were created.
- No-emit TypeScript; desktop native WebGL inspection/preview and successful phone-emulated touch collection without page errors. Production build/lint and unchanged-world geometry audits were skipped. Physical-device frame rate and a real signed-in finish remain manual acceptance checks.

Publish matching frontend/Render revisions for room protocol 39; no new environment variables.

## Why the references still look more detailed

The PNG reference contains an appearance, not reusable meshes or material data. Our procedural factories recreate it with parameterised shapes; earlier levels simplified silhouettes and small details too aggressively. Extra subdivisions made those shapes smoother without adding sculpted forms, carvings, fabric folds or texture.

The original 0.1.49 renderer also used mostly solid-colour standard materials and simple ambient/hemisphere/directional lighting. Its batcher discarded UV coordinates because there were no surface textures. Its scene lights did not cast shadows, and it had no ambient-occlusion pass. That removed much of the contact shading and surface variation visible in the references. A triangle count alone cannot replace those features, and a real-time game must remain readable from all sides and while pieces move.

A more faithful art pipeline would use detailed custom glTF assets or better authored procedural silhouettes, texture-aware batching/UVs, baked surface detail and measured contact lighting/shadows. Three.js supports those features; the limitation is the present asset/rendering approach, not a hard Three.js quality ceiling. See [glTF models](https://threejs.org/manual/pages/loading-3d-models.html) and [standard material maps](https://threejs.org/docs/pages/MeshStandardMaterial.html).

The existing database advisories are unchanged: intentionally private raw history tables ([RLS](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)), legacy own-profile anonymous policies ([policy advisory](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0012_auth_allow_anonymous_sign_ins)), and password protection for the unused password flow ([protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)). This catalog-only migration changes no grants or policies.

## Visual pilot — 0.1.50

Sakura now has render-only sculpt refinements, per-surface textures/finishes, same-owner contact shading, studio environment reflections and cached filtered shadows. Render geometry is 346,110 triangles; the authoritative 322,054-triangle model, layout/boards and all 216 screws remain unchanged. See [the visual pilot](sakura-visual-pilot.md). This improves the current art pipeline without requiring a new board or rewriting saved puzzles.
