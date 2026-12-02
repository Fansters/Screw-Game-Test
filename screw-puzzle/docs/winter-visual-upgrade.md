# Cottage and Arctic visual upgrades — 0.1.63

Christmas Cottage and Arctic Expedition join the enhanced material/daylight pipeline. Their source models, fixing coordinates, colours/seeds, screw budgets, stable IDs, layout versions, cloud saves and leaderboards are unchanged. This is a render-only upgrade.

| World | Screws | Source triangles | Render scenery triangles | Batches | Potential casters |
| --- | ---: | ---: | ---: | ---: | ---: |
| Christmas Cottage | 240 | 125,564 | 143,388 | 490 | 262 |
| Arctic Expedition | 150 | 313,704 | 149,296 | 373 | 270 |

Snow, ice, opaque water, wood/siding, woven cloth, stone, metal, glass, fur, foliage and paint gain procedural colour/relief maps and contact shading. Economical rounded boxes and selected sphere detail keep each around 150k triangles. Custom and baked forms are preserved; source buffers stay immutable. Shared balanced daylight and cached sun shadows match the existing upgraded worlds. Low retains colour detail and uses cheaper surfaces without optional sun shadows.

Both worlds receive drifting snow, small chimney steam and restrained window/lantern breathing. High/Low counts are eight/three snow particles and four/two steam particles. Reduced motion hides particles and keeps glass steady. Effects follow owner retirement; they never move fixed solids or affect picking/physics. Resource libraries are separate per world, so releasing one cannot dispose the other's live shapes/maps. Refreshing the card and landscape/portrait home photos uses real scene captures.

Scoped art tests verify unchanged source/fixings, finite surface attributes, same-owner and newly introduced cross-owner head clearance, triangle budgets, materials and independent disposal. Browser checks cover both quality presets, actual phone taps and no page errors. An isolated effect check covers motion, counts, reduced motion, owner retirement and buffer/map cleanup for each world. No repeat full solve of either unchanged puzzle, production build or lint. Physical-device performance remains owner testing.
