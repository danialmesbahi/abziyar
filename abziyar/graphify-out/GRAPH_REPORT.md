# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 435 files · ~568,413 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3688 nodes · 12730 edges · 171 communities (118 shown, 53 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8ba21e08`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- Auth
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- morning/profile.tsx
- signup.tsx
- feed-sheet.ts
- formatNumber
- app.module.ts
- schema.ts
- subscription.tsx
- NumberField
- notes.tsx
- history-parse.ts
- api/package.json
- design-reference.check.cjs
- meal-round.tsx
- .correct
- AuthService
- syncFarm
- history.controller.ts
- testing.ts
- admin.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- sync.e2e.test.ts
- errorMessage
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- AzText
- thresholds.tsx
- react-native-svg
- owner-staff.tsx
- expo
- owner-pond.tsx
- ThemeProvider.tsx
- sync/src/index.ts
- session.tsx
- AccessClaims
- dependencies
- DailyRecords
- check
- playwright
- subscription.e2e.test.ts
- AccessClaims
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- use-round.ts
- mobile/package.json
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- owner-home.tsx
- error-queue.test.ts
- tokens/src/index.ts
- Props
- MorningWorkspace
- tokens/package.json
- .upload
- Tx
- SheetBarButton.ios.tsx
- theme-choice.tsx
- @abziyar/domain@workspace:*
- cycle-forms.tsx
- MealRound
- view.test.ts
- @abziyar/sync@workspace:*
- .push
- .record
- record.ts
- main.tsx
- AlertHistoryController
- sync/package.json
- morning-round.check.cjs
- notifications.tsx
- devDependencies
- @abziyar/ui@workspace:*
- .invite
- compilerOptions
- BackButton
- .close
- ui/package.json
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- expo-crypto
- expo-device
- advisor-fixture.cjs
- error-report.ts
- corrections.tsx
- tasks
- expo-file-system
- CycleReportsController
- compilerOptions
- MeController
- token-store.web.ts
- mobile/tsconfig.json
- AzText
- model.ts
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- expo-haptics
- expo-image
- protocol.ts
- metro.config.js
- sync-provider.tsx
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-linking@~58.0.17
- Run locally
- CriticalScreen.tsx
- react-native
- expo-secure-store
- expo-symbols@~58.0.5
- _layout.tsx
- NotificationsController
- .report
- MotionModal
- react-native-web.d.ts
- expo-system-ui@~58.0.7
- OxygenAlertsController
- phosphor-react-native@3.0.6
- react@19.3.0
- ref_react
- react-dom@19.3.0
- ReviewController
- typed.test.ts
- KavenegarSmsSender
- react-native-screens@~4.30.1
- react-native-web@~0.21.4
- FeedSheetController
- component-motion.check.cjs
- contrast.ts
- PondSummaryController
- targetFromReport
- @expo/ui
- expo-blur@~58.0.6
- expo-constants
- @expo-google-fonts/vazirmatn@^0.4.1
- expo-sqlite
- expo-status-bar@~58.0.5
- react-native-gesture-handler@~3.3.0
- env.d.ts
- pnpm-workspace.yaml
- react-native-svg@15.16.0
- read-excel-file

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 312 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 252 edges
4. `Button()` - 187 edges
5. `ListGroup()` - 143 edges
6. `ListRow()` - 143 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `MorningWorkspace()` - 116 edges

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

## Communities (171 total, 53 thin omitted)

### Community 0 - "Db"
Cohesion: 0.06
Nodes (64): AuthedRequest, AuthGuard, DB, POOL, HistoryAlert, CONSULT_SHARE, fee, KINDS (+56 more)

### Community 1 - "Auth"
Cohesion: 0.18
Nodes (3): Auth, ConsultantController, mask()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (46): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, http() (+38 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (70): ponds(), Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt() (+62 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (52): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+44 more)

### Community 5 - "morning/profile.tsx"
Cohesion: 0.07
Nodes (56): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+48 more)

### Community 6 - "signup.tsx"
Cohesion: 0.05
Nodes (99): Tab, tabs, clock, ConsultantData, daysLeft(), dm, dmClock(), errorText() (+91 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.10
Nodes (21): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), div(), farmHarvest(), FEEDING_TABLE (+13 more)

### Community 8 - "formatNumber"
Cohesion: 0.08
Nodes (30): DeskTable(), Earnings, EarningsPage(), Item, monthName(), period(), status(), tracking() (+22 more)

### Community 9 - "app.module.ts"
Cohesion: 0.09
Nodes (14): AuthModule, Config, CONFIG, HealthController, ThresholdsController, CLIENT_ERROR_NOTIFIER, ClientErrorNotice, createClientErrorNotifier() (+6 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (62): Model, correction, FIELDS, Kind, kinds, report, SyncTable, TABLES (+54 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.24
Nodes (16): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+8 more)

### Community 12 - "NumberField"
Cohesion: 0.15
Nodes (17): ColorName, useFullCap(), FieldBox(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus(), NumberFieldProps (+9 more)

### Community 13 - "notes.tsx"
Cohesion: 0.11
Nodes (28): useUploads(), choose(), save(), fromAny(), pick(), Waybill, WaybillInput(), choose() (+20 more)

### Community 14 - "history-parse.ts"
Cohesion: 0.06
Nodes (73): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+65 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "meal-round.tsx"
Cohesion: 0.07
Nodes (41): cancel(), choose(), InventoryData, Meal, reasons, Row, Send, sendWaybills() (+33 more)

### Community 19 - "AuthService"
Cohesion: 0.07
Nodes (17): AuthController, AuthService, fail(), TokenPair, SmsSender, hashOtp(), newOtpCode(), newRefreshToken() (+9 more)

### Community 20 - "syncFarm"
Cohesion: 0.29
Nodes (3): LocalStore, syncFarm(), Change

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "testing.ts"
Cohesion: 0.14
Nodes (11): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), rotateSyncEpochs(), createTestDatabase() (+3 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.10
Nodes (26): Account, customer, decision, Farm, fmt, look, mobile, older() (+18 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.10
Nodes (23): Frame(), SheetAction(), SheetNote(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton(), SheetPresenter() (+15 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (24): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+16 more)

### Community 27 - "sync.e2e.test.ts"
Cohesion: 0.12
Nodes (6): B, http(), L, pull(), push(), signIn()

### Community 29 - "errorMessage"
Cohesion: 0.17
Nodes (16): confirm(), save(), NotificationSettings(), on(), save(), t(), toggle(), usePermission() (+8 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "Sheet"
Cohesion: 0.05
Nodes (109): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+101 more)

### Community 34 - "SqliteStore"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 35 - "AzText"
Cohesion: 0.09
Nodes (51): sign(), Pick(), PondCard(), addDays(), ArrivalForm(), between(), cache, clock() (+43 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (27): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+19 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "owner-staff.tsx"
Cohesion: 0.12
Nodes (30): PageSkeleton(), amount(), dated(), Held, kind(), one(), people(), pondName() (+22 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (25): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+17 more)

### Community 41 - "ThemeProvider.tsx"
Cohesion: 0.10
Nodes (22): colors, shadows, space, type, usage, zIndex, Palette, ThemeName (+14 more)

### Community 42 - "sync/src/index.ts"
Cohesion: 0.06
Nodes (19): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, ZodBody, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody (+11 more)

### Community 43 - "session.tsx"
Cohesion: 0.13
Nodes (21): Ctx, Session, SessionProvider(), State, Tokens, Day, dm(), FeedSheetPanel() (+13 more)

### Community 44 - "AccessClaims"
Cohesion: 0.22
Nodes (4): AccessClaims, AdminController, median(), monthKey()

### Community 45 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, @abziyar/tokens@workspace:*, expo-font@~58.0.12, expo-localization@~58.0.5, expo-notifications@~58.1.11, expo-router@~58.0.31, @expo/ui@~58.0.28, react-native-reanimated@4.7.1 (+10 more)

### Community 46 - "DailyRecords"
Cohesion: 0.10
Nodes (23): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+15 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "subscription.e2e.test.ts"
Cohesion: 0.13
Nodes (19): schema, Bill, confirm(), http(), lastCode(), normal(), path(), report() (+11 more)

### Community 50 - "AccessClaims"
Cohesion: 0.17
Nodes (4): ConsultantsController, consultantSql(), rank(), withUser()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.11
Nodes (32): radius, size, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize (+24 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.12
Nodes (40): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+32 more)

### Community 56 - "use-round.ts"
Cohesion: 0.14
Nodes (18): applyNoticeReceipt(), CriticalNotice, pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending(), withReceipts(), readSqliteDraft() (+10 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): expo-glass-effect@~58.0.5, expo-image-picker@~58.0.10, expo-splash-screen@~58.0.14, expo-web-browser@~58.0.8, react-native@0.88.1, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.14
Nodes (15): Authed, FakeServer, op(), uuid(), Transport, MAX_OPS_PER_PUSH, PullResponse, PushResponse (+7 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "owner-home.tsx"
Cohesion: 0.06
Nodes (40): AdvisorEntry(), useSession(), useConsultant(), useWarmRead(), useWarmInventory(), Consultants, detailTitle(), useReports() (+32 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.07
Nodes (44): useMealReceipts(), addRecheck(), openAlerts(), openNotice(), updateNotice(), destinationTitle, Feedback, signalFeedback() (+36 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.13
Nodes (6): OpOutcome, SyncService, OpResult, PushRequest, RejectReason, SyncOp

### Community 72 - "theme-choice.tsx"
Cohesion: 0.13
Nodes (15): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+7 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.08
Nodes (60): PondBiometry(), load(), save(), latestNotice(), nextRecheck(), Access, cell(), DateField() (+52 more)

### Community 75 - "MealRound"
Cohesion: 0.19
Nodes (21): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+13 more)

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

### Community 85 - "notifications.tsx"
Cohesion: 0.14
Nodes (21): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+13 more)

### Community 86 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, @expo-google-fonts/vazirmatn@0.4.1, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "BackButton"
Cohesion: 0.11
Nodes (39): Logo(), OpenLoans(), top(), header(), askNotifications(), Dots(), Illustration(), Intro() (+31 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.11
Nodes (19): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, phosphor-react-native@3.0.6, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font (+11 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "error-report.ts"
Cohesion: 0.15
Nodes (13): noteResponse(), api(), BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+5 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.15
Nodes (29): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+21 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "expo-file-system"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "MeController"
Cohesion: 0.15
Nodes (3): planTargets(), sheetTargets(), MeController

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 111 - "AzText"
Cohesion: 0.08
Nodes (31): Authed, FarmNote, faded(), InputCell(), SelectCell(), Steps(), Table(), Props (+23 more)

### Community 112 - "model.ts"
Cohesion: 0.08
Nodes (44): importDraft(), object(), reasons, text(), Confirmation, Context, emptyForm(), Field (+36 more)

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

### Community 122 - "protocol.ts"
Cohesion: 0.10
Nodes (20): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+12 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (12): localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, OutboxStatus (+4 more)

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

### Community 133 - "CriticalScreen.tsx"
Cohesion: 0.15
Nodes (13): FRAME, INSETS, hex(), homeIndicatorBand(), mix(), PhoneBarShown, useFooterBottom(), CriticalScreen() (+5 more)

### Community 134 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 138 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 141 - "MotionModal"
Cohesion: 0.19
Nodes (9): PondObservation(), kg(), now(), save(), keepHeight(), MotionModal(), panelRef(), play() (+1 more)

### Community 148 - "ref_react"
Cohesion: 0.12
Nodes (20): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), hasNativeSegmented, NativeSegmented() (+12 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 156 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 157 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 159 - "targetFromReport"
Cohesion: 0.50
Nodes (4): fromRow(), targetFromReport(), keep(), openReport()

### Community 160 - "@expo/ui"
Cohesion: 0.67
Nodes (3): @expo/ui@~58.0.28, @expo/ui, @expo/ui@*

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1162 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `Db`, `Auth`, `restore-drill.e2e.test.ts`, `feed-sheet.ts`, `schema.ts`, `NotificationsController`, `.report`, `OxygenAlertsController`, `.correct`, `history.controller.ts`, `ReviewController`, `admin.controller.ts`, `.set`, `AccessClaims`, `FeedLoansController`, `advisor.controller.ts`, `.upload`, `Tx`, `.record`, `.invite`, `.close`, `.summary`, `CycleReportsController`, `MeController`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.05855263157894737 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `morning/profile.tsx`, `signup.tsx`, `formatNumber`, `subscription.tsx`, `notes.tsx`, `history-parse.ts`, `MotionModal`, `meal-round.tsx`, `ref_react`, `errorMessage`, `Sheet`, `AzText`, `thresholds.tsx`, `owner-staff.tsx`, `owner-pond.tsx`, `session.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `use-round.ts`, `owner-home.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `notifications.tsx`, `BackButton`, `corrections.tsx`, `AzText`, `model.ts`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051490514905149054 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `Auth`, `feed-sheet.ts`, `schema.ts`, `NotificationsController`, `.report`, `OxygenAlertsController`, `.correct`, `AuthService`, `history.controller.ts`, `ReviewController`, `admin.controller.ts`, `.add`, `.set`, `sync/src/index.ts`, `AccessClaims`, `FeedLoansController`, `advisor.controller.ts`, `.upload`, `.push`, `.record`, `.invite`, `.close`, `.summary`, `MeController`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07205452775073028 - nodes in this community are weakly interconnected._