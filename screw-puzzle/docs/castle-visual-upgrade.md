# Royal Castle Courtyard visual upgrade — 0.1.62

Stable `castle`, layout 1, Medium Level 4, **225 screws**. Source solids, pivots, screws, dependencies, randomization, physics, co-op, cloud saves and boards are unchanged.

Stone and sandstone grain, timber, cloth weave, straw fibres, roof-tile relief, metal/gold, paper, foliage and warm flame/glass finishes use the shared balanced daylight rig. High supplies bump response, subdued reflections and cached sun shadows. Low retains colour maps, opaque covers and contact shading with cheaper surfaces and no decorative shadows.

Scenery falls from **298,568 source triangles** to **183,752 rendered triangles / 529 batches / 403 potential casters**. Economical padded box forms retain their authored outer bounds; all curved/baked custom geometry is preserved. Do not add geometry to meet an arbitrary round target. Castle source buffers and all fixings remain immutable.

Three small cosmetic effects add life: slow warm emitter breathing, **6/2 High/Low** brazier embers, and **2/1** banner-fringe movements. They do not move screwed assemblies or colliders, block picks or cast shadows. Effects retire with their owners; reduced motion hides embers, holds fringes still and keeps the emitter glow steady. Read current materials for peek/preset compatibility; release owned maps, shapes and effect buffers.

Card and landscape/portrait home photographs are refreshed. Home now cycles Autumn/Castle/Zoo.

Scoped verification covers source/fixing preservation, all 225 heads, newly introduced visual blockers, finite UV/normals/colours, budget/material families and resource release. Browser checks cover High/Low, one real phone touch collection, effect motion/reduced motion/owner retirement and cleanup. Production build/lint and unchanged full solves are skipped.
