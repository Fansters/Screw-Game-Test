# AGENTS.md — 3D Screw Puzzle (Web)

> Repository instructions for Codex. Keep this file in the **repository root**.
> This is a living document: the project owner may edit any decision below.

## Current release rules (0.1.52; supersede older counts and reset behavior below)

- Release 0.1.52 adds Wild West Junction, stable ID western / layout 1, as Hard Level 6 in solo/co-op. Preserve its reference-driven two-storey furnished saloon, sheriff/cell, trestle water tower, timbered mine/ore cart, covered wagon, horse corral, curved foreground railway and warm desert vegetation. Small planks, rope, flowers and equipment belong to their screwed owners. Count: 216 screws / 158 owners / 3,380 pieces / 330,142 scenery triangles. Actual orbit-sampled opening is 38/216 (17.59%); extraction chains span 0–7, with layered 4–6-cover routes and deeper supports. Do not claim every assembly has the typical depth or a fixed human win rate.
- westernPlan.ts defines contact/assembly intent; westernModel.ts projects heads onto actual solids. Keep real closed window/door joins, two-sided canvas/tank surfaces, supported trestles and uncrowded head spacing. audit_western.ts rejects real cover cycles and budgets before writing westernAudit.ts / docs/western-difficulty.json. solutionAfter only guides verified colour/view routes; it never locks a physically clear screw. Never create invisible blockers to meet an opening quota.
- westernArt.ts supplies per-family UVs/maps, local contact shading and opaque water. Share SceneryLighting with Sakura: cached soft shadows at 2048 desktop / 1024 phone, a local PMREM environment and warm/cool lights. Keep source geometry/mounts unchanged during batching and dispose level-owned texture/material recipes and geometry on exit. Other worlds keep their current appearance. Low/High graphics settings remain a discussion only; do not implement them in this release.
- Applied migration 20261129185714_add_western_casual_board.sql adds western:layout-1:casual-1 (216 screws) to the existing cloud/board catalog; no permission/auth or historical data changes. Version 0.1.52 / room protocol 40 requires matching Vercel frontend and Render room-server revisions. No new environment variables. Scope verification to this world's attachment/spacing, real viewing/colour routes, all physics owners/poof, source/render/texture release, cloud/board exact counts, co-op/reconnect/ready-up/transport, TypeScript and desktop/phone rendering/input. Skip production build/lint and unchanged-world audits.

- Release 0.1.51 adds a co-op Find a Match colour picker for the leader. Offer only current box colours, own box first, partner box and active shared lifeline, with names and fill counts. Search only the chosen colour using the existing live extraction/view checks; no fallback or cooldown on failure/cancellation. Keep the shared server-enforced one-minute cooldown and both-player hint/independent Show me behaviour. Close stale pickers on round, connection, leadership or accepted hint changes. Solo auto-selection is unchanged.
- Remove the screwdriver cursor component and cursor-hiding overrides; use native pointers. Suppress browser tap highlighting and button/tab text selection while retaining keyboard focus indicators and editable form fields. The colour picker uses a native modal with Escape, outside dismissal and labelled choices.
- Frontend-only version 0.1.51: room protocol remains 39; no layout/seed, graphics quality, database, environment variable or room-server change. Scope checks to colour filtering/view selection, existing ability permissions/cooldown, modal input and no-emit TypeScript. Skip production build/lint and unchanged-world geometry/solve audits.

- Release 0.1.50 is a Sakura-only visual pilot. Keep its authoritative model, all 216 mounts/covers, seed generation, saves, board layout 1 and room protocol 39 unchanged. sakuraArt.ts supplies a separate render layer: smoother/lobed blossom clouds, notched petals, rounded pond stones and padded cushions, material-specific UVs, procedural surface maps and same-owner contact shading. Never bake occlusion from a different removable owner. Render scenery is 346,110 triangles versus 322,054 authoritative scenery; keep the rendered budget below 350k.
- modelBatches retains generated UVs only for Sakura and still disposes source/merged buffers on release. Source geometries are never edited. Preserve original bounds and mounting poles when replacing render primitives; SphereGeometry uses radius 1 whereas box geometry has unit diameter. Tiny lattice bars are excluded from shadow casting; Sakura currently has 490 batches / 272 shadow casters. Source physics geometry stays conservative and unchanged. Maps/recipes are level-owned and disposed/rebuilt on release.
- SakuraLighting uses a generated local PMREM studio environment, warm key/cool fill, and one filtered sun shadow (2048 desktop, 1024 coarse-pointer/phone). Cache shadows while static; refresh on removal/fade changes and through motion/poof settling. Camera orbit alone must not rebuild the shadow map. The under-island shadow catcher has no raycast/collider. Dispose the environment/shadow targets and restore renderer/scene settings on unmount. Peeking temporarily disables opaque casting and restores materials/casting afterward.
- Other worlds retain their original materials, geometry, lighting and batching. This is frontend-only version 0.1.50; no migration, board reset, room-server protocol update or new environment variables. Verify source/mount immutability, all exposed render heads, UVs/normals, material distinction, texture/buffer cleanup, peek restoration, shared batch regression, TypeScript and desktop/phone render/fall/shadow caching. Skip production build/lint and unchanged-world solve/audit repetitions. Physical-device frame rate remains an owner acceptance check.

- Release 0.1.49 adds Sakura Sanctuary, stable ID sakura / layout 1, as Hard Level 5 in solo/co-op. Build the reference's two-tier tiled pagoda and rooms, torii/shimenawa, tea stall, arched bridge/koi stream, rickshaw, foxes/lucky cat, stone/paper lanterns, bamboo, umbrella and cherry blossoms. Author silhouettes/curves first, then small details; repeated lobed blossom clusters have visible front/back flowers, and thin lattice bars avoid wasteful tiny bevels. Count: 216 screws / 162 owners / 4,851 pieces / 322,054 scenery triangles. Opening: 38/216 (17.59%) across sampled orbit views. HARD_PROFILE targets 198–240 fixings, ~10–18% opening, typical reveal routes 4–6 covers. Physical chains include exposed parts at depth 0 and buried supports up to 9; never claim every owner has depth 4–6 or a guaranteed human win rate.
- sakuraPlan.ts contains assembly/contact intent; sakuraModel.ts projects heads onto real geometry. Cap open trunk tips, keep underside heads on real feet, close room/roof joins, and put bridge deck side heads behind removable curved rail aprons. The natural bridge path is rail -> deck -> koi/water. audit_sakura.ts validates real extraction cycles, geometry and sampled exposure before writing sakuraAudit.ts/report. solutionAfter is generation-only viewing guidance, never an extra player lock. Each generated puzzle has a tested no-lifeline safe route; the common generator does not force a minimum tray occupancy. Keep readable spacing, existing screw size, opaque pond water and one-second Rapier poof.
- Applied migration 20261129162622_add_sakura_casual_board.sql registers sakura:layout-1:casual-1 (216 screws), enabling the existing account cloud-save/board endpoints without changing historical records or permissions. App 0.1.49 / room protocol 39 requires matching Vercel/Render revisions. No new environment variables. Scope checks to the changed world, full routes/view paths, attachment/spacing, physics, disposal, cloud/board exact counts, co-op/reconnect/ready-up and real transport, TypeScript and desktop/phone input. Skip production build/lint and unchanged-world geometry audits.

- Release 0.1.48 adds Autumn Countryside, stable ID autumn / layout 1, as Medium Level 5 in solo and co-op. Its reference-driven farm has a gambrel barn with closed gables/doors and interior loft/feed layers, four-sail windmill, silo/ladder, red tractor, lean-to, harvest props, vegetable beds, scarecrow and rich autumn leaves/trees. Keep small details owned by the larger screwed assemblies. The 180 fixings belong to 122 owners; scenery is 346,936 triangles / 3,774 pieces. Medium authoring targets live in MEDIUM_PROFILE: 165–189 screws, ~20–30% orbit-visible opening, typically 2–4 cover layers and planned tray peak <=2. Measured opening is 54/180 (30%); physical extraction chains range 0–5, including buried island modules. Do not claim every assembly has 2–4 covers or that arbitrary choices always win.
- autumnPlan.ts describes placement/contact intent; autumnModel.ts projects fixings onto actual geometry. audit_autumn.ts checks cycles, geometry and sampled visibility before writing the real obstruction cache/report. Roof/loft solutionAfter hints keep the generated proof path viewable; they never block a physically clear player action. Preserve side/inward/under-cover fixings, comfortable head spacing, twelve screw colours and existing shared screw dimensions. New scenery loads on selection and disposes like other worlds. Never alter existing world layouts/seeds to add this world.
- Applied migration 20261129122651_add_autumn_casual_board.sql registers autumn:layout-1:casual-1 (180 screws) for existing cloud progress and casual global boards; existing records/policies remain unchanged. Version 0.1.48 / room protocol 38 requires matching frontend and Render revisions. No new environment variables. Scope validation to new-world routes/real viewing paths, spacing/attachment, physics/poof, cloud/board permissions, lazy disposal, owned-box co-op/reconnect/ready-up, actual transport and desktop/phone UI. Skip production build/lint and unchanged-world geometry audits.
- Keep the difficulty-control liquid surface, but remove world-liquid-flow and its moving full-screen colour washes. Keep static gradient palettes, lightweight atmosphere props, staggered card entry, cancellation/inert behavior and reduced-motion handling. Do not animate a background sweep behind the level cards.

- Release 0.1.47 replaces the hamburger glyph with a two-bar pause glyph, opening the existing game menu; timing and pause rules are unchanged. Home actions use cream/plum raised hardware buttons, a gold-framed green Start with corner fixings and a hover sheen, and six lightweight floating SVG screws. Keep home scenery on demand; do not preload live worlds or add instructions/icons into text-only menu labels. Style these additions in `menu-polish.css`, imported after the base CSS.
- Home leaderboards use `WorldSelect`, a grouped select-only combobox with thumbnails, current selection, arrow/Home/End/type-ahead/Enter/Space controls, outside dismissal and Escape closing the picker before the modal. Its closed list is inert/aria-hidden; listeners are cleaned up on close/unmount. In-level leaderboards still show only their active world. Public reads and Google publishing rules are unchanged.
- Move Carnival to Hard through difficulty metadata only. Easy: Arctic (1), Jungle (2). Medium: Cottage (1), Construction (2), Zoo (3), Castle (4). Hard: Campsite (1), Route 66 (2), Carnival (3), Oasis (4). Keep stable IDs, campaign order, layout versions, saved puzzles and public board IDs. Solo/co-op galleries and leaderboard grouping share that metadata.
- Difficulty tabs use a travelling/stretching translucent surface, finite layered colour washes and staggered card entry. Preserve horizontal navigation, the immediate selected-tab feedback, inert outgoing cards, replacement/cancellation of transition timers on rapid changes, and instant reduced-motion paths. Counter/time groups vertically centre on narrow screens; keep the ability hub at the true navbar centre.
- Reduce all 3D screws by 10% through `SCREW_RENDER_SCALE = SCREW_SCALE * .90`, shared by resident/legacy screw meshes, reading labels/outline transforms, hint/picking faces and flight origins. Keep authored mechanical scale, extraction probes, mounting coordinates, seeded colours and collision caches unchanged. Touch assistance stays 44px. This is cosmetic: version 0.1.47, room protocol remains 37; no migration or new environment variables. Skip production build/lint and unchanged geometry audits. Use scoped campaign/render/picking/seed checks, no-emit TypeScript, React/accessibility review and responsive menu/game checks.

- Release 0.1.46 fixes distant back faces falsely treated as enclosing covers. A deep-inside exception requires the screw sample to lie inside the individual mesh's transformed bounds, as well as an exit-facing first hit; ordinary covers must hit the short extraction path (~.208 scene units). Cache per-piece bounds and compose them from geometry bounds plus matrixWorld; never use setFromObject on manually transformed live collider meshes, which can reset their matrix. Preserve genuinely deep enclosed heads, close panels and current loose-part transforms.
- Regenerated Jungle clearance removes 21 false-cover entries, including stairs-0 incorrectly blocked by the crown ~3.6 units away and golden-frog blocked by a lily ~.98 away. Actual opening is 58/144 (40.28%, the rounded ~40% target), 67 heads have clear extraction; geometry/count/anchors are unchanged. Camp loses two false opposite-wheel dependencies. A one-pass comparison finds the other eight playable worlds unchanged. Never keep false locks to enforce an exposure quota.
- Preserve existing layout-2 Jungle / layout-3 Camp seeds through version-scoped colour-proof inputs in `colorLayoutCompatibility.ts`. These historical ordering hints affect only deterministic colour/queue/solution construction; generated LIVE states must always use corrected physical blockers. New layout revisions bypass the snapshots. Regression hashes cover pre-fix colours/queues/routes and real early removals while crown/lilies remain. Old saves/results stay valid; no new board or migration. Version 0.1.46 / room protocol 37 requires matching Vercel/Render revisions. No new environment variables. Scope checks to clearance edge cases, Jungle/Camp routes, seed/save compatibility, co-op, desktop/phone input and TypeScript; skip production build/lint.

- Release 0.1.45 repairs the floating Jungle stairs: keep their original treads/fixings, add solid stone beneath each flight, connect the upper flight into the temple floor with a landing, and add two low approach steps to the island. All new meshes belong to the existing three stair owners; no new fixings or parts. Recess footing sides by .05 so the riverbank frog keeps its authored extraction clearance. Check real support/landing geometry, attachment/view paths and complete solves, not just object bounding boxes.
- Retain Jungle layout 2: all 144 mount positions/normals and the complete blocker/opening cache are identical to 0.1.44, so saved seeds, moves and public results remain valid. New scenery is 327,468 triangles / 2,758 meshes. App 0.1.45 / room protocol 36 requires matching frontend/Render geometry for loose-part physics. No migrations or new environment variables. Scope checks to Jungle support geometry, its existing complete route/physics/save tests, TypeScript and a focused browser view; skip production build/lint and unchanged worlds.

- Release 0.1.44 gives every 3D screw head another 25% width (shared width factor `1.15 * 1.25`) and a shallow, smoothly rounded pan crown. The dark cross follows the crown; keep shaft length, mounting scale and the authored mechanical clearance envelope unchanged. Head picking, hint/flight origins and optional labels use the raised face; outlines remain outside the shoulder. All rendering paths share `screwGeometry.ts`.
- Close the Jungle temple's roof-to-wall gap with rear/side stone courses owned by `jungle-pyramid-lower`; they detach with the roof and add no screw/owner. Regenerated real cover data changes two wall relationships: Jungle layout is now 2, still 144 screws, 50 opening-visible heads and 321,388 scenery triangles / 2,696 meshes. Space the few now-crowded Camp van-window, small-boulder, stacked-log and basket fixings; retain IDs/count 240 and move Campsite to layout 3. Global exposed-head spacing, real picking/hint views and both changed worlds' complete paths are checked. Never shrink individual caps to hide collisions.
- Applied migration `20261124172646_rounder_heads_temple_repairs.sql` registers `jungle:layout-2:casual-1` and `campsite:layout-3:casual-1`. Preserve all historical boards, immutable finish retries and checkpoints; do not replay old-layout saves in the new geometry or silently move old times. The current UI requests its compiled layout only, so the two revised worlds start fresh puzzles/boards. Other layouts remain unchanged. App 0.1.44 / room protocol 35 requires matching Vercel and Render revisions; no new environment variables. Skip production build/lint; use scoped shape/picking/spacing/hints, changed-world routes/co-op, versioned cloud/board and no-emit TypeScript/browser checks.

- Release 0.1.43 adds Jungle Temple as Easy Level 2, stable ID `jungle`, layout 1. Easy now contains Arctic (1) and Jungle (2); Medium/Hard ordering and existing IDs/layouts are unchanged. The new world has 144 fixings / 144 removable owners, six existing screw colours, 2,651 decorative meshes and 317,452 scenery triangles. Follow the lush jungle reference: stepped sun temple, two-part trees, treehouse/rope bridge, waterfalls, fallen statue, explorer camp, toucan and rich low vegetation. Small meshes belong to screwed assemblies; never add a screw per leaf or brick.
- `junglePlan.ts` describes the assemblies/contact intentions; `jungleModel.ts` constructs real geometry and projects fixings onto it. Keep authored extraction normals to avoid heads pointing into adjacent facets of the same foliage owner. `cover` and `solutionAfter` guide generation; they never create arbitrary player locks. `node tools/audit_jungle.ts` regenerates physical blockers, sampled opening IDs and `docs/jungle-difficulty.json`; it must reject cycles and out-of-budget geometry before overwriting the cache. Initial orbit sampling finds 50/144 visible heads (34.72%); 116/144 extraction chains have 0–2 covers, with deeper foundation/support chains. Do not claim maximum depth 2 or guarantee every player route wins.
- The new Easy generation profile offers 3–5 visible screws of each initial box colour and constructs whole accessible triples on the frontier. Every generated puzzle is replayed through the real rules; its planned path needs no lifelines and zero waiting slots. Restrict this profile and six-colour palette to Jungle; preserve old deterministic seeds/checkpoints in every existing world. Keep side, underside and layered heads, physical picking, Rapier and one-second poof.
- Additive migration `20261124165549_add_jungle_casual_board.sql` is applied for `jungle:layout-1:casual-1`, exact count 144. It changes no permissions or existing results; the active catalog also permits account cloud checkpoints. Lazy-load and dispose Jungle like other worlds; the preview is a real scene capture. Room protocol is 34: publish matching Vercel/Render source revisions. No new environment variables. Use scoped Jungle geometry/visibility/seed/physics, cloud/board, lazy-disposal and co-op/transport checks, plus no-emit TypeScript and desktop/phone browser checks; skip production build/lint and unchanged-world geometry audits.

- Release 0.1.42 halves cosmetic UI corner radii, including menus, cards, buttons and native modal shells. Keep matching boxes and their socket panels unchanged at every breakpoint; actual screw caps/holes, hint rings, loader screws and circular status/decorative dots stay circular. Do not apply a runtime global style override or change 3D geometry.
- Route 66 Gas Stop moves to Hard by changing only its difficulty metadata. Stable campaign order/IDs, layout versions, checkpoints and boards remain unchanged: Easy Arctic (1); Medium Cottage (1), Construction (2), Carnival (3), Zoo (4), Castle (5); Hard Campsite (1), Gas Stop (2), Oasis (3). Solo/co-op selection, labels and board choices derive from that metadata.
- The navbar uses five symmetric tracks: counter, Reset camera, centred ability hub, level/difficulty, timer. The centre track contains only the abilities, so asymmetric side controls cannot shift it. Split the stateless screw counter from the running timer; keep one timer interval per play HUD and preserve timing rules. Co-op ping/RTT stay at the timer end. On phones, stagger side content gently and constrain reconnect text to avoid collisions at UI sizes 85–115%.
- The account modal is titled Player card with an equal-padding centred header. Remove its close icon and Refresh sign-in options; keep native Escape, deliberate outside-click dismissal, Keep playing and the error-only Try again path. Auth/account/cloud rules are unchanged. Version is 0.1.42; room protocol remains 33, no migrations or new environment variables. Skip production build/lint and unchanged geometry checks; use scoped group-identity, TypeScript and responsive browser checks.

- Release 0.1.41 replaces persistent device puzzle saves with one cloud checkpoint per Google account / stable level / layout. Guests may play without signing in, but unfinished progress and clear badges are visit-only, with a sign-in prompt. Retire only old solo-save/cleared storage keys; never import guest history or remove Auth, settings, cosmetics or immutable score retries. Google identity is checked inside the guarded cloud RPC; owner-only SELECT RLS excludes anonymous JWTs. Raw browser writes are revoked. The applied migrations are `20261123153418_account_cloud_progress.sql` and `20261123153807_cloud_progress_member_read.sql`.
- A new device opening the same level claims the single writer; the old writer pauses when its next save detects takeover. Versioned, serialized writes prevent stale overwrite/resurrection, coalesce rapid moves and retain a winning clear through immediate restart. Save after moves, periodically for elapsed time and on visibility/exit. Offline checkpoints are memory-only; pause collection and retry, and explain that leaving keeps only the last confirmed cloud checkpoint. Casual accumulated play time excludes time while the level is closed. Refresh restores the URL-selected account puzzle; account changes close the old scene. Co-op completion sets its clear badge without replacing an active solo checkpoint. Co-op rooms themselves still live in the room server's memory.
- Solo win/loss offers Restart, Select Level and Home. Co-op results show team time and per-player screws, boxes, freed parts, helpful partner pings (accepted removal within 15 seconds), lifelines and hints. Retain departed contributors until reset. Either seat can propose a next world or restart; only the leader approves. An approved proposal starts only when every connected current seat explicitly readies; stale proposal/round actions are ignored, disconnect revokes that seat's next-ready and membership changes clear all next-readies. Preserve room ID/invite and wait for both scenes to load. Reset per-round metrics; keep identities. Standard box ownership and shared third lifeline are unchanged.
- Show curated avatars/names at owned boxes; Google profiles supply cosmetic labels and ordinary guests choose temporary room names/avatars without creating online accounts. Room identities never confer auth/leaderboard rights. Device settings add UI scale 85–115%, rotation and zoom 40–160%, with reset defaults; update OrbitControls live, keep tablet touch baseline 0.55 and never scale Canvas or flight coordinates. Use scoped CSS zoom with responsive bounds and compact name badges. Protocol is 33: deploy matching frontend and Render revisions. No new environment variables. Use focused cloud permissions/concurrency, post-game/server/transport, TypeScript and responsive UI/camera checks; skip build/lint and unchanged geometry audits.

- Release 0.1.40 adds a local Reset camera control immediately left of the abilities. Smoothly restore both camera position and orbit target to `PLAY_CAMERA_POSES[level]`; this is a view action, not a level reset/ability/network command. Each co-op seat controls its own camera, including the guest. Drag/zoom interrupts manual flights; reduced motion completes them immediately. Entry arrival callbacks fire only for entry flights. Keep all puzzle progress, timers and ability state unchanged.
- In-world floating text uses the selected world's full title, with width limits for long names; the homepage keeps Screw it!. Titles retain geometry disposal, existing height/overhead visibility and billboard behavior. The navbar shows Level N with difficulty below, without repeating the world name. Keep the new view button and co-op ping/latency controls usable on narrow phones.
- Difficulty selection highlights the destination immediately, fades out the old cards for 160 ms, then fades in the new group for 340 ms. Outgoing cards/navigation are inert; rapid switches replace the pending destination and unmount clears timers. Keyboard/touch/mouse navigation stays horizontal, with gentler focus transitions, coloured selected tabs and grey inactive tabs. Reduced motion skips the delay/animation. No level data, saves, database schema, server rules or protocol changes in this release: room protocol remains 32 and no new environment variables are required. Skip production build/lint and unchanged geometry audits; use focused camera/gesture checks, TypeScript and responsive browser verification.

- Release 0.1.39 groups stable world IDs by difficulty: Easy = arctic (1); Medium = cottage (1), desert (2), construction (3), carnival (4), zoo (5), castle (6); Hard = campsite (1), oasis (2). Display numbers are local to the group via `levelIdentity` / `levelsForDifficulty`; never rename IDs, layout keys, saves, completion badges or leaderboard boards to renumber them. The shared solo/co-op gallery still defaults to Medium and supports horizontal swipe/mouse/keyboard navigation in all three tabs. HUD and lobby leaderboard selectors show the same group-local identity.
- Find a Match has unlimited uses with a 60,000 ms cooldown after each valid hint. Keep target ranking, geometry checks, pulsing marker, Show me and manual screw collection unchanged. Invalid/empty attempts start no cooldown. One active hint remains at a time. `findUses` is analytics/result metadata; `findReadyAt` is an absolute Unix-millisecond deadline. Solo checkpoints preserve it across refresh/exit, with old saves replaying their former hints normally. Menus and time outside the level do not pause the wait. Co-op remains leader-activated with a server-authoritative shared deadline that survives reconnect/handoff; reset clears it. Extra-box lifelines remain three per round. The additive `unlimited_match_hints` migration widens only casual hint metadata and guarded submission validation; do not change closed ranked foundations or old results. Room protocol is 32; deploy matching frontend and Render revisions. No new environment variables. Skip build/lint and unchanged geometry audits; use targeted cooldown/save/score/transport and responsive gallery checks.

- Release 0.1.38 introduces the compact player pass with eight curated SVG animal avatars, editable unique nickname, server-derived membership date and optional self-selected ISO country. Country defaults to null and is public only when selected; never geolocate it. Avatar/country are account-owned profile columns with checks and column grants, exposed publicly only through the existing limited casual reader. Migration `20261122214726_player_card_identity.sql` is applied. Preserve Google-only publishing and legacy guest linking; no new anonymous accounts, raw score grants or invented live records. Player/leaderboard cards share cream/plum/mint styling and dismiss with a full outside click, not a drag starting inside. Retain explicit visible close SVGs and native modal focus/Escape.
- Level select defaults to Medium; all current nine worlds remain Medium. Easy/Hard are genuinely empty tabs with mint and rose/plum gradient atmospheres and decorative screws. Keep horizontal navigation, reduced motion and keyboard tab controls. Co-op connection RTT lives inside the bottom navbar beside the existing ping action.
- A conservative dead-end check ends solo/co-op only when no remaining accessible screw can be removed without losing, and no usable extra-box lifeline can rescue inventory. Count offscreen screws, both players' colours and shared bonus matches. Wait for collection/loose-part/smoke settling; do not treat one player's reserved colour or a camera-hidden screw as team failure. Check once after mutations, not continuously per frame; reset clears deadlines/reasons, the clock stops and terminal saves clear. This is an immediate-move proof, not a deep future-solvability solver. Server remains authoritative in co-op. Room protocol is 31: publish matching frontend and Render revisions. No new environment variables. Scoped rule/database/room tests and TypeScript/UI checks replace unrelated geometry audits; production build and lint remain skipped.

- Release 0.1.37 adds Egyptian Oasis as Level 9, stable ID `oasis`, layout 1: 198 screws / 170 removable owners / 316,952 scenery triangles. The owner's pasted Level 9 brief overrides the older 200–240 minimum for this level only (180–200 requested). Keep the warm sandstone/cream/crimson/turquoise/green palette, temple arch, layered cliffs, palms, camel tack/anatomy, meerkats, fennecs, tent/interior, oasis/waterfall, cacti, ropes, pottery, crates and bones. Other levels are unchanged. All nine levels are immediately available in solo/co-op.
- Author the geometry-free assembly/contact plan in `oasisPlan.ts` before changing its art factory. `covers` and `proofAfter` construct solvable routes; only audited real geometry gates player removals. Do not convert proof hints into arbitrary player locks. Side rebates in masonry, layered palm sheaths, tent fabric, knots and interlocking paving provide physical cover chains. The latest audit finds 32 initially visible heads and 126 non-upward fixing normals. Opening/progression targets remain approximate and path-dependent. Verified routes finish upper props before paving, then the three base fixings; the actual physical prerequisite graph protects the major structures from premature base removal. Never crowd heads to meet an exact count.
- Regenerate `node tools/audit_oasis.ts` after geometry/fixing edits, then check actual attachment/viewing paths, spacing, physical DAG, colour proofs, base supports and required integrations. Scope checks to changed boundaries; production build and lint remain skipped. The new `oasis:layout-1:casual-1` board is enabled through applied migration `20261122195849_add_oasis_casual_board.sql`; exact-count submission and account permissions are unchanged. Room protocol is 30: deploy matching Vercel and Render revisions. No new environment variables.

- Release 0.1.36 makes level cards horizontal on phones as well as larger screens, preserving touch swipes, scroll snap, smooth mouse settling, keyboard arrows and explicit Play/Resume actions. The custom assembly loader uses fixed-size screw artwork and a clipped progress rail instead of scaling the fill; interpolate stage estimates continuously, complete only after actual readiness, honour reduced motion and clean up cancelled animations.
- Co-op now assigns the left standard slot to seat P1 and the right to P2. The authoritative server rejects removal of the partner's current standard colour before inventory, scores or physics change; pinging that colour remains allowed. Other colours go into the shared waiting tray, which may automatically feed either player's replacement box. The leader's third lifeline box is shared. Seat numbers, rather than leadership, determine ownership across reconnects/replacements. While one seat is reconnecting the room stays paused; after departure or 30-second expiry, the sole player controls both standard slots. A new second seat restores the split. Find a Match remains leader-controlled and can help either player's box; identify its collector in the hint. Solo rules and level geometry are unchanged. Room protocol is 29: publish matching Vercel/Render revisions, with no new environment variables.

- Release 0.1.35 adds Arctic Expedition as Level 8: 150 screws / 150 removable assemblies, explicitly using the owner's 140–160 exception instead of the older 200–240 budget. Follow the supplied red/blue/white arctic reference, not the leftover construction-object wording: research hut/interior, raised lookout and weather instruments, open ice cave/crystals, penguin family/fisher, two seal families, gulls, sled, survey camera, fish crates, rope bridge, buoys and icy water. Use an octagonal shelf with clipped water sectors, grounded tower supports and opaque surfaces. Scenery is about 314k triangles (250k–350k target); screw/title geometry is additional. Preserve side/interior/underside fixings, natural covers and comfortable spacing. Rebuild `arcticAudit.ts` with `node tools/audit_arctic.ts` after edits; verify actual attachment/viewing paths, whole seeded solutions, Rapier, save/resume, graphics disposal, co-op and its real WebSocket transport. On-demand loading and existing abilities apply unchanged. All eight levels are immediately available in solo/co-op.
- Arctic uses stable ID `arctic`, layout 1 and an independent casual board `arctic:layout-1:casual-1`. Applied migration `20261121235223_add_arctic_casual_board.sql` permits 140–240 catalog budgets in whole triples; result submission still requires the exact selected board count. Historical scores, closed ranked foundation boards and prior saves are untouched. Room protocol is now 28; deploy both Vercel and Render. No new environment variables. The owner authorizes normal level verification again for this release, including browser/geometry checks and the regression suite, but explicitly skips production build and lint.
- Menu ordering lives in `CAMPAIGN_LEVELS`; retain stable IDs and layout versions when reordering. Display numbers derive from campaign order. Saves, completion badges, rooms and online boards use IDs, not displayed numbers. Do not rename IDs just to reorder the gallery.

- Release 0.1.34 fixes castle co-op transport: `server/commands.ts` derives accepted screw ID prefixes from `LEVEL_IDS` (cottage uses `screw-`). The former hardcoded list omitted `castle-`, causing select/ping/find commands to close the socket with 1008 and pause the partner. Keep validation at the WebSocket boundary covered by `tests/roomTransport.test.ts`: active-level parsing plus an actual two-client castle room with accepted removal, ping, Find a Match and clock response. Deploy the Render server fix as well as the Vercel UI; wire protocol stays 27 and no environment variables change. Shared co-op boxes remain shared; ownership is still future work, not part of this request.
- Co-op alone shows a small RTT indicator below the corner menu. Reuse 4.5-second clock probes, measure round trips with the monotonic browser clock, smooth the last three samples, and show checking/reconnecting for stale/missing/closed connections. This is latency to the room server, not Wi-Fi strength or a guarantee of rendering speed.
- Collection/transfer/loading screw recesses use centered SVG crosses, and collected caps fill their positioned sockets rather than relying on font sizing. Loader caps stay fixed while the recess turns around its own center. Main/home/level-play menu buttons have centered text without inline icons; retain icon-only launch/close/navigation buttons and gameplay ability icons.
- The solo loading overlay stays mounted across download, geometry, puzzle, warmup and camera phases. Use compositor transform interpolation, carry forward displayed progress across stages, and finish the bar only after real readiness. Estimates are stage-based, not byte percentages; respect reduced motion and cancel stale animations on exit. Co-op loaders also finish on actual readiness. For this update, use focused transport regression tests and a no-emit TypeScript check; the owner will perform browser/device checks. Do not rerun the full suite, production build, lint, screenshots or geometry measurements unnecessarily.

- Release 0.1.33 replaces the castle stress-test geometry with a balanced preset targeting approximately 250k–350k scenery triangles. Use 18 radial segments / 8 sphere rings, one rounded-box/extrusion bevel segment, 12 curve/arc steps and reduced tube/ring tessellation. Object details, dimensions, owners and fixing positions stay intact; regenerated clearance/exposure data is identical, so retain castle layout 1 and room protocol 27. The owner confirmed the former high-detail release ran smoothly on physical devices, but now prefers similar geometry budgets across levels. For this update the owner explicitly limited verification to attachment/visibility and spacing/obstruction checks, both passed; do not describe the target as a measured triangle count or rerun build, lint, screenshots, browser automation, geometry/buffer measurements or the full suite for this change.

- Release 0.1.32 adds Royal Castle Courtyard as the new Level 7, independent of retired Moonbase Odyssey: 225 screws / 222 removable owners on a regular hexagonal base. Preserve rich red/cream/blue/gold colours, the tall keep, arched gate/portcullis, drawbridge, surrounding walls, merchant stall, catapult and hay wagon. Use natural layers and varied mounting normals without crowding heads. Regenerate `castleAudit.ts` with `node tools/audit_castle.ts` after geometry/fixing edits. The original 64-segment stress-test preset is superseded by 0.1.33. The castle board migration `20261120235418_add_castle_casual_board.sql` is applied; there are seven active casual boards. Historical closed ranked boards and retired level identities remain untouched. Castle loads on selection and releases source/render/physics caches on exit like other levels.

- Visual release 0.1.26 grades procedural level surface colours with a cached sRGB saturation/contrast pass and more directional lighting; preserve neutral snow/porcelain, authored colour grouping and the screw palette. The shared screw cap/cross and optional readability rings/codes are 15% wider in local XY only. Shaft length, mounting depth, head height, fixing IDs and the authored 0.24 mechanical extraction envelope stay unchanged. One cottage door fixing and the two campsite oar fixings were spaced apart; all six levels retain the same obstruction graph and saved-move compatibility. Refresh all six static menu previews when changing this look.
- Release 0.1.30 implements the casual solo global leaderboard: Google at the finish, one best per account/current level-layout, public top ten plus own rank, first accepted screw through logical win, resumed accumulated time, menus count, both standard abilities permitted with use counts disclosed. Guest wins are not recorded as times or published; later login never claims an earlier guest finish. Stable run UUIDs survive save/resume; reset changes them. Account-bound outbox retries are immutable/idempotent; missing names wait for profile save; Google identity and expected account are checked server-side. Public rows omit emails/account IDs/run IDs; raw history has no browser grants. The additive casual_leaderboard migration is applied; historical ranked helpers and seven closed foundation boards remain separate. See docs/global-leaderboard.md.
- The `screw-it` Supabase project is connected and both foundation/hardening migrations are applied. Player account UI is wired at the root with a lazy SDK/dialog, Google sign-in, owner-only public nicknames and confirmed local sign-out. Release 0.1.27 removes new online-guest creation and the CAPTCHA widget from the player card. Ordinary local play needs no account; preserve existing online guest sessions and their Google-linking path, with no account deletion or hosted Auth changes. Google restores account/nickname and provides online results across devices; unfinished cross-device saves remain pending. The owner deferred email sign-in: do not show email inputs, code entry, resend or email-linking controls. SMTP/email templates are unnecessary for the current release. Retained email groundwork is inactive. See `docs/auth-setup.md` and `docs/auth-live-testing.md`. Auth callbacks initialise once before consuming codes; never await Supabase methods inside `onAuthStateChange`. Keep guest UUIDs during linking, reject/restore mismatched identities, and never silently merge existing accounts. Do not automatically create anonymous users on visits. On 2026-11-20 the live public Auth settings reported Google and anonymous enabled, local Turnstile configuration was present, and the production homepage returned 200; the owner subsequently confirmed ordinary play, Google/nickname, guest linking and local leaderboard acceptance on 0.1.23. Google now explicitly requests prompt=select_account for fresh sign-in and guest linking; map known callback error codes to friendly text without echoing provider descriptions. Unlinked guest users/profiles have no automatic expiry or cleanup; do not delete them without an explicit retention decision. Existing casual/co-op rules remain independent of accounts. All seven historical ranked boards remain closed. Casual public projections use guarded RPCs; never grant raw score access or import earlier browser-local history.
- Deployment reminder requested by the owner: whenever a change requires Vercel settings, explicitly name the variables in the final response. Account builds need `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; The legacy `VITE_TURNSTILE_SITE_KEY` is unused by the current Google-only player card; do not request it for this release. Keep existing `VITE_ROOM_SERVER` for co-op. Explain that `.env.local` is not uploaded by Git and changed Vite variables require a new Vercel build. Google/Turnstile secrets belong in Supabase, never `VITE_` values. Retain `.env.example` placeholders.

- Playable campaign: Christmas Cottage (Level 1), Lakeside Camp (Level 2), Route 66 Gas Stop (Level 3), Construction Crew (Level 4), Carnival Fairground (Level 5), Zoo Adventure Park (Level 6), Royal Castle Courtyard (Level 7), and Arctic Expedition (Level 8). Moonbase Odyssey and Titanic are retired. Cottage and camp have **240 screws each**; Route 66 has **216**, Construction Crew has **204**, Carnival Fairground has **240**, Zoo Adventure Park has **231**, Royal Castle Courtyard has **225**, Arctic Expedition has **150**. Standard levels retain the 200–240 range; Arctic explicitly uses 140–160, always whole triples. Archived sources/saves remain available to tools, but neither retired level can be selected or created on the room server.
- All eight campaign levels are immediately selectable in solo and co-op, with no completion gate. Loose objects begin their automatic poof exactly 1,000 ms after their last screw releases them; manual dismissal can still clear them sooner.
- Preserve all removable owners when reducing fixings. Keep meaningful cover chains, interior/edge/side/underside positions, and verified geometric viewing paths. Cottage opening: 23/240; campsite: 27/240.
- Reset confirms **Reset / Keep playing**, then starts a fresh round of the same level directly. Co-op reset is leader-only and waits for both scenes to become ready; old-round events are ignored.
- A separate exit icon confirms **Home / Level select / Keep playing**. Solo exits save progress; co-op exits leave the room and the remaining player can continue.
- Current-layout checkpoints use v2 keys for cottage, camp, construction, carnival and zoo, and v3 for Route 66 and Moonbase Odyssey. Retain previous clear records for completion badges; never replay old move IDs on the new layouts.
- Room layout/protocol version is 30. Publish matching frontend and room-server revisions together. No new environment variables are required for 0.1.37.
- The home screen has a responsive floating 3D title, three compressed level screenshots behind a dark crossfade overlay, readable system UI fonts, and the shared version at bottom center. Screenshots must not include the HUD or require loading level geometry. Loading uses an accessible screw animation/stage bar through download, puzzle creation, shader/physics warmup and camera arrival; reveal the ready scene gently and respect reduced motion. Casual solo uses ?level= to restore the same level/checkpoint on refresh and OAuth return; explicit Home/Level select clears the route. Future ranked refresh eligibility remains unchanged. Browser level modules export factories and are dynamically imported only after solo selection or a co-op level snapshot. Acquire a level lease before generating/reconstructing a game. Release it on exit/change; source geometry and merged render/obstruction/collider/bounds caches are evicted after deferred R3F unmount. Never import `game/allLevels.ts` in browser code: it is the synchronous Node server/audit/test fixture entry. Failed loads offer reload, and cancelled loads must release their late result.
- UI release 0.1.25 replaces pixel-built branding with locally bundled Helvetiker Bold extruded `Screw it!` geometry; keep its MAGENTA licence in source/deployed credits and retain responsive title fitting. The home canvas draws on demand and floats via a compositor animation, avoiding continuous WebGL work behind menus. A gear opens native Settings containing separate music/effects switches and free outlines/colour-code controls; keep help, local leaderboard, account and reset/exit discoverable outside it. The level picker uses lightweight preview metadata/images, horizontally centred cards on every device, with wheel/drag/touch/keyboard navigation, explicit Play/Resume actions, completion/best-time/save details and reduced-motion support. Browsing must not load model factories. Co-op standard box ownership is now implemented and authorised by release 0.1.36 above.
- UI release 0.1.27 uses only a Settings gear in the home corner, with Two-player game / How to play / Login (My account) / Leaderboard stacked below Start. Every in-level screen uses one hamburger opening a native modal Game menu with all actions; settings/help/accounts/local leaderboard open as child modals, and reset/exit close the menu before confirmation. Menus block scene input without pausing clocks. Exit confirmations keep Keep playing / Level select / Home in one column and explain device-local saves only for solo (co-op explains room departure). Level picker heading is centered and contains only Choose your world. Mouse drag/wheel settling uses an interruptible 320 ms easing while snap is disabled; touch retains native scrolling and reduced motion skips animation.
- UI release 0.1.28 replaces square match boxes with SVG triangular collection cases while retaining three DOM sockets for transfer endpoints, colour labels and box/lifeline animations. Game Menu is centered with no subtitle/close icon; all actions, including Keep playing, are 46px rows in one column. Exit/reset confirmations use columns and no decorative arrow. Background images are real 3840×2160 captures plus 2000×2600 portrait captures at WebP quality 94, selected with picture sources; render on demand and never upscale small captures. Christmas music is an original synthesized 60s lo-fi Silent Night arrangement, without lyrics/samples, with folded loop tails. The retired action is removed from rules, UI and room protocol; solo restore drops up to three legacy `peek` markers and preserves other progress. Ranked rules are v2; historical closed rules-1 cloud boards/migrations remain unchanged until ranked service rollout.
- UI release 0.1.29 restores the square coloured match cases and their original sockets/animations. The ability guide uses left/right zero with auto inline margins to center within the navbar; it contains only tips/uses, without its header or close control. Escape, outside tap, the Abilities toggle and ability use still dismiss it. Menu/home buttons use a fixed 23px icon at the left and label aligned right with 18px end padding. The home gallery’s third picture delay is corrected, and opacity windows never overlap. Music is one slow (64 BPM) synthesized Silent Night melody without bass, chords, drums, samples or echo; stop/disconnect old sources immediately and reject stale async starts on stop/disposal.
- UI release 0.1.30 centers a shared icon/label group in menu and home buttons, with a fixed icon rail, 10px gap and left-aligned labels. The leaderboard uses Online / This device tabs, current-level selection, per-result ability/resume details and loading/empty/error/pending states. Read public boards without forcing sign-in. SDK remains lazy until account activity, stored session or opening Online; browsing never loads level factories. Version 0.1.30 is shared by home and help.
- Release 0.1.31 retires the local device leaderboard and all new local time recording. Preserve solo checkpoint elapsed time, completion badges and account-bound pending upload storage. Read legacy cottage times only for old completion badges; do not append/display them. Home is the only leaderboard view with a level selector; all in-level menus, including co-op, are scoped to the current level. Solo victory embeds that level’s public board, refreshes after upload, highlights the account’s best result and distinguishes slower runs/outside-top-ten positions. Hide the completed gameplay HUD once solo victory appears; keep full 44px replay targets clear on phones/short landscapes, avoid poll flicker and stale account/level responses. No database or room protocol change is needed.
- Future co-op ownership is approved as a plan only: each player has one standard box, partner colours are reserved, other colours use the shared five free slots, and the leader-activated bonus box is shared. A remaining player must retain control of both standard boxes after departure. Do not implement ownership without a separate request; the casual leaderboard is implemented in 0.1.30.
- The bottom gaming navbar groups the screw counter, live timer, level, two ability buttons and co-op player counts/ping. Keep abilities visually raised and distinct. Its Abilities toggle opens a non-modal card upward with concise explanations; Escape, an outside tap, close or using an ability folds it away. Hidden content is inert; respect reduced motion. Keep the phone/short-screen bar compact, with at least 44px ability and ping targets. Matching boxes/free slots and the corner game controls stay above the scene.
- Each round has three Find a Match uses, separate from extra-box lifelines. Find a Match prioritizes the fullest active box, including the bonus box; spend only after a clear camera angle and live extraction have been verified. Use a gold/white pulse and pointer, an offscreen direction arrow, and an optional local 0.7s Show me flight. The player removes the screw; dragging cancels the flight immediately. A hint is a legal match, not a guarantee of a winning continuation.
- Co-op ability charges and hints are server-authoritative and leader-controlled; each player chooses whether to move their own camera. Preserve charges/hints on solo resume and co-op reconnect, and reset them with the round.
- Free device-local readability settings offer optional dual light/dark outlines and unique two-letter colour codes on resident screw heads and matching boxes. Labels/outlines must follow head animation, respect depth/occlusion and never change hit targets or rules. Defaults are off; do not require an ability charge.
- Prioritize natural spacing and comfortable picking over exact screw totals or a fixed opening-exposure percentage. Levels may differ in difficulty and initially visible heads. Remove redundant fixings rather than crowding them; keep the 200–240 range and whole color triples.
- Route 66 has 138 detachable owners. Follow the supplied warm desert gas-station scene, with natural covers and side/interior/underside fixings. Regenerate static clearance/exposure with `node tools/audit_desert.ts` after geometry or fixing edits. Tests compare this data against actual meshes and check complete viewing paths.
- At four waiting screws, pulse all five borders red from logical inventory; use static red for reduced motion. Show the current campaign level at the right of the bottom navbar, with co-op player totals beside the timer/counter.

- Construction Crew follows the supplied unfinished-building/crane/bulldozer diorama. It has 146 removable owners and 204 well-spaced screws. Regenerate its static clearance/exposure with `node tools/audit_construction.ts`; verify spacing, actual viewing paths, seeded winning routes, physics, solo resume and co-op. Its open-site color proof can switch to another accessible branch when the current branch cannot use an active color; older levels retain their generation inputs.

- Carnival Fairground follows the supplied pink/cream/gold/blue carnival reference. Its panorama/Ferris wheel uses twice the reference radius (3.2 vs 1.6), with separate gondola roofs, bodies, seats and bars. Preserve the open paths between the wheel, carousel, games and kiosks. It has 240 screws / 212 owners. Rebuild static clearance/exposure with `node tools/audit_carnival.ts` after mesh/fixing changes, and verify comfortable spacing, physical viewing paths, fresh seeded winning proofs, Rapier, solo saves and shared co-op. The gameplay title sits above the enlarged wheel; the title-menu camera and title position stay consistent with existing levels.

- Zoo Adventure Park follows the supplied warm stone/wood/green zoo reference, emphasizing an adult lion and cub, adult giraffe and calf, and three flamingos in separate habitats. It uses 231 screws across 220 removable owners. Curved animal surfaces use 24 by 12 sphere segments (20% more faces than the 20 by 12 baseline), with smooth normals; other levels keep their geometry. Preserve the animal silhouettes, open paths and natural cover chains. Rebuild clearance/exposure using `node tools/audit_zoo.ts` after edits. Verify comfortable spacing, actual attachment/viewing paths, animal layers, 30 varied winning seeds, all Rapier owners, solo saves/rankings and a complete co-op solve.

- Archived Moonbase Odyssey follows the supplied lavender/cream/orange/cyan lunar-base reference: red rocket and landing pad, planted greenhouse over a hidden lab, observatory/telescope, tall communications mast, concave radar dishes, blue solar arrays, six-wheel rover, cargo, craters and crystals. There are 225 screws / 225 owners, with one naturally placed fixing per assembly and varied inner/side/underside directions. The garden floor is also the lab's removable ceiling. Preserve the real reveal chain, spacious main-object layout and head spacing. Curved hardware uses 28×12 spheres versus the ordinary 20×12 baseline (40% more faces); rounded panels use three bevel segments. Glass remains solid for picking; dish materials render both faces. Regenerate `node tools/audit_space.ts` after mesh or fixing edits. Verify all physical viewing paths, 30 varied seeded wins, every Rapier assembly, solo saves/times, abilities and a complete shared co-op solve. `node tools/level_memory.ts` reports source/batched vertex bytes and triangle counts; these are not total browser/GPU/physics RAM. The crater rims have outward face winding; solid airlock leaves/jambs seal the curved habitat opening. Keep front-face rendering and closed-door ray coverage tests.

## 1. Project mission

Build a **small, fun, single-player 3D screw-removal puzzle that runs in a web browser**. Players orbit a house, select colored screws, fill two active matching boxes, and use five waiting slots for colors without an active box.

We are prototyping the *gameplay concept*, not reproducing any specific advertisement, game's copyrighted assets, branding, or exact rules.

**Current priority:** get a simple, working solo prototype running locally. Multiplayer is a possible **future phase**, not part of the MVP.

**Current playable level:**
- Runs in desktop Chrome from a local Vite development server.
- Shows an original low-poly 3D cottage.
- Shows a floating, geometric 3D "Screw Cottage" title and a colorful game HUD.
- Mobile-first portrait/landscape layout, with mouse orbit/wheel and touch orbit/pinch.
- Shows 264 fixed screw positions in twelve randomized colors, including distinct green and lime, with near-equal whole-triple quotas.
- Clicking a screw removes it and updates the game state.
- Has progress counters, two standard three-slot boxes, a lifeline box, and five waiting slots.
- Three screws complete an active matching box; waiting screws transfer automatically when their box appears.
- Selections stay live while animations play. The Christmas cottage has 134 removable assemblies, including twelve roof sections, twenty-four wall sections, forty original festive props, three attic ceiling panels, and seven room partitions with real doorways. The added red barriers and yard perimeter assembly have been removed.
- All screws are resident before Start, with shader warmup and an initial render behind a short loading spinner.
- Exposed screws are selectable immediately using individual geometry clearance, with a wiggle for blocked attempts.
- Desktop uses a spinning screwdriver cursor; the stopwatch appears after Start and starts on the first accepted screw.
- Has clear win, loss, and restart behavior, with a Reset / Quit arrow and camera flights between the title menu and house.
- `npm run build` succeeds.

Keep the initial implementation smaller than the feature list if necessary: prove 3D interaction first, then add gameplay rules.

## 2. Approved technology stack

| Area | Technology | Policy |
| --- | --- | --- |
| Language | **TypeScript** | Prefer strict typing; avoid `any` unless justified. |
| App UI | **React** | Functional components and hooks. |
| Dev/build | **Vite** | Use the React + TypeScript template. |
| 3D engine | **Three.js** | Underlying 3D library. |
| React 3D renderer | **@react-three/fiber** | Preferred way to author 3D scene components. |
| 3D utilities | **@react-three/drei** | Use `OrbitControls` and other helpers when helpful. |
| Styles | **Plain CSS** | No CSS framework needed for the prototype. |
| State | **React `useState` / `useReducer`** | No Redux/Zustand until complexity justifies it. |
| Packages | **npm** | Respect the existing lockfile; avoid mixing package managers. |
| Models | **Procedural meshes and local `.glb` assets** | Keep a source file and attribution for imported assets. |
| Hosting | **Static web deployment later** | No hosting required for local MVP. |

Development tools: current compatible **Node.js LTS**, npm, **VS Code** (or another editor), **Git**, and **Chrome DevTools**. Use versions compatible with the repository's current dependencies; do not pin random versions in this file.

**Not approved for the initial MVP without explicit owner request:** Unity, Unreal, a Node/Express backend, Colyseus, WebSockets, multiplayer, database, login/accounts, physics engines, Tailwind, Redux, Zustand, GSAP, analytics, payments, ads, or complex build infrastructure.

It is fine to suggest a dependency, but explain the benefit and ask before adding a substantial new one. Prefer the built-in APIs of React, R3F, Drei, and Three.js.

## 3. Core working principles for Codex

1. **Small steps, working software.** Implement only the current request/milestone. Keep the app runnable between changes.
2. **Inspect before editing.** Read the existing repository structure and `package.json`; do not assume a blank repo or overwrite unrelated work.
3. **Prefer the simplest implementation.** No premature abstractions, architecture, optimization, or extra features.
4. **Write understandable code.** The project owner is an experienced but currently rusty web developer. Explain non-obvious decisions in plain language.
5. **Keep 3D display separate from game rules.** Render the state; do not hide important puzzle behavior inside mesh components.
6. **Preserve future extensibility without building it now.** Game rules should be deterministic and largely pure; this helps eventual multiplayer.
7. **Avoid guessing mechanics from the reference ad.** Treat unclear puzzle behavior as an explicit prototype assumption and document it.
8. **No destructive actions without approval.** Do not delete project files, reset Git history, replace the app architecture, or introduce an unrelated template.
9. **Make changes that fit the request.** Do not refactor unrelated files or modify a lockfile unless dependencies change.
10. **Be candid about verification.** Never say code was tested, built, or viewed unless the relevant command/check actually succeeded.
11. **Update the displayed version.** Increment `GAME_VERSION` in `src/components/HelpDialog.tsx` for each shipped game update. Use the next patch version by default.

When asked for code changes: briefly state the plan, make the smallest useful change, run available validation, then summarize what changed, how to test it, and the next logical step. Ask a question only when an ambiguity materially blocks correct implementation.

## 4. Current game rules and product constraints

The owner's latest request supersedes earlier milestone examples and UI conventions.

- The hollow, two-story Christmas cottage has **264 screw positions** and twelve colors, including separate green and lime. Four colors have 24 screws each and eight have 21. Screw scale is **0.3953125**, 15% larger than the previous 0.34375. Positions, IDs, normals and ownership stay fixed across restarts. Future levels may use different counts, with whole triples per color. Preserve at least 3:1 shared-palette luminance contrast for brown/orange, purple/pink, royal blue/cyan, and black/light grey.
- `generatePuzzle(seed)` creates shuffled colors and 88 triple targets derived from level quotas. The template supplies quota units, not the interactive arrangement. Initial active colors are random and distinct. Multi-screw assemblies mix at least two fastener colors; small single-screw objects have one. Each starting color has only one or two initially exposed matches, requiring a reveal before either first triple. Follow complete assemblies/newly revealed branches when constructing a proof. Enforce the opening color cap during assignment and mix the first two owner fixings early to avoid generation failures near the endgame.
- Generate a valid accessible peel order, assign colors through a simulation of the two active boxes, then replay the complete solution through the actual rules. Never blindly shuffle into potentially unsolvable layouts. A new round uses a fresh crypto-generated seed; seeded generation remains reproducible and pure.
- Start with the centered, green block-letter **Start** control. No screw selection before Start. On loss, show centered red **You Lost** lettering, immediately reject further selections, and provide **Again** to generate a fresh round and return to Start. Victory may show a minimal end screen too.
- The visible HUD contains **two standard matching boxes, five free-slot circles, the removed/total counter, a small stopwatch after Start, a reset button, and separate music and effects controls**. The lifeline button shows remaining charges at bottom center. Place the counter above the stopwatch and group the round controls at top right. Keep the floating 3D title. Hide collection HUD at the title/during camera flights. Do not add instruction text, status messages, color labels, part progress, progress bars, or enclosing panels. Keep accessible labels without adding visible clutter.
- Two active boxes hold three screws each. An active-color screw goes only to its matching box. Other colors use the five waiting slots. Waiting triples do not clear until their box appears.
- Completing a box clears three screws and replaces it with the first queued color not active in the other slot. Transfer waiting screws automatically, resolve all resulting cascades before checking capacity, and leave exhausted slots empty near the end.
- Each round has three lifelines and can use one at a time. The third box prefers the first eligible queued color already in the waiting slots. It closes when it fills with three matching screws.
- Win when every screw and triple is cleared (264 screws / 88 triples here). Lose when all five waiting slots remain occupied after logical transfers. Neither terminal state accepts moves.
- **Selections stay live during animations.** `RunState.logical` reserves accepted moves immediately, including duplicates, box capacity, cascades, parts, and terminal states. `RunState.display` replays immutable snapshots in order. New clicks append jobs without restarting the active timer. Screws spin out concurrently, and camera orbit/zoom stays available while playing.
- Collection flights and box/slot animations remain readable and ordered. The visible removal counter follows accepted moves immediately. Animation backlogs may finish cosmetically after loss; they cannot change the logical outcome or accept more moves.
- Select any visible head with clear extraction space, regardless of which parts remain elsewhere on the same object/tile. Never use broad part dependencies to lock exposed screws. `obstructedBy` is derived from actual head/short spin-out volume checks; camera rays prevent selecting hidden heads, shafts, or tips. A visible head with obstructed extraction gives a brief normal-axis wiggle without changing inventory or starting the stopwatch.
- Start each part's fall when its last screw is accepted. Falls can overlap each other and the screw collection queue. During a fall, check all moving covers at their current world transforms. A newly exposed head can be selected once extraction is clear. The reducer accepts clearance only for active falls and ignores completion callbacks from a previous round.
- The level has **134 removable assemblies and 264 fasteners**. Small objects use one screw, wall/roof panels and most furniture two, and larger objects at most three. Only the fifteen large floor panels/tiles may use five. No other assembly exceeds three. Current distribution: 51 with one screw, 59 with two, 9 with three, 7 with four, and 8 with five. Every model `Piece` requires a removable owner; every owner requires fasteners and a valid pivot.
- Difficulty comes from natural physical layers. Roof lights cover snow fasteners; snow strips cover roof surfaces. Icicles and garlands obscure wreath fixings, and wreaths obscure window screws. Snowbanks cover platform/foundation screws. Candy canes, porch snow, gifts, a tree/star, Santa and interior presents add reveal chains. Roofs, ceilings, room partitions and floors conceal interior fixings. Exposed screws still work immediately—never add artificial locks to make the game harder.
- Do not add unrealistic cover objects to conceal screws. The red roof/facade barriers and yard perimeter assembly were rejected by the owner and are removed. Keep the original Christmas decorations. Use natural house geometry and strategic, varied fixings on interior wall faces, panel edges, jambs, corners and furniture sides. Outer wall panels have inward-facing or edge-mounted heads. Ground-floor edge heads sit behind walls. Corner timbers split by floor, and the ridge timbers detach with their roof panels. Roof panels have a surface and forward-facing edge fixing, sometimes obscured by the neighboring roof course.
- Seven removable interior partitions with actual doorways/baseboards/lintels separate upstairs rooms and downstairs kitchen/living/dining areas from the stair hall. Three attic ceiling panels remain beneath the roof. An audit over **80 orbit viewpoints** finds **24 exposed removable screws / 264 (9.1%)**. Keep the tested natural opening below ten percent and require reveals before either initial triple, while preserving a physically reachable winning route. `solutionAfter` is only the conservative solution-construction order, not a player lock. Source geometry and live fall transforms determine real obstruction.
- All screws must be resident from initial mount, including physically occluded and logically locked ones. Do not filter out hidden screws or animate them spawning when covers fall. Warm shaders and render the complete scene before marking the round ready and showing Start. Readiness callbacks carry a round ID so stale callbacks cannot unlock a reset round. A minimal loading spinner is allowed during this actual warmup.
- Reset / Quit and Again clear jobs, blockers, parts, screws, targets, counters, timer, and the Start gate, generate a fresh seeded layout, and fly to the fixed 3D title. Start flies to the default house view over 1.25s. Orbit/picking stay disabled at the menu and during flights; new play begins only on arrival. Flights can be interrupted by reset and restart from the current camera position. Arrival callbacks carry view/round IDs to reject stale completions. Job IDs remain unique across rounds so stale callbacks cannot alter a reset game.
- Show a minimal stopwatch at 00:00 after Start. Begin timing only on the first accepted removal; rejected/duplicate/blocked clicks and camera gestures do not start it. Freeze on logical win/loss immediately, before cosmetic animations end. Reset clears/hides it until Start. Use monotonic timestamps, without per-tick scene rerenders.
- Desktop fine-pointer layouts use an original screwdriver cursor with a quick 360° twist around its own longitudinal shaft on primary press, mimicking unscrewing. Keep the tip and pointing direction fixed; never orbit the whole tool around its tip. Retain the round handle silhouette while rotating its face/ribs and flat blade. Hide it for phone/coarse/touch input; keep it pointer-transparent. No power-ups, currency, persistence, server, multiplayer, or extra levels are requested. Scripted falls remain preferable to physics.

Current sources of truth: `src/game/types.ts`, `levels.ts`, `rules.ts`, `randomize.ts`, `src/animation/run.ts`, and `src/scene/houseModel.ts`. `createInitialState` is the lower-level rules/fixture constructor; interactive rounds must use the verified generator.

## 5. 3D and interaction conventions

- On phones and tablets, collapse the corner controls under a hamburger that transforms into a cross. Stagger the controls downward on opening and upward in reverse order on closing. Honor reduced-motion preferences and keep hidden controls out of touch and keyboard navigation.
- Use `<Canvas>` from React Three Fiber for the scene.
- Favor compact, roughly cube- or sphere-shaped level volumes that fit a phone screen comfortably. Preserve recognizable features when adapting long subjects like ships.
- Use Three.js `OrbitControls` with **`enableDamping={false}`** so motion stops immediately on release. Preserve tablet touch rotation tuning in `CameraRig.tsx`.
- Wheel zoom focuses on the cursor and pinch zoom focuses between the fingers. Right-drag on desktop and two-finger drag on touch move the camera sideways. Keep the target within 8 units of the house center.
- Allow full horizontal and vertical orbit. Wheel and pinch zoom use distances 6.9 to 30. Gradually return the target to the house center as the player zooms out to the starting overview distance.
- Use simple `boxGeometry`, `cylinderGeometry`, and `meshStandardMaterial` first. A clickable colored cylinder is acceptable as a temporary screw.
- Handle screw clicks on their meshes; stop event propagation when needed. Avoid treating an orbit drag as a screw click.
- Keep gameplay HUD elements (tray, counters, reset) in ordinary React/HTML/CSS. The decorative floating title uses original 3D letter meshes; no external font download is needed.
- Animate screw removal only after the basic state transition works. A lightweight animation with existing browser/render-loop APIs is enough; no animation library required.
- Avoid full physics simulation. Screw motion can be scripted; nothing needs accurate threads, torque, or collision physics.
- Avoid per-frame React state updates and unnecessary allocations in `useFrame`. Dispose of resources correctly when creating custom Three.js objects.
- Use the mobile-first portrait/landscape layout, dynamic viewport height, safe-area insets, and appropriate touch targets. Touch taps use 44 CSS-pixel head assistance with actual occlusion/front-face checks. Never enlarge picking through a wall or allow shafts/tips to select. Reject drag/pinch gestures; a small touch jitter allowance is intentional.
- Prioritize usability and correctness over visual polish at this stage.

### Imported model conventions

- Prefer licensed or original stylized low-poly models; track asset license/source.
- Export/load `.glb` with R3F/Drei/Three.js tooling.
- Keep interactable screws as separate objects or instances with stable IDs; do not make them impossible to pick because they are merged into the house mesh.
- Reuse materials and geometries. The Christmas model has 970 pieces including chest geometry, with procedural pieces batched into 315 render meshes plus three textured chest objects. Keep the 264 screws in three instanced meshes with independent head IDs and concurrent transforms. Preserve original convex pieces for clearance calculations; the named inner falling group maps their authored coordinates into the current pose. Never reset screw matrices on logical state changes.
- Test mobile performance before adding heavy shadows, post-processing, or high-resolution textures.

## 6. Project layout (grow into this; do not scaffold every file immediately)

```text
screw-puzzle/
├── AGENTS.md
├── public/
│   └── models/          # Later: licensed .glb files
├── src/
│   ├── components/
│   │   ├── GameScene.tsx # Later: 3D scene and camera
│   │   ├── Screw.tsx     # Later: screw visuals and interaction
│   │   └── GameUI.tsx    # Later: HUD, tray, restart
│   ├── game/
│   │   ├── types.ts     # Game-only types
│   │   ├── rules.ts     # Pure puzzle rules
│   │   └── levels.ts    # Level data
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
└── vite.config.ts
```

For the first steps, keeping code in `App.tsx` is acceptable. Split into the above files only when the code becomes harder to understand.

Naming conventions:
- React components: `PascalCase.tsx`.
- Functions and variables: `camelCase`.
- Types/interfaces: `PascalCase`.
- Constants: descriptive names; use `UPPER_SNAKE_CASE` for true module-level constants when useful.
- Keep game-specific logic in `src/game/` and presentational 3D/HTML code in `src/components/` once those folders exist.
- Prefer descriptive code over elaborate comments; comment *why*, not the obvious *what*.

## 7. Commands and validation

If the repository is empty, the approved bootstrap is:

```bash
npm create vite@latest screw-puzzle -- --template react-ts
cd screw-puzzle
npm install
npm install three @react-three/fiber @react-three/drei
npm install -D @types/three
npm run dev
```

If the repository already exists, **do not scaffold another app inside it**; use its existing scripts and dependencies.

Common scripts, when present:

```bash
npm run dev       # Local development
npm run build     # Production / TypeScript build check
npm run lint      # Only when package.json defines it
npm test          # Pure rules and level checks with Node's built-in runner
```

Verification expectations:
- For code changes, attempt `npm run build` and available lint/check commands.
- Test visually in the browser when browser access is available; otherwise give exact manual steps and do not pretend to have seen the output.
- Check that orbiting, clicking, matching, resetting, win/loss, and count displays agree.
- For game rule changes, test at least: valid removal, duplicate click, color triple, tray-full loss, victory, and reset.
- Add small automated tests for pure rule functions when the project is ready for them; do not install a large testing stack without reason.
- Report actual failures and their causes; do not hide failing checks.

## 8. Completed development history (current rules are in section 4)

### Milestone 1: Render and interact
- [x] React + TypeScript + Vite app runs.
- [x] Render a simple wooden-looking 3D board or block.
- [x] Add `OrbitControls` so the user can rotate and zoom.
- [x] Place nine colored screws on the object.
- [x] Click screws to remove them and update a counter.

### Milestone 2: Core screw feel
- [x] Improve the screw meshes enough to recognize them as screws.
- [x] Add a short spin-out/remove animation.
- [x] Prevent accidental double removal and clicks during camera drag.

### Milestone 3: Puzzle rules
- [x] Add the five-slot collection tray.
- [x] Clear matching groups of three.
- [x] Show cleared/progress counters.
- [x] Implement win, loss, and restart.
- [x] Separate pure game logic from rendering and verify edge cases.

### Milestone 4: Better scene
- [x] Replace the board with a simple licensed/original low-poly house.
- [x] Position screws on different house faces.
- [x] Tune camera, lighting, UI, and performance.

The cottage and seasonal props are original procedural geometry in `src/scene/houseModel.ts`, `christmas.ts` and `interiors.ts`; the upstairs treasure chest uses an attributed local GLB. Boxes, cylinders, cones, low-poly icosahedrons, and extruded star/gable outlines create the details. Each piece has a transform, color, and owner. The current level has 264 screws; source model details are batched by owner/color. DPR remains capped at 1.25 on phones/coarse pointers and 1.5 elsewhere, with simple lights and no real-time shadows/post-processing.

### Milestone 5: Refine the existing level (owner's revised scope)
- [x] Route matching screws directly into active boxes; reserve free slots for other colors.
- [x] Display two active boxes, replace completed boxes, and automatically transfer waiting screws.
- [x] Expand this house to 60 screws in four colors.
- [x] Reduce screw size by 75%.
- [x] Enable full orbit above/below/around the house and scroll zoom.
- [x] Verify routing, cascades, loss, restart, and a complete 60-screw solution with automated tests; check representative behavior in the browser.

More levels and deployment remain deferred. Mobile behavior is now in scope; browser-size checks and touch-geometry tests are implemented, while physical-device performance testing remains unverified. Continue refining this single level when the owner requests changes.

### Further refinement: animations, removable layers, and game UI
- [x] Animate scene-to-slot and scene-to-box collection, including landing pops.
- [x] Show completed triples before animating box exit, replacement, and sequential waiting-slot transfers.
- [x] Add seven scripted detachable objects, rule-enforced blockers, and the chimney-to-roof reveal chain.
- [x] Refresh the HUD, add part progress, and float an original geometric 3D title above the house.
- [x] Test layer dependencies, immutable event snapshots, ordered playback, reset, and a full layered win. Browser-check representative falls, transfers, and restart during flight.

**Do not automatically start the next milestone** unless the owner's request clearly includes it. Finish the requested step and report its state.

## 9. Two-player co-op

The Node.js room server uses WebSockets and holds the shared puzzle, matching boxes, waiting slots, lifelines and stopwatch. Each player controls their own camera. Both players can select screws, and only the leader can start, reset or spend a lifeline.

The leader selects any level when creating a room and can change it in the lobby. Invitations join that selected level regardless of the guest's local unlocks. The server stores the level in every snapshot and uses its screw template and physics world. Changing the level increments the round and waits for both scenes to finish loading before Start.

The campaign proceeds through Christmas Cottage and Lakeside Camp. Lakeside Camp has 240 screws and 197 removable assemblies. Its campsite combines terrain, tent, camper, picnic furniture, forest and lake. Keep its fixings varied across side faces, edges, interiors and undersides. Verify physical viewing paths alongside the color solution when changing layers.

An invite opens the second seat. Each tab stores its own seat token for refresh and reconnect. A disconnected seat is held for 30 seconds, pausing play and the stopwatch. Explicit departure or seat expiry lets the remaining player continue and transfers leadership if needed.

The server schedules each falling part 62.5 ms ahead and blocks dependent screws until the shared fall duration ends. A ping identifies a screw for the other player's camera. Rooms are temporary and run in one server process.

## 10. How to communicate with the owner

- Be patient, direct, and practical. Explain unfamiliar React/Three.js terms briefly when they matter.
- Prefer a short plan and incremental code changes over an enormous implementation in one turn.
- After making changes, say: **what changed**, **how to run/test it**, **what you actually verified**, and **one recommended next step**.
- If a requirement is not yet defined, use the simplest reversible assumption and clearly label it. Ask before making irreversible architectural or gameplay decisions.
- Treat the owner's direct instructions as the source of truth over the provisional design choices in this file.

## 11. Reference documentation

- Vite: https://vite.dev/guide/
- React: https://react.dev/
- Three.js: https://threejs.org/docs/
- React Three Fiber: https://r3f.docs.pmnd.rs/
- Drei: https://drei.docs.pmnd.rs/
- Codex repository instructions: https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex


### Current refinement: minimal HUD, live input, randomization, and a full house
- [x] Keep only boxes, free-slot circles, removal count, and the floating title; remove instruction panels and borders.
- [x] Accept new selections and camera input while previous animations play, with immediate logical reservations.
- [x] Add centered green Start and red loss lettering with a replay/reset route.
- [x] Build a hollow two-story house with 180 fixed screws, 25 removable parts, furniture, floor wings, and connected stairs.
- [x] Randomize colors and box targets per round, preserve balanced counts and mixed fasteners, and verify a complete solution before play.
- [x] Test rapid inputs, reset races, randomized solutions, inventory, layer visibility, and physical viewing paths; inspect the main flows in the browser.

### Current refinement: mobile input, resident screws, and complete dismantling
- [x] Increase screw size by ten percent and add occlusion-safe 44px touch assistance.
- [x] Adapt portrait, small-phone, and landscape layouts with safe areas and dynamic height.
- [x] Keep every screw resident, precompile shaders, and complete a render before showing Start.
- [x] Expand to 270 screws in six balanced colors, retaining verified solvable randomization.
- [x] Make the frame, ground floors, foundations, and nine large square platform tiles removable; require ownership for every model piece.
- [x] Cut real window/door openings and add corner/side fasteners.
- [x] Profile and batch resident screws to reduce full-scene draws from 1,057 to 250.
- [x] Verify nineteen tests, including 100 complete seeded solutions, opening geometry, tile ownership, touch occlusion, and readiness/reset races.

### Current refinement: individual clearance, screwdriver cursor, and solve timing
- [x] Replace blanket locks with per-head geometry clearance; keep generation order separate from player eligibility.
- [x] Allow exposed tile/jamb screws immediately, preserve hidden-head camera occlusion, and wiggle blocked attempts.
- [x] Check live falling-part transforms for early physical clearance, with reducer protection against stale exceptions.
- [x] Add a desktop-only screwdriver cursor and quick 360° click spin.
- [x] Add a stopwatch that appears after Start, begins on first accepted removal, freezes on terminal state, and resets on Again.
- [x] Validate twenty-five tests, including the four-exposed/two-covered tile regression, blocked feedback targeting, live clearance, and clock lifecycle.

### Current refinement: a layered Christmas cottage
- [x] Divide the roof into twelve independently fastened sections and the walls into twenty-four, retaining actual window/door openings.
- [x] Add forty removable festive assemblies, including snow, lights, wreaths, ribbons, candy canes, gifts, a tree/star, and fake Santa.
- [x] Expand to 450 screws in six balanced colors, with 113 complete removable owners.
- [x] Audit the opening across eighty camera positions; fifty initially exposed choices, below fifteen percent.
- [x] Verify 100 seeded winning layouts and clear viewing paths through eight complete solutions.
- [x] Batch 879 primitive pieces into 267 meshes, reducing the full scene from 884 to 272 draws while retaining accurate original-piece clearance.
- [x] Cover independent reveals, opening difficulty, and batched-versus-original occlusion with regression tests.

### Current refinement: immediate camera stop and eight colors
- [x] Disable orbit damping for immediate stopping on release.
- [x] Add brown and pink across screws, matching boxes, and waiting slots.
- [x] Preserve 450 positions and use near-equal whole-triple quotas across all eight colors.
- [x] Verify 100 eight-color winning layouts and explicit brown collection/pink-transfer coverage.

### Previous refinement: title transitions and superseded barrier design
- [x] Add physical roof/facade/yard covers and three removable attic ceiling panels; expand to 468 screws / 119 assemblies.
- [x] Reduce the orbit-wide opening to nine accessible heads and require an unlock before either initial triple can finish.
- [x] Separate chocolate brown/amber orange and deep violet/bright pink with tested luminance contrast.
- [x] Add a minimal Reset / Quit arrow, fresh-round cleanup, and interruptible title/house camera flights.
- [x] Keep instant-stop orbit and nonblocking collection animations during normal play.
- [x] Build/lint and 31 tests pass, including 100 seeded wins, eight physical viewing-path solutions, palette contrast, and delayed yard release. Browser checks cover desktop/portrait/landscape, reset cleanup, and interrupted camera flights; physical-device performance remains unmeasured.

### Current refinement: natural placement, fewer fixings and separate rooms
- [x] Remove the rejected red roof/facade barriers and yard perimeter; keep original Christmas props.
- [x] Reduce 468 screws to 261, enforcing one to three per ordinary assembly and at most five per large floor/tile.
- [x] Add light grey, cyan and black; deepen blue and verify contrast for similar pairs.
- [x] Move outer wall heads inside and use roof edges, furniture sides and varied corners.
- [x] Add seven removable room partitions with real doorways; retain three attic ceiling panels.
- [x] Verify 33 tests, 1,000 full seeded winning proofs, eight actual-geometry viewing paths and the natural 23-head opening.

### Current refinement: larger screws
- [x] Increase shared 3D screw scale by 25%, from 0.275 to 0.34375; rendering, picking, projection and clearance share that scale.
- [x] Raise four foundation edge fixings by 0.02 and one lower partition fixing by 0.03 to preserve extraction space for the larger heads.
- [x] Keep 261 screws / 123 assemblies and verify all 33 existing tests, including 100 seeded wins and eight complete physical viewing paths.

### Current refinement: imported chest
- [x] Preserve the original Sketchfab download. Credit JSlyin and CC BY 4.0 in the editable Blender file, the derivative GLB and the deployed asset credits.
- [x] Split the model at its existing seam into independent `chest`, `chest-lid` and `chest-lock` objects with their own materials, transforms and pivots. The lock uses one screw; the lid and body use two each. Lock and lid removal expose the body screws.
- [x] Keep the editable source in `art/treasure-chest.blend`. Use `tools/prepare_chest.py -- --export-edited` with Blender to update the game GLB and the matching collision triangles together.
- [x] Load the textured model before Start. Preserve the existing falling-part lifecycle and use actual chest geometry for selection, clearance and viewing-path checks.
- [x] Verify build/lint, 35 tests, 100 full seeded solutions and the browser chest detachment sequence.
