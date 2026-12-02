# Graphics quality — 0.1.63

Settings on the home screen and in-game menu offer Low and High using native radio controls. High is the default. The selection applies immediately to the current renderer without restarting the puzzle. The selector supports keyboard navigation, visible focus, large phone labels and reduced-motion preferences.

## Presets

| Setting | Low | High |
| --- | --- | --- |
| 3D pixel ratio | .85 | Native ratio clamped to 1–1.25 phone/coarse or 1–1.5 desktop |
| Detailed materials | Colour maps, emissive cues and vertex contact shading; no optional bump/reflection work | Existing full recipes |
| Sakura/Western/Campsite/Route 67/Carnival/Oasis/Autumn/Construction/Zoo/Castle/Cottage/Arctic shadows | Disabled | Cached filtered sun shadows |
| Night Shift/Paris essential shadows | Four 256² floodlight maps | Four 512² floodlight maps |
| Studio environment | Disabled and released; compensated diffuse fill | Subdued generated PMREM environment (.12) |
| Campsite sparks | 4 | 10 |
| Poof puffs | 4 | 8 |

Other worlds retain their existing material/lighting style; every level benefits from the lower 3D render resolution. HTML controls/text, the illustrated Night sky and gallery photographs retain their normal resolution. Actual frame-rate improvement varies by hardware and bottleneck; draw counts and buffer dimensions are not FPS measurements. Campsite also has reduced-count ripples, reeds and butterflies; see its [visual upgrade](campsite-visual-upgrade.md). The twelve detailed daytime worlds use matched daylight fill across presets rather than changing overall exposure.

Release 0.1.55 adds [Route 67](route67-visual-upgrade.md) to the same enhanced pipeline, making four detailed worlds. Its dust/petal counts reduce on Low; beacon/motel cues remain steady with reduced motion. Unused map slots remain explicit null during all preset transitions.

Release 0.1.57 adds [Carnival](carnival-visual-upgrade.md) as the fifth detailed daytime world. Low reduces steam 6→2, bubbles 5→2 and ribbons 3→1. Reduced motion keeps bulbs steady, ribbons still and particles hidden. Night Shift uses its own near-silhouette fill and neutral worklamp, with matte shadow-receiving screws, on both presets.

Release 0.1.58 adds [Oasis](oasis-visual-upgrade.md) as the sixth detailed daytime world: mist 8→3, ripples 3→1 and fringes 3→1 on Low. Night Shift now has five fixed shadowed spots with the same illumination/blocking policy on both presets, and static moon/stars that require no additional light or frame updates.

Release 0.1.59 adds [Autumn](autumn-visual-upgrade.md), the first Medium upgrade. Low reduces falling leaves 9→3 and straw motes 6→2. Night Shift replaces its 3D sky with a static SVG/CSS backdrop and adds four street lights. Nine fixed sources retain identical light power, falloff and shadow policy on Low/High, with a combined map budget of 589,824 / 2,359,296 pixels. Cached shadows refresh for scene changes rather than every static frame.

Release 0.1.60 adds [Construction Crew](construction-visual-upgrade.md): Low reduces dust 8→3, while beacon cues and the tiny tarp strap remain. Peeking now fades only the colour material and retains the original solid shadow silhouette, even during a later shadow rebuild. Peek transitions do not invalidate the shadow cache. Real removals, falling, poof and preset changes still update shadows. Night's unlit fill is slightly lifted on both presets; lamp power and map budgets stay unchanged.

Release 0.1.61 adds [Zoo](zoo-visual-upgrade.md), the third Medium upgrade. Low reduces mist 8→3, ripples 3→1 and fringes 2→1. Night now uses eleven grouped shadowed spots, with 622,592 / 2,490,368 Low/High shadow pixels. All powers and source-retirement rules remain the same across presets. A camera-centred illustrated sky follows view rotation without illumination or autonomous drift. Two small depth-tested halo batches avoid a full-screen bloom pass.

Release 0.1.62 upgrades [Royal Castle Courtyard](castle-visual-upgrade.md). Low reduces brazier embers 6→2 and fringes 2→1. Night Shift replaces eleven shadowed sources with four fixed side floods, each ten percent below the former street-lamp power. Shadow pixels fall by about 58%, to 262,144 / 1,048,576 Low/High. The darker panoramic sky is converted once to a bounded 512px cube, then rendered directly with the final camera orientation: no camera-follow update, sky meshes or autonomous drift.

Release 0.1.63 adds [Cottage/Arctic](winter-visual-upgrade.md) and [Paris After Dark](level-paris.md). Winter snow/dust and steam reduce 8→3 and 4→2 on Low, while reduced motion hides particles and steadies glass. Paris keeps the four approved shadowed floodlights and night fill on both presets. The renderer-managed night sky now uses 768px faces (about 13.5–18 MiB colour storage, depending on mip allocation); stars have twice their preceding angular radius. Conversion happens once per mount, with no follow-camera work or environment lighting.

## Persistence and gameplay invariants

`src/game/graphicsQuality.ts` contains the validated preset/store policy. The separate `screw-it:graphics-quality:v1` key stores a JSON string (`"low"` or `"high"`). Invalid initial data falls back to High. Storage failures keep an in-memory session choice and are reflected in Settings. Valid storage events sync tabs; malformed events are ignored, and clearing the preference returns to High. Account switching and Restore view defaults do not reset graphics. There is no automatic preset switching or FPS-triggered prompt in this release.

The preference changes presentation only. It is not added to cloud checkpoints, score payloads or room snapshots. Quality changes do not alter level leases, sources/batches, head dimensions/colours, covers, opacity, rays/touch targets, Rapier, round/seed, timer, abilities, or co-op readiness. Each co-op device can use its own preset. Lower quality never reveals a screw by deleting an opaque object.

`materialForQuality` derives cached Low and High recipes without mutating source recipes or shared textures. Both explicitly retain unused map slots as null, preventing R3F's removed-prop reset from assigning numeric 0 and bypassing scene environment intensity after Low → High. The original colour/emissive/opacity attributes remain. Changing a preset keeps the same Canvas, scene, camera, meshes and physics; shader programs can compile as optional material features change. Peeking re-clones current materials and restores the current `sceneryCastShadow` policy, including when another tab changes quality while a part is transparent.

SceneryLighting releases the PMREM environment and the sun's shadow targets when switching to Low, then recreates them on High. Existing small material maps remain cached for subsequent toggles and release with the level. Normal scene cleanup restores previous renderer/scene settings. Particles keep their existing owners, timings and lifecycle; only the draw count changes.

The central policy accepts an essential-shadow requirement. The separate Night Shift prototype requires this flag: both presets retain all nine fixed sources' real occlusion, with smaller maps on Low. Its lighting requirements propagate to renderer, lights and receiving/casting surfaces rather than treating these shadows as decorative. Night uses no studio environment.

## Checks and rollout

Run `node --test tests/graphicsQuality.test.ts` for preference isolation/defaults/fallback, cross-tab validation, bounded rendering policies, material immutability and current-policy peek restoration. Use `npx tsc -b --pretty false --noEmit` for TypeScript.

Browser acceptance covers home/phone selector, keyboard navigation, reload persistence, a Low-initialized detailed world, live High/Low changes after collecting a screw, stable renderer/camera/head transforms, active peeking across tab changes, graphics release on exit and a two-seat co-op switch with unchanged puzzle/readiness. Inspect actual buffer size, shadow/environment/material state and particle counts; physical-device smoothness is the final hardware check.

Verified for this release: all six focused tests and no-emit TypeScript pass. Chrome checks confirm those UI/persistence/render/peek/cleanup flows and a real local room-server session with two connected ready seats. Campsite spark draw counts change 10->4. At a 1000x900 CSS viewport with a 1.5 device ratio, the detailed world's drawing buffer changes from 1500x1350 (High) to 850x765 (Low); Low has no shadow target, studio environment or bump sampling. The retained scene/camera/head instances and collected-screw count stay unchanged. No page errors were reported. These measurements confirm reduced rendering work, not a promised hardware FPS increase.

Deploy the Vercel frontend. Protocol 40, Render server, database boards, saves and existing environment variables stay unchanged. Production build/lint, unchanged-world geometry/solve audits and unrelated database tests are intentionally skipped.
