# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 429 files · ~564,581 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3698 nodes · 12273 edges · 156 communities (112 shown, 44 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 125 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `240feb2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- withUser
- rollback.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListGroup
- Card
- client-errors.controller.ts
- workspace.tsx
- Sheet
- schema.ts
- alert-history.tsx
- ref_react_native
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- Auth
- useSession
- AuthService
- faDigits
- history.controller.ts
- DeskTable
- useAz
- ref_react_native
- .add
- screens/verify.tsx
- theme-choice.tsx
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- protocol.ts
- sync-provider.tsx
- Button
- thresholds.tsx
- restore-drill.e2e.test.ts
- record.ts
- expo
- owner-pond.tsx
- history-parse.ts
- AccessClaims
- ui/src/index.ts
- admin.controller.ts
- sync-status.tsx
- sync.e2e.test.ts
- check
- playwright
- notes.tsx
- MeController
- expo-sqlite
- subscription.e2e.test.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- @expo/ui
- dependencies
- react-native-svg
- entities.ts
- load-fonts.web.ts
- sync/src/client.ts
- ref_node_fs
- MealRound
- error-report.ts
- tokens/src/index.ts
- pond-charts.tsx
- MorningWorkspace
- tokens/package.json
- react-native-safe-area-context@~5.11.1
- SyncService
- expo-image
- _layout.tsx
- mobile/package.json
- formatNumber
- NotificationsController
- view.test.ts
- .correct
- FeedLoansController
- .record
- .report
- OxygenAlertsController
- .approveHeld
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- .upload
- .invite
- compilerOptions
- main.tsx
- .close
- typed.test.ts
- domain/package.json
- peerDependencies
- .push
- MemoryStore
- ref_node_assert
- Props
- component-motion.check.cjs
- .summary
- advisor-fixture.cjs
- devDependencies
- advisor.controller.ts
- tasks
- rollback.test.ts
- CycleReportsController
- compilerOptions
- HealthController
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- day-close.ts
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- SegmentedControl.tsx
- AlertHistoryController
- session.tsx
- metro.config.js
- PondSummaryController
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- ThresholdsController
- Run locally
- expo-notifications
- @abziyar/domain@workspace:*
- @abziyar/sync@workspace:*
- @abziyar/tokens@workspace:*
- react-native
- @abziyar/ui@workspace:*
- owner-staff.tsx
- expo-crypto
- react-native-web.d.ts
- expo-image-picker
- phosphor-react-native@3.0.6
- expo-device
- react-dom@19.3.0
- @expo-google-fonts/vazirmatn@^0.4.1
- contrast.ts
- .set
- model.ts
- @tanstack/react-query
- env.d.ts
- pnpm-workspace.yaml
- expo-splash-screen

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 278 edges
2. `faDigits()` - 234 edges
3. `useAz()` - 231 edges
4. `Button()` - 161 edges
5. `AccessClaims` - 139 edges
6. `Auth` - 131 edges
7. `withUser()` - 121 edges
8. `ListGroup()` - 119 edges
9. `ListRow()` - 119 edges
10. `useSession()` - 108 edges

## Surprising Connections (you probably didn't know these)
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `Morning rounds` --references--> `applied()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.test.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (156 total, 44 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.05
Nodes (72): AuthedRequest, AuthGuard, AuthModule, DB, POOL, HistoryAlert, CONSULT_SHARE, fee (+64 more)

### Community 1 - "withUser"
Cohesion: 0.16
Nodes (3): ConsultantController, mask(), withUser()

### Community 2 - "rollback.e2e.test.ts"
Cohesion: 0.05
Nodes (41): AppModule, DevSmsSender, KavenegarSmsSender, SMS, SmsSender, SupportAlert, Config, CONFIG (+33 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (79): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+71 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.07
Nodes (60): addMonths(), answerBy(), Bar(), clock, Consultant, ConsultantCard(), Consultants, ConsultantsPage() (+52 more)

### Community 5 - "ListGroup"
Cohesion: 0.07
Nodes (53): Admin(), Overview, AdvisorEntry(), AdvisorRow(), farmRoleNames(), names, Me, SignOutAction() (+45 more)

### Community 6 - "Card"
Cohesion: 0.05
Nodes (113): More, MORE, Tab, tabs, AccessPage(), Consultant(), Tab, tabs (+105 more)

### Community 7 - "client-errors.controller.ts"
Cohesion: 0.09
Nodes (17): ZodBody, schema, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier (+9 more)

### Community 8 - "workspace.tsx"
Cohesion: 0.05
Nodes (40): Meal, reasons, Row, Send, OwnerDetail, Report, and(), ClosedDay() (+32 more)

### Community 9 - "Sheet"
Cohesion: 0.05
Nodes (95): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+87 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (68): Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq(), pgConstraint() (+60 more)

### Community 11 - "alert-history.tsx"
Cohesion: 0.23
Nodes (12): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+4 more)

### Community 12 - "ref_react_native"
Cohesion: 0.08
Nodes (41): Props, RouteTransition(), ColorName, colors, duration, easing, radius, shadows (+33 more)

### Community 13 - "AzText"
Cohesion: 0.09
Nodes (51): head(), PondBiometry(), load(), save(), top(), header(), askNotifications(), Dots() (+43 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.09
Nodes (43): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+35 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "Auth"
Cohesion: 0.18
Nodes (4): Auth, AdminController, median(), monthKey()

### Community 18 - "useSession"
Cohesion: 0.11
Nodes (24): useSession(), PageSkeleton(), useWarmRead(), useWarmInventory(), useOwnerDay(), cycleDay(), pondTitle(), AddPond() (+16 more)

### Community 19 - "AuthService"
Cohesion: 0.06
Nodes (22): AuthController, MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthService, fail() (+14 more)

### Community 20 - "faDigits"
Cohesion: 0.14
Nodes (19): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+11 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "DeskTable"
Cohesion: 0.12
Nodes (26): DeskTable(), Day, dm(), FeedSheetPanel(), open(), save(), FIELDS, Input (+18 more)

### Community 23 - "useAz"
Cohesion: 0.09
Nodes (26): PhotoPicker(), PhotoView(), TimeWheel(), Wheel(), FRAME, INSETS, AnimatedPressable, Lift() (+18 more)

### Community 24 - "ref_react_native"
Cohesion: 0.12
Nodes (11): TurboModuleRegistry, Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode() (+3 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (30): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+22 more)

### Community 27 - "theme-choice.tsx"
Cohesion: 0.14
Nodes (16): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+8 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.07
Nodes (54): clockAt(), Correctable, correctable(), CorrectionForm(), save(), start(), dayMonth(), dayWord() (+46 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "protocol.ts"
Cohesion: 0.11
Nodes (16): createData, entity, updateData, CLOCK_GRACE_MS, createOp, deleteOp, opBase, PROTOCOLS (+8 more)

### Community 34 - "sync-provider.tsx"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 35 - "Button"
Cohesion: 0.06
Nodes (74): head(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+66 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.11
Nodes (30): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+22 more)

### Community 37 - "restore-drill.e2e.test.ts"
Cohesion: 0.07
Nodes (18): setup(), vitest, ProvidedContext, Api, appUrlOf(), Counts, dbUrl(), ownerUrlOf() (+10 more)

### Community 38 - "record.ts"
Cohesion: 0.17
Nodes (18): save(), save(), checked(), createOp(), deleteOp(), InvalidRecord, newId(), updateOp() (+10 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.09
Nodes (26): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+18 more)

### Community 41 - "history-parse.ts"
Cohesion: 0.09
Nodes (38): setField(), active(), blank(), build(), Built, Cell, Column, DateRead (+30 more)

### Community 42 - "AccessClaims"
Cohesion: 0.21
Nodes (4): AccessClaims, ConsultantsController, consultantSql(), rank()

### Community 43 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (40): ActionTileItem, ButtonKind, ButtonProps, ButtonSize, Disclosure(), GlassButtonProps, cleanNumberInput(), DECIMAL (+32 more)

### Community 44 - "admin.controller.ts"
Cohesion: 0.10
Nodes (26): Account, customer, decision, Farm, fmt, look, mobile, older() (+18 more)

### Community 45 - "sync-status.tsx"
Cohesion: 0.11
Nodes (21): receiptLabel(), entityName, PhoneCard(), QueueItem, queueItems(), clock(), name(), span() (+13 more)

### Community 46 - "sync.e2e.test.ts"
Cohesion: 0.10
Nodes (6): B, http(), L, pull(), push(), signIn()

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "notes.tsx"
Cohesion: 0.07
Nodes (54): cancel(), choose(), useUploads(), choose(), deliver(), useMealReceipts(), check(), fromAny() (+46 more)

### Community 51 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

### Community 52 - "subscription.e2e.test.ts"
Cohesion: 0.21
Nodes (10): Bill, confirm(), http(), lastCode(), normal(), path(), report(), signIn() (+2 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (27): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+19 more)

### Community 56 - "@expo/ui"
Cohesion: 0.67
Nodes (3): @expo/ui@~58.0.28, @expo/ui, @expo/ui@*

### Community 57 - "dependencies"
Cohesion: 0.07
Nodes (27): dependencies, expo-constants@~58.0.16, expo-file-system@~58.0.16, expo-glass-effect@~58.0.5, expo-linking@~58.0.17, expo-localization@~58.0.5, expo-router@~58.0.31, expo-system-ui@~58.0.7 (+19 more)

### Community 58 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "sync/src/client.ts"
Cohesion: 0.11
Nodes (14): Entry, LocalRecord, LocalStore, syncFarm(), SyncReport, FakeServer, op(), uuid() (+6 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "MealRound"
Cohesion: 0.20
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), reviewItemName() (+9 more)

### Community 64 - "error-report.ts"
Cohesion: 0.14
Nodes (10): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+2 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.08
Nodes (49): addRecheck(), latestNotice(), openNotice(), updateNotice(), signalFeedback(), inspect(), nextPond(), operation() (+41 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncService"
Cohesion: 0.16
Nodes (4): OpOutcome, SyncService, OpResult, SyncOp

### Community 72 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 73 - "mobile/package.json"
Cohesion: 0.07
Nodes (29): expo-blur@~58.0.6, expo-font@~58.0.12, expo-haptics@~58.0.8, expo-secure-store@~58.0.3, expo-status-bar@~58.0.5, expo-symbols@~58.0.5, react@19.3.0, react-native@0.88.1 (+21 more)

### Community 74 - "formatNumber"
Cohesion: 0.07
Nodes (55): Authed, ConsultNote(), FarmNote, nextRecheck(), Access, cell(), DateField(), dateLabel() (+47 more)

### Community 76 - "view.test.ts"
Cohesion: 0.14
Nodes (15): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord (+7 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "feed-sheet.ts"
Cohesion: 0.13
Nodes (22): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), div(), farmHarvest() (+14 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "main.tsx"
Cohesion: 0.24
Nodes (8): App(), only, q, Fixture(), SCREENS, Skeleton(), Toast(), AzThemeProvider()

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.11
Nodes (19): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, phosphor-react-native@3.0.6, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font (+11 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, @expo-google-fonts/vazirmatn@0.4.1, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 103 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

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

### Community 120 - "SegmentedControl.tsx"
Cohesion: 0.47
Nodes (4): hasNativeSegmented, NativeSegmented(), DrawnSegmented(), Segment

### Community 122 - "session.tsx"
Cohesion: 0.10
Nodes (23): Ctx, Session, SessionProvider(), State, Tokens, noteResponse(), api(), API_URL (+15 more)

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

### Community 133 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "owner-staff.tsx"
Cohesion: 0.19
Nodes (18): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+10 more)

### Community 154 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 158 - "model.ts"
Cohesion: 0.06
Nodes (35): Local, Props, applyNoticeReceipt(), CriticalNotice, openAlerts(), pendingNotices(), RECHECK_MINUTES, needsReceipt() (+27 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1169 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **44 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `withUser` to `app.module.ts`, `rollback.e2e.test.ts`, `schema.ts`, `Auth`, `history.controller.ts`, `.set`, `.set`, `restore-drill.e2e.test.ts`, `AccessClaims`, `admin.controller.ts`, `MeController`, `SyncService`, `NotificationsController`, `.correct`, `FeedLoansController`, `.record`, `.report`, `OxygenAlertsController`, `.approveHeld`, `.upload`, `.invite`, `.close`, `.summary`, `advisor.controller.ts`, `CycleReportsController`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `faDigits()` (e.g. with `DayCloseScreen()` and `OwnerHome()`) actually correct?**
  _`faDigits()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05083655083655084 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `app.module.ts`, `withUser`, `schema.ts`, `Auth`, `AuthService`, `history.controller.ts`, `.add`, `.set`, `.set`, `admin.controller.ts`, `MeController`, `NotificationsController`, `.correct`, `FeedLoansController`, `.record`, `.report`, `OxygenAlertsController`, `.approveHeld`, `.upload`, `.invite`, `.close`, `.push`, `.summary`, `advisor.controller.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `rollback.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05297334244702666 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `ListGroup`, `Card`, `workspace.tsx`, `Sheet`, `alert-history.tsx`, `owner-staff.tsx`, `AzText`, `history-import.tsx`, `ref_react_native`, `useSession`, `faDigits`, `DeskTable`, `useAz`, `theme-choice.tsx`, `corrections.tsx`, `model.ts`, `Button`, `history-parse.ts`, `ui/src/index.ts`, `sync-status.tsx`, `notes.tsx`, `cycle-reports.tsx`, `pond-charts.tsx`, `MorningWorkspace`, `formatNumber`, `SegmentedControl.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._