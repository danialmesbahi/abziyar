# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 431 files · ~564,902 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3700 nodes · 12474 edges · 158 communities (107 shown, 51 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d2743420`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListGroup
- Card
- feed-sheet.ts
- notes.tsx
- Sheet
- schema.ts
- workspace.tsx
- ui/src/index.ts
- ListRow
- Wizard
- api/package.json
- design-reference.check.cjs
- net.ts
- .report
- AuthService
- syncFarm
- history.controller.ts
- testing.ts
- admin.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- Props
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- write
- SqliteStore
- AzText
- thresholds.tsx
- react-native-svg
- faDigits
- expo
- owner-pond.tsx
- mobile/package.json
- pond-entry.tsx
- scripts
- Sheet.tsx
- rollback.test.ts
- ListGroup
- check
- playwright
- history-import.tsx
- record.ts
- consultant/profile.tsx
- fontFamily.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- legacy-sqlite.ts
- dependencies
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- typed.test.ts
- MealRound
- error-queue.test.ts
- tokens/src/index.ts
- Sync
- MorningWorkspace
- tokens/package.json
- NotesController
- SyncOp
- theme-choice.tsx
- _layout.tsx
- Props
- formatNumber
- Props
- view.test.ts
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- .record
- phosphor-react-native
- main.tsx
- react-native-safe-area-context
- sync/package.json
- morning-round.check.cjs
- @abziyar/domain@workspace:*
- ui/package.json
- contrast.ts
- .invite
- compilerOptions
- TabBar.tsx
- .close
- @abziyar/sync@workspace:*
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- @abziyar/tokens@workspace:*
- @abziyar/ui@workspace:*
- advisor-fixture.cjs
- devDependencies
- owner-home.tsx
- tasks
- expo-device
- CycleReportsController
- compilerOptions
- @expo-google-fonts/vazirmatn@^0.4.1
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- model.ts
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- @tanstack/react-query
- expo-haptics
- expo-secure-store
- metro.config.js
- expo-splash-screen
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-image
- Run locally
- OxygenAlertsController
- expo-system-ui@~58.0.7
- phosphor-react-native@3.0.6
- expo-sqlite
- react-native
- react-native-screens@~4.30.1
- react-native-web@~0.21.4
- react-native-worklets@0.13.0
- react-native-web.d.ts
- read-excel-file
- react-native-reanimated@4.7.1
- ref_react_native
- react-native-safe-area-context@~5.11.1
- KavenegarSmsSender
- day-close.ts
- .set
- expo-notifications
- expo-font@~58.0.12
- expo-symbols@~58.0.5
- @expo/ui@~58.0.28
- react-dom@19.3.0
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 293 edges
2. `faDigits()` - 257 edges
3. `useAz()` - 239 edges
4. `Button()` - 175 edges
5. `AccessClaims` - 139 edges
6. `ListRow()` - 135 edges
7. `ListGroup()` - 134 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `useSession()` - 108 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (158 total, 51 thin omitted)

### Community 0 - "Db"
Cohesion: 0.04
Nodes (77): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+69 more)

### Community 1 - "AccessClaims"
Cohesion: 0.03
Nodes (15): Auth, AccessClaims, planTargets(), ConsultantController, mask(), ConsultantsController, consultantSql(), rank() (+7 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (84): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), schema, app, config (+76 more)

### Community 3 - "owner.tsx"
Cohesion: 0.05
Nodes (80): Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa(), CONFIDENCE (+72 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (54): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+46 more)

### Community 5 - "ListGroup"
Cohesion: 0.08
Nodes (47): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+39 more)

### Community 6 - "Card"
Cohesion: 0.08
Nodes (56): Consultant(), Tab, tabs, clock, daysLeft(), dm, dmClock(), Earnings (+48 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.16
Nodes (16): FeedSheet, div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), num() (+8 more)

### Community 8 - "notes.tsx"
Cohesion: 0.10
Nodes (26): useUploads(), choose(), save(), fromAny(), pick(), Waybill, choose(), capture() (+18 more)

### Community 9 - "Sheet"
Cohesion: 0.07
Nodes (79): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+71 more)

### Community 10 - "schema.ts"
Cohesion: 0.03
Nodes (67): Model, correction, FIELDS, Kind, kinds, report, SyncController, SyncService (+59 more)

### Community 11 - "workspace.tsx"
Cohesion: 0.06
Nodes (18): destinationTitle, receiptLabel(), clockLabel(), entityName, PhoneCard(), QueueItem, reasons, roundColumns (+10 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (43): ColorName, colors, radius, shadows, size, space, type, usage (+35 more)

### Community 13 - "ListRow"
Cohesion: 0.07
Nodes (70): AdvisorEntry(), AdvisorRow(), EarningsPage(), Item, monthName(), period(), status(), tracking() (+62 more)

### Community 14 - "Wizard"
Cohesion: 0.12
Nodes (19): CyclesView(), count(), dm(), fa(), FixView(), HistoryImport(), InputCell(), mb() (+11 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "net.ts"
Cohesion: 0.11
Nodes (17): expo-file-system@~58.0.16, queueItems(), clock(), name(), span(), reasonOf(), refused(), SyncStatusPage() (+9 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.07
Nodes (30): Account, AdminController, customer, decision, Farm, fmt, look, median() (+22 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.13
Nodes (16): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+8 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.07
Nodes (31): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+23 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.07
Nodes (53): clockAt(), correctable(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline() (+45 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.09
Nodes (32): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+24 more)

### Community 33 - "write"
Cohesion: 0.07
Nodes (39): cancel(), choose(), submit(), deliver(), useMealReceipts(), check(), queueWaybill(), sendWaybills() (+31 more)

### Community 34 - "SqliteStore"
Cohesion: 0.12
Nodes (10): localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem (+2 more)

### Community 35 - "AzText"
Cohesion: 0.06
Nodes (62): head(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+54 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.14
Nodes (28): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+20 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "faDigits"
Cohesion: 0.07
Nodes (51): Rows(), names(), Day, dm(), FeedSheetPanel(), open(), save(), FIELDS (+43 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (29): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+21 more)

### Community 41 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): expo-constants@~58.0.16, expo-glass-effect@~58.0.5, expo-image-picker@~58.0.10, expo-web-browser@~58.0.8, react-native-svg@15.16.0, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 42 - "pond-entry.tsx"
Cohesion: 0.21
Nodes (18): signalFeedback(), inspect(), reading(), FieldRow(), PondEntry(), commitRow(), criticalNeedsResponse(), now() (+10 more)

### Community 43 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, db:migrate, design:check, design:gate, dev:api, dev:mobile, lint, test (+1 more)

### Community 44 - "Sheet.tsx"
Cohesion: 0.36
Nodes (7): Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton(), SheetPresenter()

### Community 45 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 46 - "ListGroup"
Cohesion: 0.12
Nodes (23): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+15 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.13
Nodes (15): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+7 more)

### Community 49 - "history-import.tsx"
Cohesion: 0.05
Nodes (72): Ctx, Session, SessionProvider(), State, Tokens, applyAnswers(), clean(), Counts (+64 more)

### Community 50 - "record.ts"
Cohesion: 0.16
Nodes (16): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+8 more)

### Community 51 - "consultant/profile.tsx"
Cohesion: 0.08
Nodes (39): ConsultantData, FileKind, money(), net(), percent(), TOPICS, wdm, year (+31 more)

### Community 52 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.17
Nodes (30): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet() (+22 more)

### Community 57 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, expo-blur@~58.0.6, expo-crypto@~58.0.8, expo-linking@~58.0.17, expo-localization@~58.0.5, expo-router@~58.0.31, expo-status-bar@~58.0.5, react@19.3.0 (+10 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (56): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+48 more)

### Community 59 - "entities.ts"
Cohesion: 0.06
Nodes (33): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+25 more)

### Community 61 - "client.test.ts"
Cohesion: 0.16
Nodes (13): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+5 more)

### Community 62 - "typed.test.ts"
Cohesion: 0.09
Nodes (21): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, here (+13 more)

### Community 63 - "MealRound"
Cohesion: 0.22
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+9 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.14
Nodes (10): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+2 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.09
Nodes (36): save(), addRecheck(), latestNotice(), openAlerts(), openNotice(), updateNotice(), save(), save() (+28 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncOp"
Cohesion: 0.23
Nodes (6): OpOutcome, OpResult, pushRequest, SyncOp, day, ids

### Community 71 - "theme-choice.tsx"
Cohesion: 0.15
Nodes (16): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+8 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.19
Nodes (8): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), RouteTransition(), useAzFonts()

### Community 74 - "formatNumber"
Cohesion: 0.07
Nodes (79): Pick(), num(), PondCard(), ConsultNote(), DropCard(), Section(), Local, PondBiometry() (+71 more)

### Community 76 - "view.test.ts"
Cohesion: 0.16
Nodes (13): Morning rounds, Push: `POST /sync/push`, OutboxStatus, syncOp, QueuedOp, ServerRecord, applied(), create() (+5 more)

### Community 77 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 78 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 82 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), { once }, path, run()

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 87 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TabBar.tsx"
Cohesion: 0.08
Nodes (38): FRAME, INSETS, ActionTileItem, ButtonKind, ButtonProps, ButtonSize, Disclosure(), GlassButtonProps (+30 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - "owner-home.tsx"
Cohesion: 0.05
Nodes (71): useSession(), PageSkeleton(), useLoans(), Loans(), Alert, AlertHistory(), again(), figures() (+63 more)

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

### Community 112 - "model.ts"
Cohesion: 0.08
Nodes (40): applyNoticeReceipt(), CriticalNotice, nextRecheck(), pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending(), withReceipts() (+32 more)

### Community 113 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, start, typecheck, web

### Community 114 - "tsconfig.base.json"
Cohesion: 0.29
Nodes (4): extends, include, extends, include

### Community 116 - "usePhoneCaret"
Cohesion: 0.47
Nodes (4): usePhoneCaret(), compositionEnd(), compositionStart(), update()

### Community 117 - "material.check.cjs"
Cohesion: 0.53
Nodes (5): assert, { chromium, webkit }, run(), surfaceStyles(), verifyOpaque()

### Community 118 - "gallery/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, lib, types, extends, include

### Community 119 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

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

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 148 - "ref_react_native"
Cohesion: 0.11
Nodes (19): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), hasNativeSegmented, NativeSegmented() (+11 more)

### Community 153 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 159 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1172 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **51 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAz()` connect `formatNumber` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `notes.tsx`, `Sheet`, `ui/src/index.ts`, `ListRow`, `Wizard`, `ref_react_native`, `Sheet.tsx`, `screens/verify.tsx`, `corrections.tsx`, `AzText`, `thresholds.tsx`, `faDigits`, `owner-pond.tsx`, `Sheet.tsx`, `ListGroup`, `history-import.tsx`, `consultant/profile.tsx`, `cycle-reports.tsx`, `MealRound`, `theme-choice.tsx`, `_layout.tsx`, `main.tsx`, `TabBar.tsx`, `owner-home.tsx`, `model.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.038486627527723416 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `Sheet`, `ui/src/index.ts`, `ListRow`, `Wizard`, `ref_react_native`, `corrections.tsx`, `AzText`, `thresholds.tsx`, `owner-pond.tsx`, `ListGroup`, `history-import.tsx`, `consultant/profile.tsx`, `cycle-reports.tsx`, `MealRound`, `theme-choice.tsx`, `formatNumber`, `TabBar.tsx`, `owner-home.tsx`, `model.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.034748427672955974 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `CycleReportsController`, `schema.ts`, `.set`, `.record`, `history.controller.ts`, `admin.controller.ts`, `.invite`, `advisor.controller.ts`, `.close`, `.set`, `.summary`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.028723770209838323 - nodes in this community are weakly interconnected._