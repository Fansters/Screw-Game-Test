# Route 67 Gas Stop — 0.1.55

The former Route 66 world is now displayed as **Route 67 Gas Stop**, Hard Level 2, across the campaign, level title, co-op selection and leaderboards. Its internal `desert` ID, layout 3, 216 fixings, physical geometry and cloud/board records remain unchanged. Do not rename persistence keys or migrate historical results for a branding change.

The rendered roadside badge reads 67: the visual layer omits the second numeral's old stems and replaces its ring with a top bar and diagonal. The original decorative outline remains in the authoritative model for unchanged mechanical caches; no screw mounts or other physical pieces move. Local contact painting excludes this cosmetic badge so old glyph shapes cannot leave baked shading. Both quality presets show the same 67 geometry. Static level and desktop/portrait home previews use the updated render.

## Art and performance

Material families distinguish layered sandstone, granular asphalt, plaster, wood grain, glossy painted enamel, chrome, cloth, rubber, cactus surfaces and lamp glass. Small maps and local contact colours remain in Low; High adds relief, reflections and cached filtered daylight shadows, using the existing balanced lighting. Only qualifying larger surfaces cast shadows.

Existing scenery had 427,716 triangles. Reducing excessive axis-aligned unit-box bevel subdivisions while smoothing cactus caps brings the visual layer to **308,340 triangles**, **373 batches**, **231 shadow casters**. Pre-baked rotated/scaled solids retain their vertices, and source collision/clearance geometry is never edited. All new buffers and maps are owned by the selected level and released on exit.

Four ambient effects add restrained motion:

- The radio beacon softly brightens and dims.
- Motel bulbs vary their warm emissive glow gently.
- Twelve small dust particles drift over the foreground sand (four on Low).
- Six cactus petals drift downward (two on Low).

The light effects modulate existing materials, including active peek copies, rather than adding shadow-casting lights. Each effect stops with its owner. Reduced motion leaves steady light cues and hides drifting particles. No screw targets or physics assemblies animate differently.

## UI and validation

Loss/win result secondary buttons use opaque cream surfaces and plum text, plus hover/focus feedback. Navigation behavior is unchanged. Test actual computed colours and callback clicks on desktop and phone, rather than relying only on CSS source inspection.

Focused validation covers source/fixing immutability, every exposed rendered head, finite UVs/normals/colours, render budget and map/buffer disposal; live Low/High restoration and unchanged camera/batches; readable 67 badge/previews; result actions; ambient motion/counts/reduced-motion/removal/disposal; and phone touch collection. Skip production build/lint, unrelated puzzle solves and database checks. Frontend deployment only; no new environment variables or Render server changes.

Verified: seven focused art/graphics tests and no-emit TypeScript pass. Browser checks confirmed live quality changes with null map slots and retained camera/batches; an actual phone screw collection; all three result callbacks with 44px+ controls; and plum secondary text (`rgb(81,51,97)`) on opaque cream (`rgb(255,247,233)`). The final translated badge was inspected and preview images refreshed. An isolated ambient-component check confirmed all four motions, Low counts, steady reduced-motion cues, owner retirement and geometry/map disposal, with no page errors. No full solves or database checks were repeated.

## Proposed next prototype: Route 67 — Night Shift

Start with a small solo test area of about 24–36 screws, subdued moon fill and one fixed, warm canopy lamp using a shadowed spotlight. Emissive signs supply atmosphere. Keep essential shadow occlusion in both quality presets, with lower resolution on Low, and refresh it after scene changes/falling objects rather than every camera movement. A single shadowed spotlight avoids the six-face shadow cost of an omnidirectional point light.

Check colour recognition, physical occlusion, smoothness and Find a Match guidance before expanding the area or adding removable lamps. Keep the first prototype separate from public times. Once it is enjoyable, test co-op with identical light state for both players, then decide how removing a lamp affects the remaining puzzle. This release does not add the prototype.
