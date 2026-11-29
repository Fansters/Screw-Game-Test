# Sakura visual pilot — 0.1.50

This update changes Sakura Sanctuary's presentation. All 216 screw positions/normals, physical covers, collisions, deterministic colours, saves and public board IDs retain layout 1. Room protocol remains 39. No database or authentication work is involved, and no new environment variables are needed. Deploy the frontend; the room server does not require an update for this pass.

## Models and materials

The separate render layer refines the cherry crowns into smoother, irregular lobes with notched petals, softens pond stones and rounds padded seats/cushions. Render primitives retain the original scale/bounds and mounting poles. Source solids are never changed. Scenery totals 346,110 rendered triangles versus 322,054 in the authoritative model; this remains within 250k–350k.

The batcher now preserves generated, object-scaled UV coordinates for Sakura. Wood grain follows individual beam axes; wood, bamboo, stone, woven cloth, petals, paper, glazed tiles, lacquer, porcelain, metal and opaque water have separate texture/roughness/bump recipes. Gold trim receives metallic highlights, and lantern paper emits a warm colour. The small procedural maps are generated locally, shared by material family, mipmapped and released with the level. No external texture downloads or new packages are required.

Approximate contact occlusion is painted into vertex colours using nearby bounds from the **same owner only**. This darkens folds/joints without permanently painting another removable object's shadow into a surface. It is a lightweight approximation, not a full ray-traced AO bake. UVs and this local shading stay attached to falling pieces.

## Lighting and shadows

Sakura has a warm sun, cool fill and a local PMREM studio environment for material highlights. A filtered shadow map is 2048² on desktop and 1024² on narrow/coarse-pointer screens. The catcher beneath the island is purely visual and never intercepts picking or physics.

There are 490 rendered batches and 272 selected shadow casters. Thin lattice bars and tiny decoration do not all enter the shadow pass. Shadow maps are cached while the world is static; removal/peek changes and falling/poof transitions refresh them. Camera orbit alone needs no shadow rebuild. A captured desktop frame measured 494 idle draw calls versus 766 when refreshing shadows. These are software-browser draw-call measurements, not physical-device FPS promises.

Peeking disables opaque shadow casting on the translucent assembly, then restores its material and casting when the peek ends. This avoids a solid silhouette from a see-through object. Studio/shadow resources and scene/renderer settings are cleaned up on exit. Other worlds retain their original lighting/materials and non-textured batching.

## Focused checks

- Source vertex buffers and mount data remain unchanged after batching; rendered geometry stays below 350k.
- All 216 heads that were clear of their own source geometry remain clear of refined render detail.
- UVs/normals are finite; wood/stone/fabric/metal recipes differ; textures dispose on release and rebuild on re-entry.
- Peek clones and shadow-casting flags restore correctly; the existing shared batching/picking regression passes.
- No-emit TypeScript passes. Desktop rendering compiles without page/shader errors and uses a cached 2048 shadow map.
- Phone emulation collects a screw, removes its released door, retains a 1024 cached shadow map and studio environment, and reports no page errors.

Production build/lint, unchanged-world audits, database checks and full co-op solves were not repeated for this visual-only change. Test the final appearance and frame rate on a physical phone/tablet before rolling this renderer out to other levels.
