# Working in this repo

- Product language is Persian (RTL). UI text: plain «ه» at word end, never «هٔ» or «ۀ». Numbers shown in Persian digits.
- Source of truth for screens: the final-UI HTML and design-system tokens (not Figma).
- Store dates as Gregorian ISO (`YYYY-MM-DD`, farm-local day) and timestamps as UTC; convert to the Persian calendar only in the UI.
- Database: the API connects only as `abziyar_app` (no BYPASSRLS). Every farm-scoped table gets `farm_id`, FORCE ROW LEVEL SECURITY, policies in a custom migration, and a cross-tenant test in `packages/db/test`. Never hard-delete farm records from the app.
- Schema changes: edit `packages/db/src/schema.ts`, run `pnpm --filter @abziyar/db generate`, put RLS/grants in a `--custom` migration. Never edit an applied migration.
- Grants: the app role gets UPDATE only on the columns a user may change (see migration 0003). A new table gets column-level UPDATE grants and a test that other columns are refused.
- Synced farm records follow docs/sync.md: id made on the phone, `version`, `seq` from `app.next_sync_seq`, tombstone deletes, never a hard delete. A new synced table goes in `TABLES` (API), `createData`/`updateData` (packages/sync) and the tests of both.
- Calculations live in `packages/domain` as pure functions with tests; anything that can be missing returns «قابل محاسبه نیست» (`notComputable`) instead of a guess, and carries a formula version.
- Expo: install packages with `npx expo install`, read the docs for the SDK in `apps/mobile/package.json`.
- Before pushing: `pnpm typecheck && pnpm test`. For changes to the web app, also export it and run the checks in `apps/mobile/e2e`.

## Checking a screen against the final design

Use the board ID, its device and its interaction notes in `product/design/final-ui/all-flows/final-ui-all.html` in the design workspace. Use the components and tokens from the project design system and the shared Expo implementation specified in `product/abziyar-architecture-plan.fa.md`. The older review export has different revisions of several boards.

Export the local Expo web app with `EXPO_PUBLIC_API_URL=/api`. With Playwright, Chromium and WebKit installed, run `pnpm design:gate <export-dir> <report-dir> [design-workspace]` before presenting the implementation. The default gate enumerates the 200 canonical board IDs across 47 flows. Every board needs a fresh pair of reference and app captures in both themes. A missing state, different displayed values, different image dimensions, changed pixel, or failed interaction blocks acceptance. Inspect `parity.json` for board-level results. Full web acceptance also requires an exercised assertion for each original numbered design note in both themes and runtime measurements for the motion paths on that board. The gate runs the motion suite against the same export in Chromium and WebKit with both motion preferences. Unmapped boards and missing measurements remain unverified. The visual, behavior and motion counts are separate. The browser clock and farm day use 6 Aban 1405 in Tehran. The prototype labels this day Tuesday, while the calendar gives Wednesday. Keep that copy discrepancy visible.

Use `pnpm design:check <export-dir> <report-dir> [design-workspace]` while implementing a subset. It checks reachable interactions and geometry and writes `scoped-parity.json`. It supplies no full-design acceptance. The comparison uses the app viewport bounded by the reference system bar and visible keyboard, with board annotations excluded. Reference pixels and application pixels are never scaled to match. Different displayed numbers are reported separately before attribution to styling. For an updated state, add its canonical ID, realistic fixture and interactions. Run the native keyboard, focus, motion, system-back and offline checks on the target platform before native acceptance.
