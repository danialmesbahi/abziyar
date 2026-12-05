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

From this repository, export the Expo web app with `EXPO_PUBLIC_API_URL=/api`. With Playwright and its Chromium binary installed, run `node apps/mobile/e2e/design-reference.check.cjs <export-dir> <report-dir> [design-workspace]`. The report links every board to its flow and places reference and implementation screenshots beside one another for the covered states in day and night. Add the affected board and its real interactions to the check when extending a flow. Check native keyboard, focus, system back and offline behavior on the target platform. Keep visible copy and geometry discrepancies open until verified against the board.
