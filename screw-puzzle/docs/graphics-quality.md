# Graphics quality — 0.1.54

Settings on the home screen and in-game menu offer Low and High using native radio controls. High is the default. The selection applies immediately to the current renderer without restarting the puzzle. The selector supports keyboard navigation, visible focus, large phone labels and reduced-motion preferences.

## Presets

| Setting | Low | High |
| --- | --- | --- |
| 3D pixel ratio | .85 | Native ratio clamped to 1–1.25 phone/coarse or 1–1.5 desktop |
| Detailed materials | Colour maps, emissive cues and vertex contact shading; no optional bump/reflection work | Existing full recipes |
| Sakura/Western/Campsite/Route 67 shadows | Disabled | Cached filtered sun shadows |
| Studio environment | Disabled and released; compensated diffuse fill | Subdued generated PMREM environment (.12) |
| Campsite sparks | 4 | 10 |
| Poof puffs | 4 | 8 |

Other worlds retain their existing material/lighting style; every level benefits from the lower 3D render resolution. HTML controls/text and static gallery photographs retain their normal resolution. Actual frame-rate improvement varies by hardware and bottleneck; draw counts and buffer dimensions are not FPS measurements. Campsite now also has reduced-count ripples, reeds and butterflies; see its [visual upgrade](campsite-visual-upgrade.md). The three detailed worlds use matched daylight fill across presets rather than changing overall exposure.

Release 0.1.55 adds [Route 67](route67-visual-upgrade.md) to the same enhanced pipeline, making four detailed worlds. Its dust/petal counts reduce on Low; beacon/motel cues remain steady with reduced motion. Unused map slots remain explicit null during all preset transitions.

## Persistence and gameplay invariants

`src/game/graphicsQuality.ts` contains the validated preset/store policy. The separate `screw-it:graphics-quality:v1` key stores a JSON string (`"low"` or `"high"`). Invalid initial data falls back to High. Storage failures keep an in-memory session choice and are reflected in Settings. Valid storage events sync tabs; malformed events are ignored, and clearing the preference returns to High. Account switching and Restore view defaults do not reset graphics. There is no automatic preset switching or FPS-triggered prompt in this release.

The preference changes presentation only. It is not added to cloud checkpoints, score payloads or room snapshots. Quality changes do not alter level leases, sources/batches, head dimensions/colours, covers, opacity, rays/touch targets, Rapier, round/seed, timer, abilities, or co-op readiness. Each co-op device can use its own preset. Lower quality never reveals a screw by deleting an opaque object.

`materialForQuality` derives cached Low and High recipes without mutating source recipes or shared textures. Both explicitly retain unused map slots as null, preventing R3F's removed-prop reset from assigning numeric 0 and bypassing scene environment intensity after Low → High. The original colour/emissive/opacity attributes remain. Changing a preset keeps the same Canvas, scene, camera, meshes and physics; shader programs can compile as optional material features change. Peeking re-clones current materials and restores the current `sceneryCastShadow` policy, including when another tab changes quality while a part is transparent.

SceneryLighting releases the PMREM environment and the sun's shadow targets when switching to Low, then recreates them on High. Existing small material maps remain cached for subsequent toggles and release with the level. Normal scene cleanup restores previous renderer/scene settings. Particles keep their existing owners, timings and lifecycle; only the draw count changes.

The central policy accepts an essential-shadow requirement so future light-based puzzles can retain lower-resolution shadow occlusion even on Low. No current world requires that flag and no night gameplay is implemented. A future night world must consistently propagate its lighting requirements to renderer, lights and receiving/casting surfaces rather than treating its shadows as decorative.

## Checks and rollout

Run `node --test tests/graphicsQuality.test.ts` for preference isolation/defaults/fallback, cross-tab validation, bounded rendering policies, material immutability and current-policy peek restoration. Use `npx tsc -b --pretty false --noEmit` for TypeScript.

Browser acceptance covers home/phone selector, keyboard navigation, reload persistence, a Low-initialized detailed world, live High/Low changes after collecting a screw, stable renderer/camera/head transforms, active peeking across tab changes, graphics release on exit and a two-seat co-op switch with unchanged puzzle/readiness. Inspect actual buffer size, shadow/environment/material state and particle counts; physical-device smoothness is the final hardware check.

Verified for this release: all six focused tests and no-emit TypeScript pass. Chrome checks confirm those UI/persistence/render/peek/cleanup flows and a real local room-server session with two connected ready seats. Campsite spark draw counts change 10->4. At a 1000x900 CSS viewport with a 1.5 device ratio, the detailed world's drawing buffer changes from 1500x1350 (High) to 850x765 (Low); Low has no shadow target, studio environment or bump sampling. The retained scene/camera/head instances and collected-screw count stay unchanged. No page errors were reported. These measurements confirm reduced rendering work, not a promised hardware FPS increase.

Deploy the Vercel frontend. Protocol 40, Render server, database boards, saves and existing environment variables stay unchanged. Production build/lint, unchanged-world geometry/solve audits and unrelated database tests are intentionally skipped.
