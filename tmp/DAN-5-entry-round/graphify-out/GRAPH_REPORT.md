# Graph Report - dan5-entry-round  (2026-12-05)

## Corpus Check
- 198 files · ~88,902 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1367 nodes · 3147 edges · 76 communities (66 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c4599abe`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- screens/verify.tsx
- morning-round.tsx
- api/package.json
- sync.service.ts
- ref_react_native
- screens.tsx
- protocol.ts
- auth.controller.ts
- dependencies
- app.module.ts
- mobile/package.json
- model.ts
- sync.e2e.test.ts
- ui/src/index.ts
- db/package.json
- expo
- auth.service.ts
- sync.check.cjs
- population.ts
- useAz
- SyncOp
- ref_vitest
- ui/package.json
- view.test.ts
- k2-retest.check.cjs
- SqliteStore
- AzText
- package.json
- tokens/package.json
- tokens/src/index.ts
- entities.ts
- typed.test.ts
- Sheet.tsx
- k2-upgrade.check.cjs
- devDependencies
- sync/package.json
- compilerOptions
- k2.check.cjs
- sqlite-store.ts
- AuthController
- k2-preview.cjs
- domain/package.json
- sync-provider.tsx
- ref_node_path
- entry-round.check.cjs
- k2-layout.check.cjs
- record.ts
- MemoryStore
- k2-audit.check.cjs
- compilerOptions
- Blur.web.tsx
- peerDependencies
- tasks
- scripts
- mobile/tsconfig.json
- LocalStore
- gallery/tsconfig.json
- db/tsconfig.json
- tokens/tsconfig.json
- scripts
- ui/tsconfig.json
- contrast.ts
- peerDependenciesMeta
- metro.config.js
- domain/tsconfig.json
- sync/tsconfig.json
- @abziyar/ui
- Run locally
- devDependencies
- env.d.ts
- dependencies
- exports
- react-native-web.d.ts

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 90 edges
2. `useAz()` - 84 edges
3. `MorningRound()` - 41 edges
4. `radius` - 28 edges
5. `Button()` - 28 edges
6. `ring()` - 26 edges
7. `faDigits()` - 24 edges
8. `SqliteStore` - 21 edges
9. `size` - 20 edges
10. `VerifyScreen()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `Protocol versions` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `The phone` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts

## Import Cycles
- None detected.

## Communities (76 total, 10 thin omitted)

### Community 0 - "screens/verify.tsx"
Cohesion: 0.06
Nodes (56): RootLayout(), Routes(), Verify(), Ctx, Session, SessionProvider(), State, Tokens (+48 more)

### Community 1 - "morning-round.tsx"
Cohesion: 0.09
Nodes (44): emptyEntry, Field, nextRemaining(), nowInFarm(), numberError(), previousLabel(), rangeLabel(), sameMeasurement() (+36 more)

### Community 2 - "api/package.json"
Cohesion: 0.04
Nodes (47): dependencies, @abziyar/db, @abziyar/domain, @abziyar/sync, drizzle-orm, jose, @nestjs/common, @nestjs/core (+39 more)

### Community 3 - "sync.service.ts"
Cohesion: 0.09
Nodes (39): reasonFor(), requestHash(), SyncTable, TABLES, createDb(), createFarmWithOwner(), nextSyncSeq(), pgConstraint() (+31 more)

### Community 4 - "ref_react_native"
Cohesion: 0.17
Nodes (18): Props, ColorName, colors, radius, shadows, size, Palette, ThemeName (+10 more)

### Community 5 - "screens.tsx"
Cohesion: 0.16
Nodes (34): destinations, Props, RoundLayout(), FarmHome(), HomeScreen(), roles, Phone(), Pond() (+26 more)

### Community 6 - "protocol.ts"
Cohesion: 0.10
Nodes (26): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+18 more)

### Community 7 - "auth.controller.ts"
Cohesion: 0.08
Nodes (12): Refresh, RequestCode, VerifyCode, Auth, AuthedRequest, AuthGuard, AccessClaims, TokenService (+4 more)

### Community 8 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, @abziyar/domain, @abziyar/sync, @abziyar/tokens, @abziyar/ui, expo, expo-constants, expo-crypto (+28 more)

### Community 9 - "app.module.ts"
Cohesion: 0.09
Nodes (10): AuthModule, CONFIG, DB, DbModule, POOL, HealthController, MeController, SyncModule (+2 more)

### Community 10 - "mobile/package.json"
Cohesion: 0.06
Nodes (34): @abziyar/domain, @abziyar/sync, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react (+26 more)

### Community 11 - "model.ts"
Cohesion: 0.11
Nodes (30): loadRound(), saveRound(), committed(), drafts(), key(), LegacyDraft, loadRound(), migrate() (+22 more)

### Community 12 - "sync.e2e.test.ts"
Cohesion: 0.11
Nodes (21): AppModule, DevSmsSender, KavenegarSmsSender, SMS, SmsSender, loadConfig(), schema, config (+13 more)

### Community 13 - "ui/src/index.ts"
Cohesion: 0.11
Nodes (27): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps (+19 more)

### Community 14 - "db/package.json"
Cohesion: 0.06
Nodes (30): dependencies, drizzle-orm, pg, devDependencies, drizzle-kit, tsx, @types/node, @types/pg (+22 more)

### Community 15 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 16 - "auth.service.ts"
Cohesion: 0.16
Nodes (13): AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken(), safeEqualHex(), sha256() (+5 more)

### Community 17 - "sync.check.cjs"
Cohesion: 0.09
Nodes (16): dist, { execSync }, fs, http, out, path, server, types (+8 more)

### Community 18 - "population.ts"
Cohesion: 0.14
Nodes (20): Working in this repo, baseCount(), Biometry, CycleFacts, fcr(), Harvest, harvestCount(), IsoDate (+12 more)

### Community 19 - "useAz"
Cohesion: 0.15
Nodes (15): FRAME, INSETS, TABS, TabBar(), tabBarBottom(), Blur(), HAS_BLUR, SYSTEM_GLASS (+7 more)

### Community 20 - "SyncOp"
Cohesion: 0.14
Nodes (8): OpOutcome, SyncService, Tx, OpResult, protocolSupported(), SyncOp, day, ids

### Community 21 - "ref_vitest"
Cohesion: 0.14
Nodes (10): ProvidedContext, setup(), vitest, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), ProvidedContext (+2 more)

### Community 22 - "ui/package.json"
Cohesion: 0.09
Nodes (22): description, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom (+14 more)

### Community 23 - "view.test.ts"
Cohesion: 0.11
Nodes (16): Change numbers, Epoch: server restored from backup, K2 oxygen and temperature rounds (DAN-6, protocol 1), Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull`, Push: `POST /sync/push` (+8 more)

### Community 24 - "k2-retest.check.cjs"
Cohesion: 0.13
Nodes (19): assert, baseline, cardAndFocus(), consent(), delayed(), [dist, output], failed(), fixture() (+11 more)

### Community 25 - "SqliteStore"
Cohesion: 0.19
Nodes (4): Me, Round, Scope, SqliteStore

### Community 26 - "AzText"
Cohesion: 0.21
Nodes (16): PondHeading(), Chip(), NumberConfirmation(), NumberField(), AlertAction, AlertDialog(), AlertPanel(), CriticalScreen() (+8 more)

### Community 27 - "package.json"
Cohesion: 0.10
Nodes (19): devDependencies, turbo, typescript, engines, node, typescript, name, packageManager (+11 more)

### Community 28 - "tokens/package.json"
Cohesion: 0.10
Nodes (19): description, devDependencies, @types/node, vitest, exports, ./typed, @types/node, vitest (+11 more)

### Community 29 - "tokens/src/index.ts"
Cohesion: 0.13
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 30 - "entities.ts"
Cohesion: 0.11
Nodes (17): biometryFields, day, ENTITIES, feedingFields, id, legacyReading, measuredRow, mortalityFields (+9 more)

### Community 31 - "typed.test.ts"
Cohesion: 0.14
Nodes (14): here, render(), SOURCE, TARGET, easing, space, type, usage (+6 more)

### Community 32 - "Sheet.tsx"
Cohesion: 0.20
Nodes (12): duration, useLayoutClass(), SheetProps, Progress(), Card(), CardProps, DataTable(), TableColumn (+4 more)

### Community 33 - "k2-upgrade.check.cjs"
Cohesion: 0.12
Nodes (13): assert, day, { execFileSync }, fs, insert(), op, os, path (+5 more)

### Community 34 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom, react-native (+9 more)

### Community 35 - "sync/package.json"
Cohesion: 0.12
Nodes (15): dependencies, zod, devDependencies, vitest, vitest, zod, main, name (+7 more)

### Community 36 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 37 - "k2.check.cjs"
Cohesion: 0.16
Nodes (9): assert, closeSegment(), { execFileSync }, fs, openApp(), os, path, { preview } (+1 more)

### Community 38 - "sqlite-store.ts"
Cohesion: 0.23
Nodes (8): localDb(), MIGRATIONS, OutboxStatus, entity, ServerRecord, ViewRecord, viewRecords(), expo-sqlite

### Community 40 - "k2-preview.cjs"
Cohesion: 0.21
Nodes (11): accounts, farmIds, farms, fs, http, mime, path, preview() (+3 more)

### Community 41 - "domain/package.json"
Cohesion: 0.15
Nodes (12): devDependencies, vitest, vitest, main, name, private, scripts, test (+4 more)

### Community 42 - "sync-provider.tsx"
Cohesion: 0.29
Nodes (8): useFarmData(), nativeFarmStatus(), Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, useSync()

### Community 43 - "ref_node_path"
Cohesion: 0.20
Nodes (5): from, here, ext, vite, @vitejs/plugin-react

### Community 44 - "entry-round.check.cjs"
Cohesion: 0.18
Nodes (7): assert, baseline, { chromium, webkit }, fs, journey(), path, [url, output]

### Community 45 - "k2-layout.check.cjs"
Cohesion: 0.18
Nodes (9): assert, baseline, [dist, directory], { execFileSync }, fs, path, { preview }, run() (+1 more)

### Community 46 - "record.ts"
Cohesion: 0.38
Nodes (10): checked(), createOp(), deleteOp(), InvalidRecord, newId(), updateOp(), Pilot web and installed desktop PWA, The phone (+2 more)

### Community 48 - "k2-audit.check.cjs"
Cohesion: 0.20
Nodes (5): assert, { execFileSync }, fs, path, { preview }

### Community 49 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include, ../../tsconfig.base.json

### Community 50 - "Blur.web.tsx"
Cohesion: 0.22
Nodes (3): TurboModuleRegistry, HAS_BLUR, SYSTEM_GLASS

### Community 51 - "peerDependencies"
Cohesion: 0.22
Nodes (9): peerDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-native, react-native-safe-area-context (+1 more)

### Community 52 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 53 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, android, ios, lint, preview:k2, start, typecheck, web

### Community 54 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 56 - "gallery/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, lib, types, extends, include, ../tsconfig.json

### Community 57 - "db/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 58 - "tokens/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 59 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 60 - "ui/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 62 - "contrast.ts"
Cohesion: 0.70
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 63 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, optional, peerDependenciesMeta, expo-font, @expo-google-fonts/vazirmatn

### Community 64 - "metro.config.js"
Cohesion: 0.50
Nodes (3): config, { getDefaultConfig }, expo

### Community 65 - "domain/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 66 - "sync/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 67 - "@abziyar/ui"
Cohesion: 0.50
Nodes (3): @abziyar/ui, Use, Visual check

### Community 68 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

### Community 69 - "devDependencies"
Cohesion: 0.67
Nodes (3): devDependencies, @types/react, typescript

## Knowledge Gaps
- **79 isolated node(s):** `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync`, `@nestjs/platform-express`, `drizzle-orm` (+74 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 641 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vite` connect `ref_node_path` to `ui/package.json`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `MorningRound()` (e.g. with `focusCell()` and `resume()`) actually correct?**
  _`MorningRound()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync` to the rest of the system?**
  _79 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `screens/verify.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.056150600454397924 - nodes in this community are weakly interconnected._
- **Why does `expo-router` connect `screens/verify.tsx` to `mobile/package.json`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `morning-round.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09411764705882353 - nodes in this community are weakly interconnected._
- **Why does `radius` connect `ref_react_native` to `screens/verify.tsx`, `morning-round.tsx`, `Sheet.tsx`, `screens.tsx`, `ui/src/index.ts`, `useAz`, `AzText`, `typed.test.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._