# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 429 files · ~564,196 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3690 nodes · 12356 edges · 178 communities (124 shown, 54 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a2fd0658`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- withUser
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListGroup
- farm.tsx
- sync/src/index.ts
- pond-entry.tsx
- DeskTable
- schema.ts
- customers.tsx
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- AccessClaims
- sync.module.ts
- AuthService
- faDigits
- history.controller.ts
- Card
- ref_react
- ref_react_native
- .add
- screens/verify.tsx
- ref_phosphor_react_native
- owner-home.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- support.tsx
- Card
- feed-loans.tsx
- thresholds.tsx
- testing.ts
- record.ts
- expo
- owner-pond.tsx
- users.tsx
- requests.tsx
- Auth
- MotionModal
- sync-provider.tsx
- syncFarm
- check
- playwright
- notes.tsx
- notes.tsx
- app.module.ts
- .report
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- subscription.e2e.test.ts
- expo-file-system
- expo-image-picker
- entities.ts
- load-fonts.web.ts
- rollback.test.ts
- component-motion.check.cjs
- MealRound
- error-report.ts
- tokens/src/index.ts
- admin.controller.ts
- PondEntry
- tokens/package.json
- react-native-safe-area-context@~5.11.1
- SyncOp
- home.tsx
- ref_react
- dependencies
- formatNumber
- sync.e2e.test.ts
- view.test.ts
- typed.test.ts
- FeedLoansController
- .record
- NumberField.tsx
- ThemeProvider.tsx
- Props
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- .upload
- .invite
- compilerOptions
- main.tsx
- .close
- MeController
- domain/package.json
- peerDependencies
- .push
- MemoryStore
- ref_node_assert
- Props
- session.tsx
- .summary
- advisor-fixture.cjs
- devDependencies
- advisor.controller.ts
- tasks
- KavenegarSmsSender
- CycleReportsController
- compilerOptions
- NotificationsController
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- expo-notifications
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- Props
- AlertHistoryController
- error-report.ts
- metro.config.js
- view.test.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- OxygenAlertsController
- Run locally
- @abziyar/domain@workspace:*
- .approveHeld
- save
- phosphor-react-native
- react-native
- react-native-safe-area-context
- DeskTable
- workspace.tsx
- react-native-web.d.ts
- mobile/package.json
- @abziyar/sync@workspace:*
- expo-device
- otp-input.tsx
- expo-symbols@~58.0.5
- MorningWorkspace
- component-motion.check.cjs
- @expo-google-fonts/vazirmatn@^0.4.1
- Sheet.tsx
- queueItems
- contrast.ts
- FeedSheetController
- PondSummaryController
- auth-frame.tsx
- model.ts
- @tanstack/react-query
- @expo/ui@~58.0.28
- @abziyar/tokens@workspace:*
- react
- react-native-reanimated@4.7.1
- expo-constants
- react-native-screens@~4.30.1
- expo-glass-effect@~58.0.5
- env.d.ts
- pnpm-workspace.yaml
- react-native-worklets@0.13.0
- expo-haptics
- expo-splash-screen
- expo-secure-store
- phosphor-react-native@3.0.6
- expo-system-ui@~58.0.7
- react-dom@19.3.0
- react-native-web@~0.21.4
- read-excel-file

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 291 edges
2. `faDigits()` - 256 edges
3. `useAz()` - 240 edges
4. `Button()` - 172 edges
5. `AccessClaims` - 139 edges
6. `ListGroup()` - 131 edges
7. `ListRow()` - 131 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `useSession()` - 106 edges

## Surprising Connections (you probably didn't know these)
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (178 total, 54 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.06
Nodes (64): AuthedRequest, AuthGuard, DB, POOL, HistoryAlert, CONSULT_SHARE, fee, KINDS (+56 more)

### Community 1 - "withUser"
Cohesion: 0.17
Nodes (4): ConsultantsController, consultantSql(), rank(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (46): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, http() (+38 more)

### Community 3 - "owner.tsx"
Cohesion: 0.05
Nodes (80): Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa(), CONFIDENCE (+72 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (60): addMonths(), answerBy(), Bar(), clock, Consultant, ConsultantCard(), Consultants, ConsultantsPage() (+52 more)

### Community 5 - "ListGroup"
Cohesion: 0.06
Nodes (67): Me, useSession(), SignOutAction(), SignOutButton(), ThemeCard(), ThemeToggle(), Earnings, money() (+59 more)

### Community 6 - "farm.tsx"
Cohesion: 0.10
Nodes (34): clock, ConsultantData, dm, errorText(), FileKind, isToday(), list(), Note (+26 more)

### Community 7 - "sync/src/index.ts"
Cohesion: 0.06
Nodes (19): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, ZodBody, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody (+11 more)

### Community 8 - "pond-entry.tsx"
Cohesion: 0.09
Nodes (9): cycleDay(), AddPond(), describe(), FarmOverview(), kinds, PondType, ReorderPonds(), toLabel() (+1 more)

### Community 9 - "DeskTable"
Cohesion: 0.10
Nodes (42): Admin(), More, MORE, Tab, tabs, AdvisersPage(), Detail(), DOC (+34 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (62): Model, correction, FIELDS, Kind, kinds, report, SyncTable, TABLES (+54 more)

### Community 11 - "customers.tsx"
Cohesion: 0.15
Nodes (17): CustomerPhone(), CustomersPage(), ponds(), digits(), Draft, e164(), EMPTY, Filter (+9 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (30): ButtonKind, ButtonSize, Disclosure(), cleanNumberInput(), DECIMAL, rtlRun(), THOUSANDS, DESKTOP_MIN (+22 more)

### Community 13 - "AzText"
Cohesion: 0.08
Nodes (51): NotesPage(), head(), faded(), OpenLoans(), head(), Local, PondBiometry(), top() (+43 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (78): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+70 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "AccessClaims"
Cohesion: 0.22
Nodes (4): AccessClaims, AdminController, median(), monthKey()

### Community 19 - "AuthService"
Cohesion: 0.07
Nodes (17): AuthController, AuthService, fail(), TokenPair, SmsSender, hashOtp(), newOtpCode(), newRefreshToken() (+9 more)

### Community 20 - "faDigits"
Cohesion: 0.10
Nodes (29): area(), depth(), NewCustomer(), num(), names(), Steps(), changed(), clock() (+21 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "Card"
Cohesion: 0.10
Nodes (35): DeskTable(), confirm(), save(), Day, dm(), FeedSheetPanel(), open(), save() (+27 more)

### Community 23 - "ref_react"
Cohesion: 0.11
Nodes (18): Props, RouteTransition(), duration, easing, hasNativeSegmented, NativeSegmented(), Segment, AnimatedSwitchTrack (+10 more)

### Community 24 - "ref_react_native"
Cohesion: 0.13
Nodes (17): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+9 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.13
Nodes (17): Verify(), AuthFrame(), OtpInput(), usePhoneCaret(), SignInScreen(), submit(), Challenge, deviceLabel() (+9 more)

### Community 27 - "ref_phosphor_react_native"
Cohesion: 0.17
Nodes (17): ColorName, radius, size, ActionTileItem, ButtonProps, SIZES, GlassButtonProps, AnimatedPressable (+9 more)

### Community 29 - "owner-home.tsx"
Cohesion: 0.05
Nodes (64): AdvisorEntry(), AdvisorRow(), useWarmInventory(), clockAt(), CorrectionForm(), save(), start(), dayMonth() (+56 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "support.tsx"
Cohesion: 0.12
Nodes (27): ago(), Billing, BillRow, clock, daysAgo(), Device, Devices, LogRow (+19 more)

### Community 34 - "Card"
Cohesion: 0.12
Nodes (22): digits(), DOCS, docState(), Draft, DropCard(), EMPTY, ibanOf(), ibanShow() (+14 more)

### Community 35 - "feed-loans.tsx"
Cohesion: 0.06
Nodes (81): ManySheet(), Pick(), DeskMax(), FeeSheet(), MaxSheet(), Decline(), addDays(), ArrivalForm() (+73 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.10
Nodes (30): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+22 more)

### Community 37 - "testing.ts"
Cohesion: 0.14
Nodes (11): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), rotateSyncEpochs(), createTestDatabase() (+3 more)

### Community 38 - "record.ts"
Cohesion: 0.14
Nodes (21): save(), save(), save(), check(), save(), checked(), createOp(), deleteOp() (+13 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (26): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+18 more)

### Community 41 - "users.tsx"
Cohesion: 0.20
Nodes (14): dm, ROLE, UserRow, state(), ended(), Filter, FILTERS, role() (+6 more)

### Community 42 - "requests.tsx"
Cohesion: 0.17
Nodes (28): Consultant(), Tab, tabs, daysLeft(), dmClock(), net(), percent(), pondRange() (+20 more)

### Community 43 - "Auth"
Cohesion: 0.18
Nodes (3): Auth, ConsultantController, mask()

### Community 44 - "MotionModal"
Cohesion: 0.15
Nodes (12): Aurora(), Blob, Pool(), useDrift(), FRAME, INSETS, EdgeFade(), hex() (+4 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 46 - "syncFarm"
Cohesion: 0.21
Nodes (6): Entry, LocalRecord, LocalStore, syncFarm(), SyncReport, Change

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "notes.tsx"
Cohesion: 0.10
Nodes (34): cancel(), choose(), submit(), deliver(), useMealReceipts(), check(), queueWaybill(), sendWaybills() (+26 more)

### Community 50 - "notes.tsx"
Cohesion: 0.12
Nodes (26): save(), fromAny(), pick(), Waybill, WaybillInput(), choose(), capture(), fromFile() (+18 more)

### Community 51 - "app.module.ts"
Cohesion: 0.09
Nodes (14): AuthModule, Config, CONFIG, HealthController, ThresholdsController, CLIENT_ERROR_NOTIFIER, ClientErrorNotice, createClientErrorNotifier() (+6 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (28): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet() (+20 more)

### Community 56 - "subscription.e2e.test.ts"
Cohesion: 0.13
Nodes (19): schema, Bill, confirm(), http(), lastCode(), normal(), path(), report() (+11 more)

### Community 57 - "expo-file-system"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (38): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+30 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.14
Nodes (15): Authed, FakeServer, op(), uuid(), Transport, MAX_OPS_PER_PUSH, PullResponse, PushResponse (+7 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "MealRound"
Cohesion: 0.22
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+9 more)

### Community 64 - "error-report.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "admin.controller.ts"
Cohesion: 0.10
Nodes (26): Account, customer, decision, Farm, fmt, look, mobile, older() (+18 more)

### Community 67 - "PondEntry"
Cohesion: 0.14
Nodes (26): importDraft(), object(), reasons, text(), emptyForm(), inspect(), measuredAt(), reading() (+18 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncOp"
Cohesion: 0.14
Nodes (5): OpOutcome, SyncService, OpResult, PushRequest, SyncOp

### Community 71 - "home.tsx"
Cohesion: 0.16
Nodes (10): farmRoleNames(), names, equal(), initialView, Marker, useWorkspaceNavigation(), View, WorkspaceNavigation (+2 more)

### Community 72 - "ref_react"
Cohesion: 0.11
Nodes (17): RootLayout(), Routes(), webLayout(), WebRoute(), Ctx, Mini(), OPTIONS, Pal (+9 more)

### Community 73 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, expo-blur@~58.0.6, expo-crypto@~58.0.8, expo-image@~58.0.18, expo-localization@~58.0.5, expo-router@~58.0.31, expo-status-bar@~58.0.5, react@19.3.0 (+10 more)

### Community 74 - "formatNumber"
Cohesion: 0.10
Nodes (48): Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond(), group() (+40 more)

### Community 75 - "sync.e2e.test.ts"
Cohesion: 0.12
Nodes (6): B, http(), L, pull(), push(), signIn()

### Community 76 - "view.test.ts"
Cohesion: 0.21
Nodes (10): expo-sqlite@~58.0.17, Refused, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord, ViewRecord (+2 more)

### Community 77 - "typed.test.ts"
Cohesion: 0.27
Nodes (8): here, render(), SOURCE, TARGET, EDGE, json, TEXT, themes

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "NumberField.tsx"
Cohesion: 0.17
Nodes (15): useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus(), NumberFieldProps (+7 more)

### Community 81 - "ThemeProvider.tsx"
Cohesion: 0.13
Nodes (14): colors, shadows, space, type, usage, version, zIndex, Palette (+6 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "feed-sheet.ts"
Cohesion: 0.10
Nodes (21): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), div(), farmHarvest(), FEEDING_TABLE (+13 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "MeController"
Cohesion: 0.15
Nodes (3): planTargets(), sheetTargets(), MeController

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.12
Nodes (16): expo-blur@~58.0.6, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@0.4.1, @expo/ui@~58.0.28, react-native-svg@15.16.0, expo-blur, expo-glass-effect, @expo-google-fonts/vazirmatn (+8 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, expo-font@~58.0.12, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 103 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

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

### Community 122 - "error-report.ts"
Cohesion: 0.13
Nodes (15): noteResponse(), api(), API_URL, ApiError, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler (+7 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "view.test.ts"
Cohesion: 0.27
Nodes (7): Morning rounds, Push: `POST /sync/push`, applied(), create(), del(), opId(), update()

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

### Community 136 - "save"
Cohesion: 0.19
Nodes (15): nextPond(), pondMeals(), home(), openDestination(), openPonds(), pondList(), save(), select() (+7 more)

### Community 137 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 139 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 140 - "DeskTable"
Cohesion: 0.09
Nodes (40): PageSkeleton(), Alert, AlertHistory(), again(), figures(), hours(), limit(), name() (+32 more)

### Community 141 - "workspace.tsx"
Cohesion: 0.08
Nodes (19): addRecheck(), CriticalNotice, latestNotice(), nextRecheck(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice() (+11 more)

### Community 144 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): @abziyar/ui@workspace:*, expo-font@~58.0.12, expo-linking@~58.0.17, expo-web-browser@~58.0.8, react-native-svg@15.16.0, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 147 - "otp-input.tsx"
Cohesion: 0.25
Nodes (4): Props, styles, Feedback, noBrowserOutline

### Community 149 - "MorningWorkspace"
Cohesion: 0.06
Nodes (33): Correctable, correctable(), OwnerPill(), useHistory(), DailyRecords(), reported(), reportOf(), Filter (+25 more)

### Community 150 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 152 - "Sheet.tsx"
Cohesion: 0.43
Nodes (6): Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton()

### Community 153 - "queueItems"
Cohesion: 0.33
Nodes (6): queueItems(), clock(), name(), span(), reasonOf(), refused()

### Community 154 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 157 - "auth-frame.tsx"
Cohesion: 0.36
Nodes (5): RememberBrowser(), Ripple(), Logo(), browserRemembered(), rememberBrowser()

### Community 158 - "model.ts"
Cohesion: 0.08
Nodes (28): applyNoticeReceipt(), pendingNotices(), needsReceipt(), sendPending(), withReceipts(), readSqliteDraft(), readLegacy(), Confirmation (+20 more)

### Community 162 - "react"
Cohesion: 0.67
Nodes (3): react@19.3.0, react, react@*

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1172 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `farm.tsx`, `DeskTable`, `customers.tsx`, `DeskTable`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `MorningWorkspace`, `Card`, `ref_react`, `queueItems`, `ref_phosphor_react_native`, `owner-home.tsx`, `model.ts`, `support.tsx`, `Card`, `feed-loans.tsx`, `owner-pond.tsx`, `users.tsx`, `requests.tsx`, `notes.tsx`, `cycle-reports.tsx`, `MealRound`, `formatNumber`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05855263157894737 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withUser` to `app.module.ts`, `restore-drill.e2e.test.ts`, `OxygenAlertsController`, `.approveHeld`, `schema.ts`, `AccessClaims`, `sync.module.ts`, `history.controller.ts`, `.set`, `Auth`, `.report`, `admin.controller.ts`, `SyncOp`, `FeedLoansController`, `.record`, `feed-sheet.ts`, `.upload`, `.invite`, `.close`, `MeController`, `.summary`, `advisor.controller.ts`, `CycleReportsController`, `NotificationsController`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.051490514905149054 - nodes in this community are weakly interconnected._
- **Why does `AzText()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `farm.tsx`, `DeskTable`, `customers.tsx`, `DeskTable`, `ui/src/index.ts`, `history-import.tsx`, `otp-input.tsx`, `faDigits`, `MorningWorkspace`, `Card`, `ref_react`, `Sheet.tsx`, `screens/verify.tsx`, `ref_phosphor_react_native`, `auth-frame.tsx`, `owner-home.tsx`, `model.ts`, `support.tsx`, `Card`, `feed-loans.tsx`, `owner-pond.tsx`, `users.tsx`, `requests.tsx`, `notes.tsx`, `cycle-reports.tsx`, `MealRound`, `ref_react`, `formatNumber`, `NumberField.tsx`, `ThemeProvider.tsx`, `main.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.054212454212454214 - nodes in this community are weakly interconnected._