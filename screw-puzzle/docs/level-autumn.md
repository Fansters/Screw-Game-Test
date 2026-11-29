# Autumn Countryside — Medium Level 5

Stable world `autumn`, layout 1, release 0.1.48. Available in solo and co-op; existing world identities and difficulty-local numbers are preserved.

The reference sets the farm composition: a red gambrel barn with cream trim, cupola/weathercock and dormer; stone windmill with four cloth sails and balcony; cream silo and ladder; red tractor with individually removable wheels, engine, hood and cab; timber lean-to; hay, sacks and barrels; scarecrow and harvest beds; pumpkins, produce, lamps and a front farm gate. Orange/gold/rust crowns, lobed maple leaves, grass, flowers, mushrooms and rounded path stones fill the island. Decorative meshes belong to larger screwed assemblies.

## Measured design

| Measure | Autumn |
|---|---:|
| Screw budget | 180 (Medium target 165–189) |
| Removable assemblies | 122 |
| Decorative pieces | 3,774 |
| Scenery triangles | 346,936 (target 250k–350k) |
| Initially orbit-visible heads | 54 / 180 = 30% (target ~20–30%) |
| Initially clear short extraction paths | 91 |
| Physical extraction depth | 0–5, including buried foundations |
| Screw colours | 12, whole triples |

Visibility and short extraction clearance measure different things: a head can have room to unscrew while still requiring the roof/door to be removed before the player can see it. The typical 2–4 cover-layer goal describes the interior reveal routes, not every exposed sail or fence. The JSON report preserves the complete physical depth distribution rather than hiding exposed decorative owners.

`autumnPlan.ts` contains geometry-free assembly/mount intent. `autumnModel.ts` builds shared geometry and projects the heads onto actual pieces; no floating pads are invented. `audit_autumn.ts` measures real cover relationships, rejects cycles and checks geometry before overwriting `autumnAudit.ts` and `autumn-difficulty.json`. Colour generation uses conservative roof/loft ordering only for constructing a viewable winning proof. Those `solutionAfter` hints never impose player-facing locks or distant false extraction blockers.

## Focused verification

- Twelve fresh seeded winning routes, distinct randomized puzzles, no lifelines and planned tray peak at most two. This proves available winning routes, not that every arbitrary move wins.
- Exact attachment, exposed-head spacing, real obstruction cache and clear viewing paths at every step of a complete solution.
- All 122 Rapier owners release and start their poof after one second; solo checkpoint replay restores.
- Lazy loading releases source/merged graphics and rebuilding reproduces the template.
- Complete co-op solve with reserved boxes, reconnect and same-room ready-up; real WebSocket guests remove/ping without disconnecting.
- PostgreSQL tests verify the 180-screw board, invalid counts, public reads and account-only cloud progress. Live additive catalog migration is applied, with an empty public board confirmed. No fake live users/results were created.
- No-emit TypeScript; desktop scene inspection/preview and phone touch collection; rapid difficulty changes retain the liquid control with zero background-wash elements. Production build/lint and unchanged-world geometry audits were skipped.

The preview is a real scene capture in `public/images/levels/autumn.jpg`. Publish matching frontend/Render revisions for protocol 38; no new environment variables. Physical-device performance and a real signed-in finish remain owner acceptance checks.

## Existing database advisories

The catalog-only migration changes no permissions. Existing advisories remain: deliberately inaccessible raw history tables ([RLS without raw policies](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)), legacy own-profile anonymous policies ([policy advisory](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0012_auth_allow_anonymous_sign_ins)), and password protection for the unused password flow ([password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)).
