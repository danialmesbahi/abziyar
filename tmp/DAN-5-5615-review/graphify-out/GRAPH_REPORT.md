# Graph Report - dan5-web-revision  (2026-12-05)

## Corpus Check
- 195 files · ~86,153 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1327 nodes · 3053 edges · 84 communities (71 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 43 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d9249ac9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- model.ts
- sync.service.ts
- morning-round.tsx
- ref_react_native
- auth.controller.ts
- ref_vitest
- mobile/package.json
- dependencies
- ui/src/index.ts
- db/package.json
- auth.e2e.test.ts
- expo
- screens.tsx
- useAz
- sync.check.cjs
- population.ts
- sync/src/client.ts
- ui/package.json
- screens/verify.tsx
- ring
- AzText
- api/package.json
- package.json
- tokens/package.json
- auth.service.ts
- SyncService
- entities.ts
- protocol.ts
- k2-upgrade.check.cjs
- typed.test.ts
- devDependencies
- sync.e2e.test.ts
- sync/package.json
- session.tsx
- compilerOptions
- k2.check.cjs
- dependencies
- AuthController
- k2-preview.cjs
- sync-provider.tsx
- _layout.tsx
- record.ts
- domain/package.json
- k2-layout.check.cjs
- Offline sync
- view.test.ts
- ref_node_fs
- MemoryStore
- k2-audit.check.cjs
- devDependencies
- compilerOptions
- main.tsx
- Blur.web.tsx
- peerDependencies
- tasks
- scripts
- farm-data.web.ts
- mobile/tsconfig.json
- LocalStore
- gallery/tsconfig.json
- scripts
- DbModule
- HealthController
- db/tsconfig.json
- tokens/tsconfig.json
- scripts
- ui/tsconfig.json
- normal
- contrast.ts
- peerDependenciesMeta
- @abziyar/ui
- metro.config.js
- domain/tsconfig.json
- sync/tsconfig.json
- Run locally
- devDependencies
- tsdown
- env.d.ts
- dependencies
- exports
- react-native-web.d.ts

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 88 edges
2. `useAz()` - 84 edges
3. `MorningRound()` - 40 edges
4. `radius` - 28 edges
5. `Button()` - 26 edges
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

## Communities (84 total, 13 thin omitted)

### Community 0 - "model.ts"
Cohesion: 0.06
Nodes (44): Me, loadRound(), saveRound(), committed(), drafts(), key(), LegacyDraft, loadRound() (+36 more)

### Community 1 - "sync.service.ts"
Cohesion: 0.09
Nodes (42): DB, POOL, reasonFor(), requestHash(), SyncTable, TABLES, createDb(), createFarmWithOwner() (+34 more)

### Community 2 - "morning-round.tsx"
Cohesion: 0.11
Nodes (40): nextRemaining(), nowInFarm(), numberError(), previousLabel(), rangeLabel(), unusualQuestion(), validTime(), PondHeading() (+32 more)

### Community 3 - "ref_react_native"
Cohesion: 0.16
Nodes (17): Props, styles, noBrowserOutline, ColorName, colors, radius, shadows, size (+9 more)

### Community 4 - "auth.controller.ts"
Cohesion: 0.07
Nodes (12): Refresh, RequestCode, VerifyCode, Auth, AuthedRequest, AuthGuard, AccessClaims, TokenService (+4 more)

### Community 5 - "ref_vitest"
Cohesion: 0.07
Nodes (26): ProvidedContext, setup(), vitest, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), ProvidedContext (+18 more)

### Community 6 - "mobile/package.json"
Cohesion: 0.06
Nodes (35): @abziyar/domain, @abziyar/sync, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react (+27 more)

### Community 7 - "dependencies"
Cohesion: 0.06
Nodes (36): dependencies, @abziyar/domain, @abziyar/sync, @abziyar/tokens, @abziyar/ui, expo, expo-constants, expo-crypto (+28 more)

### Community 8 - "ui/src/index.ts"
Cohesion: 0.11
Nodes (28): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps (+20 more)

### Community 9 - "db/package.json"
Cohesion: 0.06
Nodes (30): dependencies, drizzle-orm, pg, devDependencies, drizzle-kit, tsx, @types/node, @types/pg (+22 more)

### Community 10 - "auth.e2e.test.ts"
Cohesion: 0.13
Nodes (14): AppModule, AuthModule, DevSmsSender, KavenegarSmsSender, SMS, SmsSender, AUTH, CONFIG (+6 more)

### Community 11 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 12 - "screens.tsx"
Cohesion: 0.22
Nodes (27): RoundLayout(), FarmHome(), HomeScreen(), roles, Phone(), Pond(), ReviewDialog(), Round() (+19 more)

### Community 13 - "useAz"
Cohesion: 0.14
Nodes (20): destinations, Props, duration, space, FRAME, INSETS, TABS, Switch() (+12 more)

### Community 14 - "sync.check.cjs"
Cohesion: 0.09
Nodes (16): dist, { execSync }, fs, http, out, path, server, types (+8 more)

### Community 15 - "population.ts"
Cohesion: 0.14
Nodes (20): Working in this repo, baseCount(), Biometry, CycleFacts, fcr(), Harvest, harvestCount(), IsoDate (+12 more)

### Community 16 - "sync/src/client.ts"
Cohesion: 0.16
Nodes (14): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+6 more)

### Community 17 - "ui/package.json"
Cohesion: 0.09
Nodes (22): description, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom (+14 more)

### Community 18 - "screens/verify.tsx"
Cohesion: 0.21
Nodes (15): Verify(), Logo(), OtpInput(), SignInScreen(), submit(), VerifyScreen(), resend(), verify() (+7 more)

### Community 19 - "ring"
Cohesion: 0.19
Nodes (13): AlertAction, AlertDialog(), AlertPanel(), Blur(), HAS_BLUR, SYSTEM_GLASS, GlassProps, ring() (+5 more)

### Community 20 - "AzText"
Cohesion: 0.19
Nodes (16): CriticalScreen(), AzText(), InlineWarning(), Progress(), Card(), CardProps, DataTable(), TableColumn (+8 more)

### Community 21 - "api/package.json"
Cohesion: 0.10
Nodes (19): @abziyar/domain, @abziyar/sync, drizzle-orm, pg, @types/node, @types/pg, vitest, zod (+11 more)

### Community 22 - "package.json"
Cohesion: 0.10
Nodes (19): devDependencies, turbo, typescript, engines, node, typescript, name, packageManager (+11 more)

### Community 23 - "tokens/package.json"
Cohesion: 0.10
Nodes (19): description, devDependencies, @types/node, vitest, exports, ./typed, @types/node, vitest (+11 more)

### Community 24 - "auth.service.ts"
Cohesion: 0.22
Nodes (9): AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken(), safeEqualHex(), sha256() (+1 more)

### Community 25 - "SyncService"
Cohesion: 0.21
Nodes (4): OpOutcome, SyncService, Tx, OpResult

### Community 26 - "entities.ts"
Cohesion: 0.11
Nodes (16): biometryFields, day, ENTITIES, feedingFields, id, legacyReading, measuredRow, mortalityFields (+8 more)

### Community 27 - "protocol.ts"
Cohesion: 0.11
Nodes (15): createData, updateData, createOp, deleteOp, instant, opBase, PROTOCOLS, protocolSupported() (+7 more)

### Community 28 - "k2-upgrade.check.cjs"
Cohesion: 0.12
Nodes (13): assert, day, { execFileSync }, fs, insert(), op, os, path (+5 more)

### Community 29 - "typed.test.ts"
Cohesion: 0.15
Nodes (13): here, render(), SOURCE, TARGET, easing, type, usage, version (+5 more)

### Community 30 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom, react-native (+9 more)

### Community 31 - "sync.e2e.test.ts"
Cohesion: 0.18
Nodes (10): create(), http(), pull(), push(), signIn(), RFC-9562, uuidv7(), uuidv7Time() (+2 more)

### Community 32 - "sync/package.json"
Cohesion: 0.12
Nodes (15): dependencies, zod, devDependencies, vitest, vitest, zod, main, name (+7 more)

### Community 33 - "session.tsx"
Cohesion: 0.23
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, api(), API_URL, ApiError (+3 more)

### Community 34 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 35 - "k2.check.cjs"
Cohesion: 0.16
Nodes (9): assert, closeSegment(), { execFileSync }, fs, openApp(), os, path, { preview } (+1 more)

### Community 36 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, @abziyar/db, @abziyar/domain, @abziyar/sync, drizzle-orm, jose, @nestjs/common, @nestjs/core (+5 more)

### Community 38 - "k2-preview.cjs"
Cohesion: 0.21
Nodes (11): accounts, farmIds, farms, fs, http, mime, path, preview() (+3 more)

### Community 39 - "sync-provider.tsx"
Cohesion: 0.26
Nodes (9): useFarmData(), nativeFarmStatus(), Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, useSync() (+1 more)

### Community 40 - "_layout.tsx"
Cohesion: 0.26
Nodes (8): RootLayout(), Routes(), useSession(), SyncProvider(), AccountQueries(), SyncProvider(), useAzFonts(), @tanstack/react-query

### Community 41 - "record.ts"
Cohesion: 0.31
Nodes (11): checked(), createOp(), deleteOp(), InvalidRecord, newId(), updateOp(), Pilot web and installed desktop PWA, The phone (+3 more)

### Community 42 - "domain/package.json"
Cohesion: 0.15
Nodes (12): devDependencies, vitest, vitest, main, name, private, scripts, test (+4 more)

### Community 43 - "k2-layout.check.cjs"
Cohesion: 0.17
Nodes (9): assert, baseline, [dist, directory], { execFileSync }, fs, path, { preview }, run() (+1 more)

### Community 44 - "Offline sync"
Cohesion: 0.17
Nodes (11): Change numbers, Epoch: server restored from backup, K2 oxygen and temperature rounds (DAN-6, protocol 1), Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull`, Push: `POST /sync/push` (+3 more)

### Community 45 - "view.test.ts"
Cohesion: 0.23
Nodes (7): OutboxStatus, QueuedOp, ServerRecord, create(), del(), opId(), update()

### Community 46 - "ref_node_fs"
Cohesion: 0.21
Nodes (5): from, here, ext, vite, @vitejs/plugin-react

### Community 48 - "k2-audit.check.cjs"
Cohesion: 0.20
Nodes (5): assert, { execFileSync }, fs, path, { preview }

### Community 49 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @nestjs/testing, supertest, tsdown, @types/express, @types/node, @types/pg, @types/supertest (+1 more)

### Community 50 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include, ../../tsconfig.base.json

### Community 51 - "main.tsx"
Cohesion: 0.25
Nodes (7): App(), css, faces, only, q, SCREENS, AzThemeProvider()

### Community 52 - "Blur.web.tsx"
Cohesion: 0.22
Nodes (3): TurboModuleRegistry, HAS_BLUR, SYSTEM_GLASS

### Community 53 - "peerDependencies"
Cohesion: 0.22
Nodes (9): peerDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-native, react-native-safe-area-context (+1 more)

### Community 54 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 55 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, android, ios, lint, preview:k2, start, typecheck, web

### Community 56 - "farm-data.web.ts"
Cohesion: 0.43
Nodes (7): fetchFarm(), isOnline(), subscribeOnline(), useFarmData(), apiTransport(), PROTOCOL_VERSION, viewRecords()

### Community 57 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 59 - "gallery/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, lib, types, extends, include, ../tsconfig.json

### Community 60 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

### Community 63 - "db/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 64 - "tokens/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 65 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 66 - "ui/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 67 - "normal"
Cohesion: 0.50
Nodes (5): http(), invite(), lastCode(), normal(), signIn()

### Community 68 - "contrast.ts"
Cohesion: 0.70
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 69 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, optional, peerDependenciesMeta, expo-font, @expo-google-fonts/vazirmatn

### Community 70 - "@abziyar/ui"
Cohesion: 0.40
Nodes (4): @abziyar/ui, Rules the components enforce, Use, Visual check

### Community 71 - "metro.config.js"
Cohesion: 0.50
Nodes (3): config, { getDefaultConfig }, expo

### Community 73 - "domain/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 74 - "sync/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 75 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

### Community 76 - "devDependencies"
Cohesion: 0.67
Nodes (3): devDependencies, @types/react, typescript

## Knowledge Gaps
- **79 isolated node(s):** `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync`, `@nestjs/platform-express`, `drizzle-orm` (+74 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 622 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vite` connect `ref_node_fs` to `ui/package.json`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **What connects `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync` to the rest of the system?**
  _79 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `model.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05755693581780538 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `mobile/package.json`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `sync.service.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08874912648497554 - nodes in this community are weakly interconnected._
- **Why does `expo-router` connect `screens/verify.tsx` to `_layout.tsx`, `mobile/package.json`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `morning-round.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10821256038647344 - nodes in this community are weakly interconnected._