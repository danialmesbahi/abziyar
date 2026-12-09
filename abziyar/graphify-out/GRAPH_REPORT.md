# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 449 files · ~583,917 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3812 nodes · 13212 edges · 133 communities (101 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7623ab32`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- TopBar
- farm.tsx
- feed-sheet.ts
- AlertHistory
- history-parse.ts
- schema.ts
- subscription.tsx
- useAz
- inventory.tsx
- notifications.tsx
- api/package.json
- design-reference.check.cjs
- expo-sqlite
- NumberField.tsx
- AuthService
- client.test.ts
- history.controller.ts
- testing.ts
- admin.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- error-report.ts
- .set
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- Props
- thresholds.tsx
- errorMessage
- farm.tsx
- expo
- owner-pond.tsx
- HealthController
- .report
- session.tsx
- Sync
- react-native-web@~0.21.4
- Props
- check
- playwright
- DupPicker
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- mobile/package.json
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- ListRow
- error-queue.test.ts
- tokens/src/index.ts
- MorningWorkspace
- tokens/package.json
- Tx
- SheetBarButton.ios.tsx
- useReducedMotion
- cycle-forms.tsx
- MealRound
- view.test.ts
- .record
- record.ts
- main.tsx
- sync/package.json
- morning-round.check.cjs
- named.ts
- ui/package.json
- KavenegarSmsSender
- .invite
- compilerOptions
- .close
- domain/package.json
- .summary
- MemoryStore
- ref_node_assert
- Props
- consultant/profile.tsx
- history-import.tsx
- corrections.tsx
- tasks
- CycleReportsController
- compilerOptions
- token-store.web.ts
- mobile/tsconfig.json
- workspace.tsx
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- gallery/tsconfig.json
- scripts
- AzText
- protocol.ts
- metro.config.js
- sync-provider.tsx
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- Run locally
- .report
- customers.tsx
- react-native-web.d.ts
- ref_react
- typed.test.ts
- Abziyar icon set — drawing spec (v2, filled)
- .set
- use-workspace-navigation.ts
- day-close.ts
- @tanstack/react-query
- gen.sh
- env.d.ts
- pnpm-workspace.yaml
- expo-image-picker
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 305 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 254 edges
4. `Button()` - 187 edges
5. `ListRow()` - 146 edges
6. `ListGroup()` - 144 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `MorningWorkspace()` - 116 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (133 total, 32 thin omitted)

### Community 0 - "Db"
Cohesion: 0.04
Nodes (87): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+79 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (14): Auth, AccessClaims, ConsultantController, mask(), ConsultantsController, consultantSql(), MeController, NotesController (+6 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (90): reflect-metadata@^0.2.2, @nestjs/testing@^12.5.0, supertest@^7.3.2, AppModule, TokenPair, DevSmsSender, SMS, SmsSender (+82 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (70): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+62 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (49): addMonths(), answerBy(), clock, Consultant, Consultants, ConsultantsPage(), act(), cancel() (+41 more)

### Community 5 - "TopBar"
Cohesion: 0.07
Nodes (52): Admin(), More, MORE, Tab, tabs, SignOutAction(), SignOutButton(), ThemeCard() (+44 more)

### Community 6 - "farm.tsx"
Cohesion: 0.08
Nodes (60): Consultant(), Tab, tabs(), clock, ConsultantData, daysLeft(), dmClock(), Earnings (+52 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.18
Nodes (15): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+7 more)

### Community 8 - "AlertHistory"
Cohesion: 0.36
Nodes (8): AlertHistory(), again(), figures(), hours(), limit(), name(), title(), one()

### Community 9 - "history-parse.ts"
Cohesion: 0.10
Nodes (36): setField(), active(), blank(), build(), Built, Cell, Column, DateRead (+28 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (49): planTargets(), Model, accounts, advisorForecasts, advisorPlans, advisorScenarios, biometries, bytea (+41 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.19
Nodes (19): Rows(), isoToJalali(), persianParts(), Bill, BillPond, days(), dm(), due() (+11 more)

### Community 12 - "useAz"
Cohesion: 0.12
Nodes (25): OtpInput(), Illustration(), Avatar(), CaretDownIcon, CaretUpDownIcon, FieldFrame(), Box, MenuAnchor() (+17 more)

### Community 13 - "inventory.tsx"
Cohesion: 0.05
Nodes (76): Me, asDate(), clock(), coverage(), Entry, Inventory(), low(), submit() (+68 more)

### Community 14 - "notifications.tsx"
Cohesion: 0.11
Nodes (23): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+15 more)

### Community 15 - "api/package.json"
Cohesion: 0.06
Nodes (45): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+37 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (38): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+30 more)

### Community 17 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

### Community 18 - "NumberField.tsx"
Cohesion: 0.23
Nodes (12): MagnifyingGlassIcon, XCircleIcon, useFullCap(), FieldBox(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus() (+4 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "client.test.ts"
Cohesion: 0.17
Nodes (7): LocalStore, syncFarm(), FakeServer, op(), uuid(), Change, MAX_OPS_PER_PUSH

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (16): Counts, create, day, extra, fix, HistoryController, kg, parse() (+8 more)

### Community 22 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.07
Nodes (29): Account, AdminController, customer, decision, Farm, fmt, look, median() (+21 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.11
Nodes (18): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+10 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.06
Nodes (34): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+26 more)

### Community 27 - "error-report.ts"
Cohesion: 0.14
Nodes (14): expo-crypto@~58.0.8, api(), BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+6 more)

### Community 29 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.10
Nodes (32): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), advisorFixture(), forecastOf(), ids() (+24 more)

### Community 33 - "Sheet"
Cohesion: 0.06
Nodes (77): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+69 more)

### Community 34 - "SqliteStore"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (30): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+22 more)

### Community 37 - "errorMessage"
Cohesion: 0.28
Nodes (9): confirm(), save(), commitName(), MobileChange(), request(), verify(), submit(), resend() (+1 more)

### Community 38 - "farm.tsx"
Cohesion: 0.11
Nodes (29): DeskTable(), dm, Note, useRead(), year, EarningsPage(), Item, monthName() (+21 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (29): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+21 more)

### Community 43 - "session.tsx"
Cohesion: 0.23
Nodes (13): expo-secure-store@~58.0.3, Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession() (+5 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "DupPicker"
Cohesion: 0.67
Nodes (3): span(), DupPicker(), dayLabel()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (60): ColorName, radius, size, space, type, ActionTile(), ActionTileItem, ActionTiles() (+52 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.12
Nodes (38): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+30 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.04
Nodes (73): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-device@~58.0.5, expo-file-system@~58.0.16 (+65 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (57): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+49 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.16
Nodes (13): expo-constants@~58.0.16, Authed, Transport, PullResponse, PushResponse, create(), current(), day (+5 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.07
Nodes (26): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+18 more)

### Community 63 - "ListRow"
Cohesion: 0.04
Nodes (97): AdvisorEntry(), AdvisorRow(), farmRoleNames(), names, useSession(), PageSkeleton(), useWarmRead(), useWarmInventory() (+89 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.06
Nodes (52): nextPond(), operation(), receiptLabel(), askNotifications(), Dots(), Intro(), keyOf, Notify() (+44 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.10
Nodes (7): SyncController, OpOutcome, SyncService, OpResult, protocolSupported(), PushRequest, RejectReason

### Community 72 - "useReducedMotion"
Cohesion: 0.06
Nodes (37): RootLayout(), Routes(), webLayout(), WebRoute(), Ctx, Form, Mini(), OPTIONS (+29 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.09
Nodes (55): Authed, ConsultNote(), FarmNote, save(), nextRecheck(), Access, cell(), DateField() (+47 more)

### Community 75 - "MealRound"
Cohesion: 0.22
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+9 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.17
Nodes (15): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+7 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 85 - "named.ts"
Cohesion: 0.06
Nodes (53): FRAME, INSETS, Phone(), Pond(), ReviewDialog(), Round(), RoundAsk(), RoundBody() (+45 more)

### Community 86 - "ui/package.json"
Cohesion: 0.05
Nodes (60): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, devDependencies, expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5 (+52 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.18
Nodes (12): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound(), assert (+4 more)

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (32): mark(), wdm, digits(), DOCS, docState(), Draft, DropCard(), EMPTY (+24 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.09
Nodes (39): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), dm(), errorMessage() (+31 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.06
Nodes (56): clockAt(), correctable(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline() (+48 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "workspace.tsx"
Cohesion: 0.05
Nodes (84): InventoryData, Meal, prefix(), reasons, Row, Send, Device, addRecheck() (+76 more)

### Community 113 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, start, typecheck, web

### Community 114 - "tsconfig.base.json"
Cohesion: 0.29
Nodes (4): extends, include, extends, include

### Community 116 - "usePhoneCaret"
Cohesion: 0.47
Nodes (4): usePhoneCaret(), compositionEnd(), compositionStart(), update()

### Community 118 - "gallery/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, lib, types, extends, include

### Community 119 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 120 - "AzText"
Cohesion: 0.06
Nodes (83): head(), DeskMax(), MaxSheet(), addDays(), ArrivalForm(), between(), cache, clock() (+75 more)

### Community 122 - "protocol.ts"
Cohesion: 0.10
Nodes (19): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+11 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "sync-provider.tsx"
Cohesion: 0.19
Nodes (12): localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, SyncProblem, OutboxStatus, Entity (+4 more)

### Community 126 - "db/tsconfig.json"
Cohesion: 0.40
Nodes (4): compilerOptions, types, extends, include

### Community 127 - "tokens/tsconfig.json"
Cohesion: 0.40
Nodes (4): compilerOptions, types, extends, include

### Community 128 - "peerDependenciesMeta"
Cohesion: 0.40
Nodes (5): optional, optional, peerDependenciesMeta, expo-font, @expo-google-fonts/vazirmatn

### Community 129 - "@abziyar/ui"
Cohesion: 0.40
Nodes (4): @abziyar/ui, Rules the components enforce, Use, Visual check

### Community 130 - "ui/tsconfig.json"
Cohesion: 0.40
Nodes (4): compilerOptions, types, extends, include

### Community 132 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

### Community 141 - "customers.tsx"
Cohesion: 0.12
Nodes (23): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+15 more)

### Community 148 - "ref_react"
Cohesion: 0.10
Nodes (27): Props, RouteTransition(), colors, duration, easing, shadows, usage, version (+19 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.17
Nodes (12): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+4 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 157 - "use-workspace-navigation.ts"
Cohesion: 0.33
Nodes (6): equal(), initialView, Marker, useWorkspaceNavigation(), View, WorkspaceNavigation

### Community 159 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1184 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `TopBar`, `farm.tsx`, `AlertHistory`, `history-parse.ts`, `subscription.tsx`, `useAz`, `customers.tsx`, `inventory.tsx`, `notifications.tsx`, `ref_react`, `Sheet`, `thresholds.tsx`, `farm.tsx`, `owner-pond.tsx`, `DupPicker`, `ui/src/index.ts`, `cycle-reports.tsx`, `ListRow`, `MorningWorkspace`, `cycle-forms.tsx`, `MealRound`, `named.ts`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `workspace.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.040324214792299896 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `Tx`, `CycleReportsController`, `schema.ts`, `.set`, `.report`, `.record`, `FeedLoansController`, `history.controller.ts`, `admin.controller.ts`, `.invite`, `advisor.controller.ts`, `.close`, `.set`, `.summary`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.03741143127066604 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `Tx`, `schema.ts`, `.set`, `.report`, `.record`, `AuthService`, `FeedLoansController`, `history.controller.ts`, `admin.controller.ts`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `.set`, `.summary`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02618858668205757 - nodes in this community are weakly interconnected._