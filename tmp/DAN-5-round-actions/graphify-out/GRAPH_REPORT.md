# Graph Report - dan5-round-actions  (2026-12-05)

## Corpus Check
- 200 files · ~90,951 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1388 nodes · 3206 edges · 73 communities (61 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 49 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d50b115e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ui/src/index.ts
- screens/verify.tsx
- MorningRound
- sync.service.ts
- api/package.json
- sync.e2e.test.ts
- auth.module.ts
- dependencies
- mobile/package.json
- db/package.json
- SyncService
- protocol.ts
- expo
- sqlite-store.ts
- auth.service.ts
- sync.check.cjs
- population.ts
- sync/src/client.ts
- ref_vitest
- ui/package.json
- round-actions.check.cjs
- k2-audit.check.cjs
- k2-retest.check.cjs
- package.json
- tokens/package.json
- tokens/src/index.ts
- k2-upgrade.check.cjs
- typed.test.ts
- devDependencies
- sync/package.json
- SyncOp
- compilerOptions
- k2.check.cjs
- k2-preview.cjs
- sync-provider.tsx
- draft-storage.web.ts
- record.ts
- domain/package.json
- Offline sync
- k2-layout.check.cjs
- MemoryStore
- compilerOptions
- Blur.web.tsx
- peerDependencies
- tasks
- scripts
- mobile/tsconfig.json
- farm-data.web.ts
- gallery/tsconfig.json
- HealthController
- db/tsconfig.json
- LocalStore
- tokens/tsconfig.json
- scripts
- ui/tsconfig.json
- MeController
- protocol.test.ts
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
1. `AzText()` - 92 edges
2. `useAz()` - 86 edges
3. `MorningRound()` - 49 edges
4. `Button()` - 30 edges
5. `radius` - 28 edges
6. `ring()` - 26 edges
7. `faDigits()` - 24 edges
8. `SqliteStore` - 21 edges
9. `size` - 20 edges
10. `Card()` - 19 edges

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

## Communities (73 total, 12 thin omitted)

### Community 0 - "ui/src/index.ts"
Cohesion: 0.05
Nodes (132): ReadingAlert(), destinations, Props, RoundLayout(), PondHeading(), Props, FarmHome(), HomeScreen() (+124 more)

### Community 1 - "screens/verify.tsx"
Cohesion: 0.06
Nodes (51): RootLayout(), Routes(), Verify(), Ctx, Session, SessionProvider(), State, Tokens (+43 more)

### Community 2 - "MorningRound"
Cohesion: 0.07
Nodes (59): loadRound(), saveRound(), activePonds(), CriticalReading, dailyTasks(), emptyEntry, emptyRound, Entry (+51 more)

### Community 3 - "sync.service.ts"
Cohesion: 0.09
Nodes (39): DB, POOL, reasonFor(), SyncTable, TABLES, createDb(), createFarmWithOwner(), Db (+31 more)

### Community 4 - "api/package.json"
Cohesion: 0.04
Nodes (47): dependencies, @abziyar/db, @abziyar/domain, @abziyar/sync, drizzle-orm, jose, @nestjs/common, @nestjs/core (+39 more)

### Community 5 - "sync.e2e.test.ts"
Cohesion: 0.08
Nodes (21): AppModule, AuthModule, CONFIG, loadConfig(), schema, DbModule, config, SyncModule (+13 more)

### Community 6 - "auth.module.ts"
Cohesion: 0.09
Nodes (17): AuthController, Refresh, RequestCode, VerifyCode, Auth, AuthedRequest, AuthGuard, DevSmsSender (+9 more)

### Community 7 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, @abziyar/domain, @abziyar/sync, @abziyar/tokens, @abziyar/ui, expo, expo-constants, expo-crypto (+28 more)

### Community 8 - "mobile/package.json"
Cohesion: 0.06
Nodes (34): @abziyar/domain, @abziyar/sync, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react (+26 more)

### Community 9 - "db/package.json"
Cohesion: 0.06
Nodes (30): dependencies, drizzle-orm, pg, devDependencies, drizzle-kit, tsx, @types/node, @types/pg (+22 more)

### Community 10 - "SyncService"
Cohesion: 0.10
Nodes (8): SyncController, OpOutcome, requestHash(), SyncService, Tx, withUser(), syncOps, OpResult

### Community 11 - "protocol.ts"
Cohesion: 0.07
Nodes (28): biometryFields, createData, day, ENTITIES, feedingFields, id, legacyReading, measuredRow (+20 more)

### Community 12 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 13 - "sqlite-store.ts"
Cohesion: 0.14
Nodes (8): Me, Round, Scope, localDb(), MIGRATIONS, localStore(), SqliteStore, expo-sqlite

### Community 14 - "auth.service.ts"
Cohesion: 0.14
Nodes (14): AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken(), safeEqualHex(), sha256() (+6 more)

### Community 15 - "sync.check.cjs"
Cohesion: 0.09
Nodes (16): dist, { execSync }, fs, http, out, path, server, types (+8 more)

### Community 16 - "population.ts"
Cohesion: 0.14
Nodes (20): Working in this repo, baseCount(), Biometry, CycleFacts, fcr(), Harvest, harvestCount(), IsoDate (+12 more)

### Community 17 - "sync/src/client.ts"
Cohesion: 0.16
Nodes (14): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+6 more)

### Community 18 - "ref_vitest"
Cohesion: 0.14
Nodes (10): ProvidedContext, setup(), vitest, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), ProvidedContext (+2 more)

### Community 19 - "ui/package.json"
Cohesion: 0.09
Nodes (22): description, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom (+14 more)

### Community 20 - "round-actions.check.cjs"
Cohesion: 0.10
Nodes (16): assert, baseline, { chromium, webkit }, fs, journey(), path, [url, output], sampleSchedule (+8 more)

### Community 21 - "k2-audit.check.cjs"
Cohesion: 0.10
Nodes (10): assert, { execFileSync }, fs, path, { preview }, from, here, ext (+2 more)

### Community 22 - "k2-retest.check.cjs"
Cohesion: 0.13
Nodes (19): assert, baseline, cardAndFocus(), consent(), delayed(), [dist, output], failed(), fixture() (+11 more)

### Community 23 - "package.json"
Cohesion: 0.10
Nodes (19): devDependencies, turbo, typescript, engines, node, typescript, name, packageManager (+11 more)

### Community 24 - "tokens/package.json"
Cohesion: 0.10
Nodes (19): description, devDependencies, @types/node, vitest, exports, ./typed, @types/node, vitest (+11 more)

### Community 25 - "tokens/src/index.ts"
Cohesion: 0.13
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 26 - "k2-upgrade.check.cjs"
Cohesion: 0.12
Nodes (13): assert, day, { execFileSync }, fs, insert(), op, os, path (+5 more)

### Community 27 - "typed.test.ts"
Cohesion: 0.15
Nodes (13): here, render(), SOURCE, TARGET, easing, type, usage, version (+5 more)

### Community 28 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom, react-native (+9 more)

### Community 29 - "sync/package.json"
Cohesion: 0.12
Nodes (15): dependencies, zod, devDependencies, vitest, vitest, zod, main, name (+7 more)

### Community 30 - "SyncOp"
Cohesion: 0.18
Nodes (9): OutboxStatus, SyncOp, QueuedOp, ServerRecord, create(), del(), opId(), update() (+1 more)

### Community 31 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 32 - "k2.check.cjs"
Cohesion: 0.16
Nodes (9): assert, closeSegment(), { execFileSync }, fs, openApp(), os, path, { preview } (+1 more)

### Community 33 - "k2-preview.cjs"
Cohesion: 0.21
Nodes (11): accounts, farmIds, farms, fs, http, mime, path, preview() (+3 more)

### Community 34 - "sync-provider.tsx"
Cohesion: 0.26
Nodes (9): useFarmData(), nativeFarmStatus(), Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, useSync() (+1 more)

### Community 35 - "draft-storage.web.ts"
Cohesion: 0.29
Nodes (11): committed(), drafts(), key(), LegacyDraft, loadRound(), migrate(), open(), readLegacy() (+3 more)

### Community 36 - "record.ts"
Cohesion: 0.31
Nodes (11): checked(), createOp(), deleteOp(), InvalidRecord, newId(), updateOp(), Pilot web and installed desktop PWA, The phone (+3 more)

### Community 37 - "domain/package.json"
Cohesion: 0.15
Nodes (12): devDependencies, vitest, vitest, main, name, private, scripts, test (+4 more)

### Community 38 - "Offline sync"
Cohesion: 0.17
Nodes (11): Change numbers, Epoch: server restored from backup, K2 oxygen and temperature rounds (DAN-6, protocol 1), Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull`, Push: `POST /sync/push` (+3 more)

### Community 39 - "k2-layout.check.cjs"
Cohesion: 0.18
Nodes (9): assert, baseline, [dist, directory], { execFileSync }, fs, path, { preview }, run() (+1 more)

### Community 42 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include, ../../tsconfig.base.json

### Community 43 - "Blur.web.tsx"
Cohesion: 0.22
Nodes (3): TurboModuleRegistry, HAS_BLUR, SYSTEM_GLASS

### Community 44 - "peerDependencies"
Cohesion: 0.22
Nodes (9): peerDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-native, react-native-safe-area-context (+1 more)

### Community 45 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 46 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, android, ios, lint, preview:k2, start, typecheck, web

### Community 47 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 48 - "farm-data.web.ts"
Cohesion: 0.52
Nodes (6): fetchFarm(), isOnline(), subscribeOnline(), useFarmData(), apiTransport(), viewRecords()

### Community 49 - "gallery/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, lib, types, extends, include, ../tsconfig.json

### Community 51 - "db/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 53 - "tokens/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 54 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 55 - "ui/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 58 - "protocol.test.ts"
Cohesion: 0.40
Nodes (3): protocolSupported(), day, ids

### Community 59 - "contrast.ts"
Cohesion: 0.70
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 60 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, optional, peerDependenciesMeta, expo-font, @expo-google-fonts/vazirmatn

### Community 61 - "metro.config.js"
Cohesion: 0.50
Nodes (3): config, { getDefaultConfig }, expo

### Community 62 - "domain/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 63 - "sync/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 64 - "@abziyar/ui"
Cohesion: 0.50
Nodes (3): @abziyar/ui, Use, Visual check

### Community 65 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

### Community 66 - "devDependencies"
Cohesion: 0.67
Nodes (3): devDependencies, @types/react, typescript

## Knowledge Gaps
- **79 isolated node(s):** `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync`, `@nestjs/platform-express`, `drizzle-orm` (+74 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 653 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `mobile/package.json`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `MorningRound()` (e.g. with `focusCell()` and `resume()`) actually correct?**
  _`MorningRound()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync` to the rest of the system?**
  _79 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ui/src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052798663324979116 - nodes in this community are weakly interconnected._
- **Why does `vite` connect `k2-audit.check.cjs` to `ui/package.json`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `screens/verify.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05974124809741248 - nodes in this community are weakly interconnected._
- **Why does `expo-router` connect `screens/verify.tsx` to `mobile/package.json`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._