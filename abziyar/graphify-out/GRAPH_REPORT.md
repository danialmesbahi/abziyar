# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 430 files · ~565,126 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3656 nodes · 12557 edges · 163 communities (121 shown, 42 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `942caf58`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- withUser
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- account.tsx
- Card
- client-errors.controller.ts
- owner-home.tsx
- Sheet
- schema.ts
- alert-history.tsx
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- Auth
- owner-review.tsx
- AuthService
- faDigits
- history.controller.ts
- subscription.tsx
- useAz
- ref_react_native
- .add
- screens/verify.tsx
- Props
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- protocol.ts
- SqliteStore
- feed-loans.tsx
- thresholds.tsx
- restore-drill.e2e.test.ts
- ConsultantController
- expo
- owner-pond.tsx
- history-parse.ts
- signup.tsx
- TextField.tsx
- daily-records.tsx
- sync-status.tsx
- inventory.tsx
- check
- playwright
- notes.tsx
- record.ts
- Sync
- admin.controller.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- KavenegarSmsSender
- mobile/package.json
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- MealRound
- error-queue.test.ts
- tokens/src/index.ts
- pond-charts.tsx
- MorningWorkspace
- tokens/package.json
- advisor.ts
- SyncService
- theme-choice.tsx
- _layout.tsx
- devDependencies
- formatNumber
- session.tsx
- view.test.ts
- errorMessage
- FeedLoansController
- .record
- home.tsx
- main.tsx
- phosphor-react-native
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- react-native-safe-area-context
- .invite
- compilerOptions
- TabBar.tsx
- .close
- expo-file-system
- domain/package.json
- peerDependencies
- ThemeProvider.tsx
- MemoryStore
- ref_node_assert
- Props
- MeController
- PondSummaryController
- advisor-fixture.cjs
- devDependencies
- .farm
- tasks
- NotificationsController
- CycleReportsController
- compilerOptions
- .correct
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- write
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- expo-symbols@~58.0.5
- .upload
- .report
- metro.config.js
- auth.controller.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- react-native-reanimated@4.7.1
- Run locally
- OxygenAlertsController
- react-native-screens@~4.30.1
- ReviewController
- Wizard
- react-native
- .push
- owner-staff.tsx
- error-report.ts
- react-native-web.d.ts
- typed.test.ts
- phosphor-react-native@3.0.6
- component-motion.check.cjs
- react-native-svg@15.16.0
- ref_react_native
- HealthController
- contrast.ts
- AlertHistoryController
- aurora.tsx
- react
- expo-glass-effect@~58.0.5
- .set
- expo-image
- expo-sqlite
- workspace.tsx
- @tanstack/react-query
- expo-status-bar@~58.0.5
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 310 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 250 edges
4. `Button()` - 186 edges
5. `ListGroup()` - 146 edges
6. `ListRow()` - 145 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `MorningWorkspace()` - 115 edges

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

## Communities (163 total, 42 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.05
Nodes (71): AuthedRequest, AuthGuard, DB, POOL, HistoryAlert, CONSULT_SHARE, fee, KINDS (+63 more)

### Community 1 - "withUser"
Cohesion: 0.20
Nodes (4): ConsultantsController, consultantSql(), rank(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (55): AppModule, AuthModule, DevSmsSender, SMS, SupportAlert, Config, CONFIG, loadConfig() (+47 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (79): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+71 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.07
Nodes (52): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+44 more)

### Community 5 - "account.tsx"
Cohesion: 0.10
Nodes (35): Admin(), More, MORE, Tab, tabs, SignOutAction(), SignOutButton(), ThemeCard() (+27 more)

### Community 6 - "Card"
Cohesion: 0.07
Nodes (72): DeskTable(), Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm (+64 more)

### Community 7 - "client-errors.controller.ts"
Cohesion: 0.11
Nodes (16): schema, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier, clientErrors (+8 more)

### Community 8 - "owner-home.tsx"
Cohesion: 0.11
Nodes (25): AdvisorEntry(), AdvisorRow(), useSession(), useWarmInventory(), Consultants, useReports(), useOwnerDay(), Alert (+17 more)

### Community 9 - "Sheet"
Cohesion: 0.05
Nodes (102): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+94 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (62): planTargets(), Model, SyncTable, createDb(), createFarmWithOwner(), nextSyncSeq(), accounts, advisorForecasts (+54 more)

### Community 11 - "alert-history.tsx"
Cohesion: 0.22
Nodes (13): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+5 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (40): ColorName, radius, ActionTileItem, ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps (+32 more)

### Community 13 - "AzText"
Cohesion: 0.12
Nodes (43): head(), PhotoPicker(), head(), top(), RequestForm(), header(), Shell(), and() (+35 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.09
Nodes (37): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+29 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "Auth"
Cohesion: 0.17
Nodes (6): Auth, AccessClaims, AdminController, median(), monthKey(), isDay()

### Community 18 - "owner-review.tsx"
Cohesion: 0.27
Nodes (12): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+4 more)

### Community 19 - "AuthService"
Cohesion: 0.06
Nodes (18): AuthController, AuthService, fail(), TokenPair, SmsSender, hashOtp(), newOtpCode(), newRefreshToken() (+10 more)

### Community 20 - "faDigits"
Cohesion: 0.14
Nodes (19): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+11 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "subscription.tsx"
Cohesion: 0.24
Nodes (16): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+8 more)

### Community 23 - "useAz"
Cohesion: 0.20
Nodes (14): Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton(), SheetPresenter(), Blur() (+6 more)

### Community 24 - "ref_react_native"
Cohesion: 0.15
Nodes (11): Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode(), Target (+3 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.13
Nodes (21): Verify(), AuthFrame(), RememberBrowser(), Ripple(), OtpInput(), usePhoneCaret(), NotificationSettings(), on() (+13 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.12
Nodes (35): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+27 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "protocol.ts"
Cohesion: 0.09
Nodes (22): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+14 more)

### Community 34 - "SqliteStore"
Cohesion: 0.12
Nodes (9): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem, SyncProvider() (+1 more)

### Community 35 - "feed-loans.tsx"
Cohesion: 0.16
Nodes (27): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+19 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (30): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+22 more)

### Community 37 - "restore-drill.e2e.test.ts"
Cohesion: 0.06
Nodes (21): setup(), vitest, ProvidedContext, Api, appUrlOf(), Counts, dayOps(), dbUrl() (+13 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (25): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+17 more)

### Community 41 - "history-parse.ts"
Cohesion: 0.11
Nodes (33): active(), blank(), build(), Built, Cell, Column, DateRead, digits() (+25 more)

### Community 42 - "signup.tsx"
Cohesion: 0.09
Nodes (40): FileKind, money(), net(), percent(), TOPICS, wdm, year, consultantRole() (+32 more)

### Community 43 - "TextField.tsx"
Cohesion: 0.16
Nodes (13): useFullCap(), FieldBox(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus(), SearchField(), TextFieldProps (+5 more)

### Community 44 - "daily-records.tsx"
Cohesion: 0.10
Nodes (23): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+15 more)

### Community 45 - "sync-status.tsx"
Cohesion: 0.12
Nodes (20): receiptLabel(), PhoneCard(), QueueItem, queueItems(), clock(), name(), span(), reasonOf() (+12 more)

### Community 46 - "inventory.tsx"
Cohesion: 0.11
Nodes (28): PageSkeleton(), asDate(), clock(), coverage(), Entry, grouped(), Inventory(), low() (+20 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "notes.tsx"
Cohesion: 0.06
Nodes (48): useUploads(), choose(), fromAny(), pick(), WaybillInput(), choose(), Tag(), ExportSheet() (+40 more)

### Community 50 - "record.ts"
Cohesion: 0.16
Nodes (16): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+8 more)

### Community 52 - "admin.controller.ts"
Cohesion: 0.10
Nodes (26): Account, customer, decision, Farm, fmt, look, mobile, older() (+18 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (25): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), make(), forecast() (+17 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.05
Nodes (59): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-device@~58.0.5, expo-font@~58.0.12 (+51 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.15
Nodes (22): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), InputRow (+14 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.15
Nodes (16): Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse, PushRequest (+8 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "MealRound"
Cohesion: 0.12
Nodes (26): deliver(), Meal, MealRound(), historyOf(), itemName(), openFeed(), previous(), put() (+18 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "pond-charts.tsx"
Cohesion: 0.25
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.10
Nodes (31): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), nextPond() (+23 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "advisor.ts"
Cohesion: 0.13
Nodes (23): FarmPonds, day(), addDays(), ADVISOR, AdvisorPond, avg(), clamp(), daysBetween() (+15 more)

### Community 70 - "SyncService"
Cohesion: 0.15
Nodes (6): OpOutcome, SyncService, Tx, OpResult, RejectReason, SyncOp

### Community 71 - "theme-choice.tsx"
Cohesion: 0.14
Nodes (16): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+8 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.20
Nodes (8): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute(), useAzFonts()

### Community 73 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @types/react@~19.3.0, typescript@~6.0.3, @types/react, typescript

### Community 74 - "formatNumber"
Cohesion: 0.08
Nodes (66): ConsultNote(), Local, PondBiometry(), save(), nextRecheck(), Access, cell(), DateField() (+58 more)

### Community 75 - "session.tsx"
Cohesion: 0.16
Nodes (16): Ctx, Session, SessionProvider(), State, Tokens, noteResponse(), api(), API_URL (+8 more)

### Community 76 - "view.test.ts"
Cohesion: 0.16
Nodes (13): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, QueuedOp, ServerRecord, applied(), create() (+5 more)

### Community 77 - "errorMessage"
Cohesion: 0.13
Nodes (18): confirm(), save(), Day, dm(), FeedSheetPanel(), open(), save(), FIELDS (+10 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "home.tsx"
Cohesion: 0.18
Nodes (14): farmRoleNames(), names, Me, Destination, equal(), initialView, Marker, useWorkspaceNavigation() (+6 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 82 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "feed-sheet.ts"
Cohesion: 0.12
Nodes (24): Tx, FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), feedRate() (+16 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 87 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TabBar.tsx"
Cohesion: 0.15
Nodes (12): size, FRAME, INSETS, EdgeFade(), hex(), mix(), statusBand(), hoverFade (+4 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.12
Nodes (16): expo-blur@~58.0.6, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@0.4.1, @expo/ui@~58.0.28, react-native-svg@15.16.0, expo-blur, expo-glass-effect, @expo-google-fonts/vazirmatn (+8 more)

### Community 95 - "ThemeProvider.tsx"
Cohesion: 0.16
Nodes (13): colors, shadows, space, type, usage, version, zIndex, Palette (+5 more)

### Community 96 - "MemoryStore"
Cohesion: 0.15
Nodes (4): clonePhone(), LocalStore, MemoryStore, syncFarm()

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, expo-font@~58.0.12, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 103 - ".farm"
Cohesion: 0.18
Nodes (3): actionTitle(), AdvisorController, ConsultAdvisorController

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

### Community 112 - "write"
Cohesion: 0.06
Nodes (49): cancel(), sendWaybills(), queuedAfter(), load(), applyNoticeReceipt(), pendingNotices(), needsReceipt(), sendPending() (+41 more)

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

### Community 125 - "auth.controller.ts"
Cohesion: 0.20
Nodes (7): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, ZodBody, PullQuery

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

### Community 137 - "Wizard"
Cohesion: 0.22
Nodes (10): mb(), pickFile(), SelectCell(), Wizard(), setField(), fileKinds(), filePonds(), matchPonds() (+2 more)

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "owner-staff.tsx"
Cohesion: 0.28
Nodes (14): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+6 more)

### Community 141 - "error-report.ts"
Cohesion: 0.14
Nodes (14): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+6 more)

### Community 144 - "typed.test.ts"
Cohesion: 0.27
Nodes (8): here, render(), SOURCE, TARGET, EDGE, json, TEXT, themes

### Community 146 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 148 - "ref_react_native"
Cohesion: 0.08
Nodes (25): Props, styles, noBrowserOutline, Props, RouteTransition(), duration, easing, AnimatedPressable (+17 more)

### Community 150 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 152 - "aurora.tsx"
Cohesion: 0.60
Nodes (4): Aurora(), Blob, Pool(), useDrift()

### Community 153 - "react"
Cohesion: 0.67
Nodes (3): react@19.3.0, react, react@*

### Community 158 - "workspace.tsx"
Cohesion: 0.06
Nodes (57): useWarmRead(), Feedback, signalFeedback(), importDraft(), object(), reasons, text(), BIOMETRY_DUE_DAYS (+49 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1152 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `withUser` to `app.module.ts`, `restore-drill.e2e.test.ts`, `OxygenAlertsController`, `ReviewController`, `schema.ts`, `Auth`, `history.controller.ts`, `.set`, `.set`, `restore-drill.e2e.test.ts`, `ConsultantController`, `admin.controller.ts`, `advisor.controller.ts`, `SyncService`, `FeedLoansController`, `.record`, `.invite`, `.close`, `MeController`, `.farm`, `NotificationsController`, `CycleReportsController`, `.correct`, `.upload`, `.report`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0521978021978022 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `account.tsx`, `Card`, `owner-home.tsx`, `Sheet`, `Wizard`, `alert-history.tsx`, `owner-staff.tsx`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `owner-review.tsx`, `faDigits`, `ref_react_native`, `subscription.tsx`, `corrections.tsx`, `workspace.tsx`, `feed-loans.tsx`, `thresholds.tsx`, `owner-pond.tsx`, `history-parse.ts`, `signup.tsx`, `daily-records.tsx`, `sync-status.tsx`, `inventory.tsx`, `notes.tsx`, `cycle-reports.tsx`, `MealRound`, `pond-charts.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `formatNumber`, `errorMessage`, `home.tsx`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04037966537966538 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `notes.tsx` to `owner.tsx`, `consultants.tsx`, `account.tsx`, `Card`, `owner-home.tsx`, `Sheet`, `Wizard`, `alert-history.tsx`, `owner-staff.tsx`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `ref_react_native`, `faDigits`, `subscription.tsx`, `useAz`, `screens/verify.tsx`, `corrections.tsx`, `workspace.tsx`, `feed-loans.tsx`, `thresholds.tsx`, `signup.tsx`, `TextField.tsx`, `daily-records.tsx`, `inventory.tsx`, `cycle-reports.tsx`, `MealRound`, `pond-charts.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `_layout.tsx`, `formatNumber`, `main.tsx`, `TabBar.tsx`, `ThemeProvider.tsx`, `write`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06635318704284221 - nodes in this community are weakly interconnected._