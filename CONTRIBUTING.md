# Working in this repo

- Product language is Persian (RTL). UI text: plain «ه» at word end, never «هٔ» or «ۀ». Numbers shown in Persian digits.
- Source of truth for screens: the final-UI HTML and design-system tokens (not Figma).
- Store dates as Gregorian ISO (`YYYY-MM-DD`, farm-local day) and timestamps as UTC; convert to the Persian calendar only in the UI.
- Database: the API connects only as `abziyar_app` (no BYPASSRLS). Every farm-scoped table gets `farm_id`, FORCE ROW LEVEL SECURITY, policies in a custom migration, and a cross-tenant test in `packages/db/test`. Never hard-delete farm records from the app.
- Schema changes: edit `packages/db/src/schema.ts`, run `pnpm --filter @abziyar/db generate`, put RLS/grants in a `--custom` migration. Never edit an applied migration.
- Calculations live in `packages/domain` as pure functions with tests; anything that can be missing returns «قابل محاسبه نیست» (`notComputable`) instead of a guess, and carries a formula version.
- Expo: install packages with `npx expo install`, read the docs for the SDK in `apps/mobile/package.json`.
- Before pushing: `pnpm typecheck && pnpm test`.
