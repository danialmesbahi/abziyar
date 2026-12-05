# Graph Report - mobile  (2026-12-03)

## Corpus Check
- 173 files · ~68,443 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 1210 nodes · 2688 edges · 65 communities (53 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e0141448`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ui/src/index.ts
- sync-provider.tsx
- api/package.json
- mobile/package.json
- sync.e2e.test.ts
- morning-round.tsx
- dependencies
- auth.controller.ts
- screens/verify.tsx
- db/package.json
- sync.test.ts
- expo
- auth.service.ts
- sync.check.cjs
- population.ts
- ui/package.json
- record.ts
- package.json
- tokens/package.json
- tokens/src/index.ts
- ref_vitest
- client.test.ts
- SyncService
- schema.ts
- devDependencies
- SyncOp
- sync/package.json
- protocol.ts
- entities.ts
- compilerOptions
- k2-preview.cjs
- AuthController
- k2.check.cjs
- domain/package.json
- sync.service.ts
- sync.mjs
- MemoryStore
- typed.test.ts
- compilerOptions
- Blur.web.tsx
- peerDependencies
- tasks
- mobile/tsconfig.json
- typed.generated.ts
- gallery/tsconfig.json
- DbModule
- HealthController
- db/tsconfig.json
- LocalStore
- tokens/tsconfig.json
- scripts
- ui/tsconfig.json
- MeController
- contrast.ts
- peerDependenciesMeta
- @abziyar/ui
- domain/tsconfig.json
- sync/tsconfig.json
- Run locally
- env.d.ts
- dependencies
- exports
- react-native-web.d.ts

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 74 edges
2. `useAz()` - 73 edges
3. `MorningRound()` - 30 edges
4. `radius` - 25 edges
5. `ring()` - 23 edges
6. `Button()` - 22 edges
7. `SqliteStore` - 21 edges
8. `Screen()` - 19 edges
9. `size` - 17 edges
10. `faDigits()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Protocol versions` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts

## Import Cycles
- None detected.

## Communities (65 total, 12 thin omitted)

### Community 0 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (116): FarmHome(), HomeScreen(), roles, ColorName, colors, duration, radius, shadows (+108 more)

### Community 1 - "sync-provider.tsx"
Cohesion: 0.06
Nodes (37): RootLayout(), Routes(), Ctx, Me, Session, SessionProvider(), State, Tokens (+29 more)

### Community 2 - "api/package.json"
Cohesion: 0.04
Nodes (47): dependencies, @abziyar/db, @abziyar/domain, @abziyar/sync, drizzle-orm, jose, @nestjs/common, @nestjs/core (+39 more)

### Community 3 - "mobile/package.json"
Cohesion: 0.04
Nodes (47): config, { getDefaultConfig }, devDependencies, @types/react, typescript, @abziyar/domain, @abziyar/sync, @abziyar/tokens (+39 more)

### Community 4 - "sync.e2e.test.ts"
Cohesion: 0.09
Nodes (26): AppModule, AuthModule, DevSmsSender, KavenegarSmsSender, SMS, SmsSender, AUTH, CONFIG (+18 more)

### Community 5 - "morning-round.tsx"
Cohesion: 0.11
Nodes (39): activePonds(), emptyEntry, emptyRound, Entry, farmClock, Field, Metric, metrics (+31 more)

### Community 6 - "dependencies"
Cohesion: 0.06
Nodes (35): dependencies, @abziyar/domain, @abziyar/sync, @abziyar/tokens, @abziyar/ui, expo, expo-constants, expo-crypto (+27 more)

### Community 7 - "auth.controller.ts"
Cohesion: 0.09
Nodes (10): Refresh, RequestCode, VerifyCode, Auth, AuthedRequest, AuthGuard, AccessClaims, ZodBody (+2 more)

### Community 8 - "screens/verify.tsx"
Cohesion: 0.14
Nodes (21): Verify(), Logo(), OtpInput(), Props, styles, SignInScreen(), submit(), VerifyScreen() (+13 more)

### Community 9 - "db/package.json"
Cohesion: 0.06
Nodes (30): dependencies, drizzle-orm, pg, devDependencies, drizzle-kit, tsx, @types/node, @types/pg (+22 more)

### Community 10 - "sync.test.ts"
Cohesion: 0.15
Nodes (19): DB, POOL, createDb(), createFarmWithOwner(), Db, nextSyncSeq(), upsertUserByMobile(), withUser() (+11 more)

### Community 11 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 12 - "auth.service.ts"
Cohesion: 0.14
Nodes (14): AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken(), safeEqualHex(), sha256() (+6 more)

### Community 13 - "sync.check.cjs"
Cohesion: 0.09
Nodes (16): dist, { execSync }, fs, http, out, path, server, types (+8 more)

### Community 14 - "population.ts"
Cohesion: 0.14
Nodes (20): Working in this repo, baseCount(), Biometry, CycleFacts, fcr(), Harvest, harvestCount(), IsoDate (+12 more)

### Community 15 - "ui/package.json"
Cohesion: 0.09
Nodes (22): description, @abziyar/tokens, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom (+14 more)

### Community 16 - "record.ts"
Cohesion: 0.16
Nodes (18): checked(), createOp(), deleteOp(), InvalidRecord, newId(), updateOp(), Change numbers, Epoch: server restored from backup (+10 more)

### Community 17 - "package.json"
Cohesion: 0.10
Nodes (19): devDependencies, turbo, typescript, engines, node, typescript, name, packageManager (+11 more)

### Community 18 - "tokens/package.json"
Cohesion: 0.10
Nodes (19): description, devDependencies, @types/node, vitest, exports, ./typed, @types/node, vitest (+11 more)

### Community 19 - "tokens/src/index.ts"
Cohesion: 0.13
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 20 - "ref_vitest"
Cohesion: 0.16
Nodes (8): ProvidedContext, setup(), vitest, bootstrap(), createTestDatabase(), ProvidedContext, setup(), vitest

### Community 21 - "client.test.ts"
Cohesion: 0.20
Nodes (10): apiTransport(), Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse (+2 more)

### Community 22 - "SyncService"
Cohesion: 0.21
Nodes (4): OpOutcome, SyncService, Tx, OpResult

### Community 23 - "schema.ts"
Cohesion: 0.16
Nodes (17): accounts, biometries, createdAt(), feedings, membershipRole, mortalities, otpChallenges, pondDayColumns() (+9 more)

### Community 24 - "devDependencies"
Cohesion: 0.12
Nodes (17): devDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-dom, react-native (+9 more)

### Community 25 - "SyncOp"
Cohesion: 0.17
Nodes (10): Push: `POST /sync/push`, OutboxStatus, SyncOp, QueuedOp, ServerRecord, applied(), create(), del() (+2 more)

### Community 26 - "sync/package.json"
Cohesion: 0.12
Nodes (15): dependencies, zod, devDependencies, vitest, vitest, zod, main, name (+7 more)

### Community 27 - "protocol.ts"
Cohesion: 0.15
Nodes (14): Entry, LocalRecord, SyncReport, createOp, deleteOp, MAX_CHANGES_PER_PULL, MAX_OPS_PER_PUSH, opBase (+6 more)

### Community 28 - "entities.ts"
Cohesion: 0.13
Nodes (13): biometryFields, createData, day, ENTITIES, feedingFields, id, mortalityFields, OWNER_ONLY_CREATE (+5 more)

### Community 29 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 30 - "k2-preview.cjs"
Cohesion: 0.19
Nodes (11): accounts, farmIds, farms, fs, http, mime, path, preview() (+3 more)

### Community 32 - "k2.check.cjs"
Cohesion: 0.17
Nodes (7): assert, closeSegment(), { execFileSync }, fs, os, path, { preview }

### Community 33 - "domain/package.json"
Cohesion: 0.15
Nodes (12): devDependencies, vitest, vitest, main, name, private, scripts, test (+4 more)

### Community 34 - "sync.service.ts"
Cohesion: 0.21
Nodes (9): reasonFor(), SyncTable, TABLES, pgConstraint(), pgErrorCode(), pgErrorMessage(), protocolSupported(), day (+1 more)

### Community 35 - "sync.mjs"
Cohesion: 0.21
Nodes (5): from, here, ext, vite, @vitejs/plugin-react

### Community 37 - "typed.test.ts"
Cohesion: 0.27
Nodes (8): here, render(), SOURCE, TARGET, EDGE, json, TEXT, themes

### Community 38 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include, ../../tsconfig.base.json

### Community 39 - "Blur.web.tsx"
Cohesion: 0.22
Nodes (3): TurboModuleRegistry, HAS_BLUR, SYSTEM_GLASS

### Community 40 - "peerDependencies"
Cohesion: 0.22
Nodes (9): peerDependencies, expo-font, expo-glass-effect, @expo-google-fonts/vazirmatn, phosphor-react-native, react, react-native, react-native-safe-area-context (+1 more)

### Community 41 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 42 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 43 - "typed.generated.ts"
Cohesion: 0.29
Nodes (6): easing, space, type, usage, version, zIndex

### Community 44 - "gallery/tsconfig.json"
Cohesion: 0.29
Nodes (6): compilerOptions, lib, types, extends, include, ../tsconfig.json

### Community 47 - "db/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 49 - "tokens/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 50 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 51 - "ui/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, types, extends, include, ../../tsconfig.base.json

### Community 53 - "contrast.ts"
Cohesion: 0.70
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 54 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, optional, peerDependenciesMeta, expo-font, @expo-google-fonts/vazirmatn

### Community 55 - "@abziyar/ui"
Cohesion: 0.40
Nodes (4): @abziyar/ui, Rules the components enforce, Use, Visual check

### Community 57 - "domain/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 58 - "sync/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 59 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

## Knowledge Gaps
- **79 isolated node(s):** `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync`, `@nestjs/platform-express`, `drizzle-orm` (+74 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 571 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vite` connect `sync.mjs` to `ui/package.json`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `@abziyar/db`, `@abziyar/domain`, `@abziyar/sync` to the rest of the system?**
  _79 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ui/src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058437342183103674 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `mobile/package.json`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `sync-provider.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05780885780885781 - nodes in this community are weakly interconnected._
- **Why does `expo-router` connect `screens/verify.tsx` to `sync-provider.tsx`, `mobile/package.json`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `api/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.04081632653061224 - nodes in this community are weakly interconnected._