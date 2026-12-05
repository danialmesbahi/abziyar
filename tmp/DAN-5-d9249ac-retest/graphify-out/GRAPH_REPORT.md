# Graph Report - dan5-web-revision  (2026-12-05)

## Corpus Check
- 196 files · ~87,790 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1352 nodes · 3105 edges · 79 communities (69 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2fc94685`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ui/src/index.ts
- morning-round.tsx
- api/package.json
- dependencies
- protocol.ts
- mobile/package.json
- auth.controller.ts
- sync.service.ts
- db/package.json
- sync.e2e.test.ts
- expo
- sync.check.cjs
- population.ts
- ui/package.json
- auth.service.ts
- k2-retest.check.cjs
- SqliteStore
- view.test.ts
- package.json
- tokens/package.json
- tokens/src/index.ts
- me.controller.ts
- _layout.tsx
- entities.ts
- k2-upgrade.check.cjs
- schema.ts
- devDependencies
- db/src/index.ts
- session.tsx
- farm-data.web.ts
- sync.test.ts
- sync/package.json
- compilerOptions
- k2.check.cjs
- auth.module.ts
- AuthController
- k2-preview.cjs
- draft-storage.web.ts
- domain/package.json
- SyncOp
- k2-layout.check.cjs
- typed.test.ts
- ref_node_path
- use-round.ts
- sync-provider.tsx
- record.ts
- MemoryStore
- k2-audit.check.cjs
- compilerOptions
- ref_vitest
- Blur.web.tsx
- peerDependencies
- tasks
- scripts
- mobile/tsconfig.json
- gallery/tsconfig.json
- DbModule
- uuidv7
- sqlite-store.ts
- db/tsconfig.json
- tokens/tsconfig.json
- scripts
- ui/tsconfig.json
- contrast.ts
- peerDependenciesMeta
- @abziyar/ui
- metro.config.js
- sync-provider.web.tsx
- domain/tsconfig.json
- sync/tsconfig.json
- Run locally
- devDependencies
- env.d.ts
- dependencies
- exports
- react-native-web.d.ts

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 88 edges
2. `useAz()` - 84 edges
3. `MorningRound()` - 41 edges
4. `radius` - 28 edges
5. `Button()` - 28 edges
6. `ring()` - 26 edges
7. `faDigits()` - 24 edges
8. `SqliteStore` - 21 edges
9. `size` - 20 edges
10. `Screen()` - 19 edges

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

## Communities (79 total, 10 thin omitted)

### Community 0 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (99): PondHeading(), Props, ColorName, colors, duration, easing, radius, shadows (+91 more)

### Community 1 - "morning-round.tsx"
Cohesion: 0.05
Nodes (100): Verify(), useSession(), Logo(), OtpInput(), Props, styles, destinations, Props (+92 more)

### Community 2 - "api/package.json"
Cohesion: 0.04
Nodes (47): dependencies, @abziyar/db, @abziyar/domain, @abziyar/sync, drizzle-orm, jose, @nestjs/common, @nestjs/core (+39 more)

### Community 3 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, @abziyar/domain, @abziyar/sync, @abziyar/tokens, @abziyar/ui, expo, expo-constants, expo-crypto (+28 more)

### Community 4 - "protocol.ts"
Cohesion: 0.10
Nodes (25): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+17 more)

### Community 5 - "mobile/package.json"
Cohesion: 0.06
Nodes (34): @abziyar/domain, @abziyar/sync, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react (+26 more)

### Community 6 - "auth.controller.ts"
Cohesion: 0.09
Nodes (10): Refresh, RequestCode, VerifyCode, Auth, AuthedRequest, AuthGuard, AccessClaims, ZodBody (+2 more)

### Community 7 - "sync.service.ts"
Cohesion: 0.12
Nodes (16): OpOutcome, reasonFor(), requestHash(), SyncService, SyncTable, TABLES, nextSyncSeq(), pgConstraint() (+8 more)

### Community 8 - "db/package.json"
Cohesion: 0.06
Nodes (30): dependencies, drizzle-orm, pg, devDependencies, drizzle-kit, tsx, @types/node, @types/pg (+22 more)

### Community 9 - "sync.e2e.test.ts"
Cohesion: 0.11
Nodes (20): AppModule, DevSmsSender, KavenegarSmsSender, SMS, SmsSender, loadConfig(), config, http() (+12 more)

### Community 10 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 11 - "sync.check.cjs"
Cohesion: 0.09
Nodes (16): dist, { execSync }, fs, http, out, path, server, types (+8 more)

### Community 12 - "population.ts"
Cohesion: 0.14
Nodes (20): Working in this repo, baseCount(), Biometry, CycleFacts, fcr(), Harvest, harvestCount(), IsoDate (+12 more)

### Community 13 - "ui/package.json"
Cohesion: 0.09
Nodes (22): description, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom (+14 more)

### Community 14 - "auth.service.ts"
Cohesion: 0.19
Nodes (10): AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken(), safeEqualHex(), sha256() (+2 more)

### Community 15 - "k2-retest.check.cjs"
Cohesion: 0.12
Nodes (19): assert, baseline, cardAndFocus(), consent(), delayed(), [dist, output], failed(), fixture() (+11 more)

### Community 16 - "SqliteStore"
Cohesion: 0.19
Nodes (4): Me, Round, Scope, SqliteStore

### Community 17 - "view.test.ts"
Cohesion: 0.12
Nodes (15): Change numbers, Epoch: server restored from backup, K2 oxygen and temperature rounds (DAN-6, protocol 1), Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull`, Push: `POST /sync/push` (+7 more)

### Community 18 - "package.json"
Cohesion: 0.10
Nodes (19): devDependencies, turbo, typescript, engines, node, typescript, name, packageManager (+11 more)

### Community 19 - "tokens/package.json"
Cohesion: 0.10
Nodes (19): description, devDependencies, @types/node, vitest, exports, ./typed, @types/node, vitest (+11 more)

### Community 20 - "tokens/src/index.ts"
Cohesion: 0.13
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 21 - "me.controller.ts"
Cohesion: 0.16
Nodes (6): DB, POOL, HealthController, MeController, Db, @nestjs/common

### Community 22 - "_layout.tsx"
Cohesion: 0.16
Nodes (12): RootLayout(), Routes(), SyncProvider(), App(), css, faces, only, q (+4 more)

### Community 23 - "entities.ts"
Cohesion: 0.11
Nodes (16): biometryFields, day, feedingFields, id, legacyReading, measuredRow, mortalityFields, OWNER_ONLY_CREATE (+8 more)

### Community 24 - "k2-upgrade.check.cjs"
Cohesion: 0.12
Nodes (13): assert, day, { execFileSync }, fs, insert(), op, os, path (+5 more)

### Community 25 - "schema.ts"
Cohesion: 0.17
Nodes (16): accounts, biometries, createdAt(), feedings, membershipRole, mortalities, otpChallenges, pondDayColumns() (+8 more)

### Community 26 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom, react-native (+9 more)

### Community 27 - "db/src/index.ts"
Cohesion: 0.23
Nodes (7): ProvidedContext, setup(), vitest, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase()

### Community 28 - "session.tsx"
Cohesion: 0.21
Nodes (12): Ctx, Session, SessionProvider(), State, Tokens, api(), API_URL, ApiError (+4 more)

### Community 29 - "farm-data.web.ts"
Cohesion: 0.20
Nodes (12): fetchFarm(), isOnline(), subscribeOnline(), useFarmData(), apiTransport(), OutboxStatus, entity, QueuedOp (+4 more)

### Community 30 - "sync.test.ts"
Cohesion: 0.17
Nodes (13): createDb(), createFarmWithOwner(), upsertUserByMobile(), farms, farmSync, memberships, pondCycles, ponds (+5 more)

### Community 31 - "sync/package.json"
Cohesion: 0.12
Nodes (15): dependencies, zod, devDependencies, vitest, vitest, zod, main, name (+7 more)

### Community 32 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 33 - "k2.check.cjs"
Cohesion: 0.16
Nodes (9): assert, closeSegment(), { execFileSync }, fs, openApp(), os, path, { preview } (+1 more)

### Community 34 - "auth.module.ts"
Cohesion: 0.26
Nodes (5): AuthModule, AUTH, CONFIG, schema, SyncModule

### Community 36 - "k2-preview.cjs"
Cohesion: 0.21
Nodes (11): accounts, farmIds, farms, fs, http, mime, path, preview() (+3 more)

### Community 37 - "draft-storage.web.ts"
Cohesion: 0.29
Nodes (11): committed(), drafts(), key(), LegacyDraft, loadRound(), migrate(), open(), readLegacy() (+3 more)

### Community 38 - "domain/package.json"
Cohesion: 0.15
Nodes (12): devDependencies, vitest, vitest, main, name, private, scripts, test (+4 more)

### Community 39 - "SyncOp"
Cohesion: 0.15
Nodes (5): LocalStore, protocolSupported(), SyncOp, day, ids

### Community 40 - "k2-layout.check.cjs"
Cohesion: 0.17
Nodes (9): assert, baseline, [dist, directory], { execFileSync }, fs, path, { preview }, run() (+1 more)

### Community 41 - "typed.test.ts"
Cohesion: 0.23
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 42 - "ref_node_path"
Cohesion: 0.20
Nodes (5): from, here, ext, vite, @vitejs/plugin-react

### Community 43 - "use-round.ts"
Cohesion: 0.38
Nodes (9): loadRound(), saveRound(), activePonds(), hasEntryInput(), hasRoundInput(), pondStatus(), previousReadings(), useRound() (+1 more)

### Community 44 - "sync-provider.tsx"
Cohesion: 0.31
Nodes (8): useFarmData(), nativeFarmStatus(), Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, useSync()

### Community 45 - "record.ts"
Cohesion: 0.38
Nodes (10): checked(), createOp(), deleteOp(), InvalidRecord, newId(), updateOp(), Pilot web and installed desktop PWA, The phone (+2 more)

### Community 47 - "k2-audit.check.cjs"
Cohesion: 0.20
Nodes (5): assert, { execFileSync }, fs, path, { preview }

### Community 48 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include, ../../tsconfig.base.json

### Community 49 - "ref_vitest"
Cohesion: 0.22
Nodes (3): ProvidedContext, setup(), vitest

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

### Community 55 - "gallery/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, lib, types, extends, include, ../tsconfig.json

### Community 57 - "uuidv7"
Cohesion: 0.47
Nodes (4): create(), RFC-9562, uuidv7(), uuidv7Time()

### Community 58 - "sqlite-store.ts"
Cohesion: 0.47
Nodes (3): localDb(), MIGRATIONS, expo-sqlite

### Community 59 - "db/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 60 - "tokens/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 61 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 62 - "ui/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 63 - "contrast.ts"
Cohesion: 0.70
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 64 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, optional, peerDependenciesMeta, expo-font, @expo-google-fonts/vazirmatn

### Community 65 - "@abziyar/ui"
Cohesion: 0.40
Nodes (4): @abziyar/ui, Rules the components enforce, Use, Visual check

### Community 66 - "metro.config.js"
Cohesion: 0.50
Nodes (3): config, { getDefaultConfig }, expo

### Community 67 - "sync-provider.web.tsx"
Cohesion: 0.67
Nodes (3): AccountQueries(), SyncProvider(), @tanstack/react-query

### Community 69 - "domain/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 70 - "sync/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 71 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

### Community 72 - "devDependencies"
Cohesion: 0.67
Nodes (3): devDependencies, @types/react, typescript

## Knowledge Gaps
- **79 isolated node(s):** `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync`, `@nestjs/platform-express`, `drizzle-orm` (+74 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vite` connect `ref_node_path` to `ui/package.json`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `MorningRound()` (e.g. with `focusCell()` and `resume()`) actually correct?**
  _`MorningRound()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync` to the rest of the system?**
  _79 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ui/src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06021261763680725 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `mobile/package.json`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `morning-round.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.050137741046831955 - nodes in this community are weakly interconnected._
- **Why does `expo-router` connect `morning-round.tsx` to `mobile/package.json`, `_layout.tsx`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._