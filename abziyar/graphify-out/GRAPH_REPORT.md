# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 426 files · ~549,012 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3657 nodes · 12352 edges · 149 communities (126 shown, 23 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9cc32619`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- use-round.ts
- Card
- MorningWorkspace
- cycle-forms.tsx
- consultant/profile.tsx
- schema.ts
- advisers.tsx
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- workspace.tsx
- AuthService
- Button
- history.controller.ts
- faDigits
- ref_react
- ref_react_native
- .add
- errorMessage
- advisor.controller.ts
- owner-home.tsx
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- model.ts
- consultant/profile.tsx
- feed-loans.tsx
- thresholds.tsx
- ref_phosphor_react_native
- PondEntry
- expo
- useAz
- ThresholdsController
- owner-pond.tsx
- feed-sheet.ts
- TabBar.tsx
- sync-provider.tsx
- sync/src/client.ts
- check
- playwright
- meal-round.tsx
- .farm
- Banner
- support.tsx
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- formatNumber
- day-close.tsx
- notifications.tsx
- entities.ts
- customers.tsx
- rollback.test.ts
- component-motion.check.cjs
- MealRound
- api.ts
- tokens/src/index.ts
- corrections.controller.ts
- error-queue.test.ts
- tokens/package.json
- ConsultantsController
- SyncOp
- plan.tsx
- _layout.tsx
- mobile/package.json
- pond-directory.tsx
- theme-choice.tsx
- record.ts
- typed.test.ts
- FeedLoansController
- .record
- users.tsx
- session.tsx
- useSession
- sync/package.json
- morning-round.check.cjs
- feed-sheet.data.ts
- ui/package.json
- NotesController
- .invite
- compilerOptions
- Props
- .close
- alert-history.tsx
- domain/package.json
- peerDependencies
- .push
- MemoryStore
- ref_node_assert
- Props
- view.test.ts
- .summary
- advisor-fixture.cjs
- devDependencies
- advisor.data.ts
- tasks
- KavenegarSmsSender
- CycleReportsController
- compilerOptions
- Card
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- .report
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- load-fonts.web.ts
- AlertHistoryController
- DeskTable
- metro.config.js
- checkStorage
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- @tanstack/react-query
- Run locally
- pondTitle
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- react-native
- react-native-safe-area-context
- FarmTeam
- react-native-svg
- react-native-web.d.ts
- devDependencies
- NotificationSettings
- sync-status.tsx
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 292 edges
2. `faDigits()` - 257 edges
3. `useAz()` - 233 edges
4. `Button()` - 174 edges
5. `AccessClaims` - 138 edges
6. `ListGroup()` - 130 edges
7. `ListRow()` - 130 edges
8. `Auth` - 130 edges
9. `withUser()` - 123 edges
10. `useSession()` - 104 edges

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

## Communities (149 total, 23 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.05
Nodes (71): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+63 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (11): Auth, AccessClaims, AdminController, planTargets(), ConsultantController, mask(), MeController, NotificationsController (+3 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (82): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), schema, app, config (+74 more)

### Community 3 - "owner.tsx"
Cohesion: 0.08
Nodes (48): Accuracy, clockFa(), CONFIDENCE, Horizon, horizonAt(), HORIZONS, horizonText(), kgs() (+40 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.07
Nodes (49): addMonths(), answerBy(), clock, Consultant, ConsultantsPage(), act(), cancel(), end() (+41 more)

### Community 5 - "use-round.ts"
Cohesion: 0.14
Nodes (17): expo-sqlite@~58.0.17, applyNoticeReceipt(), CriticalNotice, pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending(), withReceipts() (+9 more)

### Community 6 - "Card"
Cohesion: 0.06
Nodes (65): clock, ConsultantData, daysLeft(), dm, dmClock(), Earnings, errorText(), FileKind (+57 more)

### Community 7 - "MorningWorkspace"
Cohesion: 0.11
Nodes (31): addRecheck(), latestNotice(), openAlerts(), openNotice(), updateNotice(), signalFeedback(), nextPond(), operation() (+23 more)

### Community 8 - "cycle-forms.tsx"
Cohesion: 0.24
Nodes (19): save(), cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond(), group() (+11 more)

### Community 9 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (45): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+37 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (60): reasonFor(), SyncTable, createDb(), createFarmWithOwner(), nextSyncSeq(), pgConstraint(), pgErrorCode(), pgErrorMessage() (+52 more)

### Community 11 - "advisers.tsx"
Cohesion: 0.14
Nodes (35): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+27 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (44): shadows, Palette, ThemeName, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps (+36 more)

### Community 13 - "AzText"
Cohesion: 0.13
Nodes (36): head(), top(), header(), askNotifications(), Dots(), Illustration(), Intro(), keyOf (+28 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (81): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+73 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "admin.controller.ts"
Cohesion: 0.05
Nodes (37): Account, customer, decision, Farm, fmt, look, median(), mobile (+29 more)

### Community 18 - "workspace.tsx"
Cohesion: 0.05
Nodes (15): AdvisorEntry(), AdvisorRow(), Row, Member, RoleKey, roundColumns, one(), Pond (+7 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "Button"
Cohesion: 0.09
Nodes (40): ManySheet(), DeskMax(), MaxSheet(), PreviewSheet(), ExportSheet(), Day, dm(), FeedSheetPanel() (+32 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "faDigits"
Cohesion: 0.15
Nodes (22): Rows(), Alert, OwnerCriticalAlerts(), ProtocolForm(), save(), Bill, BillPond, days() (+14 more)

### Community 23 - "ref_react"
Cohesion: 0.10
Nodes (24): Props, styles, Feedback, noBrowserOutline, Props, RouteTransition(), duration, easing (+16 more)

### Community 24 - "ref_react_native"
Cohesion: 0.12
Nodes (16): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+8 more)

### Community 26 - "errorMessage"
Cohesion: 0.10
Nodes (26): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+18 more)

### Community 27 - "advisor.controller.ts"
Cohesion: 0.13
Nodes (31): horizon(), LEVER_KEYS, LIMITS, overviewOf(), ensurePlan(), storeForecasts(), addDays(), ADVISOR (+23 more)

### Community 28 - "owner-home.tsx"
Cohesion: 0.10
Nodes (25): useWarmInventory(), Consultants, detailTitle(), fromRow(), OwnerDetail, Report, targetFromReport(), useReports() (+17 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.09
Nodes (46): clockAt(), correctable(), CorrectionForm(), save(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+38 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (26): population(), estimates(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount() (+18 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "model.ts"
Cohesion: 0.10
Nodes (20): importDraft(), object(), reasons, text(), BIOMETRY_DUE_DAYS, Confirmation, Context, emptyForm() (+12 more)

### Community 34 - "consultant/profile.tsx"
Cohesion: 0.12
Nodes (22): Consultant(), Tab, tabs, useConsultant(), year, consultantRole(), free(), historyLine() (+14 more)

### Community 35 - "feed-loans.tsx"
Cohesion: 0.10
Nodes (42): Pick(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+34 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.14
Nodes (25): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), text() (+17 more)

### Community 37 - "ref_phosphor_react_native"
Cohesion: 0.10
Nodes (28): ColorName, colors, radius, size, space, type, usage, zIndex (+20 more)

### Community 38 - "PondEntry"
Cohesion: 0.26
Nodes (16): inspect(), reading(), clockLabel(), PondEntry(), commitRow(), criticalNeedsResponse(), now(), number() (+8 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useAz"
Cohesion: 0.09
Nodes (25): Authed, FarmNote, DropCard(), PhotoPicker(), Section(), WaybillInput(), choose(), ConsultantCard() (+17 more)

### Community 42 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (32): ScenarioChart(), TrendChart(), axisDates(), ChartCard(), FeedChart(), OxygenChart(), ticksFor(), Correctable (+24 more)

### Community 43 - "feed-sheet.ts"
Cohesion: 0.18
Nodes (15): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+7 more)

### Community 44 - "TabBar.tsx"
Cohesion: 0.11
Nodes (19): Band, Pt, Day, NICE, runs(), FRAME, INSETS, EdgeFade() (+11 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.10
Nodes (11): localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync (+3 more)

### Community 46 - "sync/src/client.ts"
Cohesion: 0.15
Nodes (12): Entry, LocalRecord, LocalStore, OutboxStatus, syncFarm(), SyncReport, Entity, Change (+4 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "meal-round.tsx"
Cohesion: 0.06
Nodes (64): InventoryData, deliver(), Meal, prefix(), reasons, Row, Send, check() (+56 more)

### Community 50 - ".farm"
Cohesion: 0.16
Nodes (5): actionTitle(), AdvisorController, ConsultAdvisorController, pondOf(), Tx

### Community 51 - "Banner"
Cohesion: 0.16
Nodes (9): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), MotionPreference() (+1 more)

### Community 52 - "support.tsx"
Cohesion: 0.13
Nodes (26): ago(), Billing, BillRow, clock, daysAgo(), Device, Devices, LogRow (+18 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (26): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), make() (+18 more)

### Community 56 - "formatNumber"
Cohesion: 0.13
Nodes (27): asDate(), clock(), coverage(), Entry, grouped(), Inventory(), low(), submit() (+19 more)

### Community 57 - "day-close.tsx"
Cohesion: 0.19
Nodes (13): and(), ClosedDay(), DayCloseScreen(), names(), OwnerDaySummary(), label(), shortTask(), useOwnerDay() (+5 more)

### Community 58 - "notifications.tsx"
Cohesion: 0.14
Nodes (21): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+13 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (37): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+29 more)

### Community 60 - "customers.tsx"
Cohesion: 0.12
Nodes (22): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+14 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.12
Nodes (15): Authed, FakeServer, op(), uuid(), Transport, PullResponse, PushRequest, PushResponse (+7 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.22
Nodes (18): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+10 more)

### Community 64 - "api.ts"
Cohesion: 0.14
Nodes (14): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+6 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "corrections.controller.ts"
Cohesion: 0.12
Nodes (10): correction, CorrectionsController, FIELDS, Kind, kinds, numbers(), report, TABLES (+2 more)

### Community 67 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "ConsultantsController"
Cohesion: 0.24
Nodes (3): ConsultantsController, consultantSql(), rank()

### Community 70 - "SyncOp"
Cohesion: 0.21
Nodes (7): OpOutcome, SyncService, Tx, OpResult, parseOpData(), RejectReason, SyncOp

### Community 71 - "plan.tsx"
Cohesion: 0.21
Nodes (21): change(), dayName(), dm(), fmt(), n1(), pond(), reasonText(), Actions() (+13 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.15
Nodes (12): expo-splash-screen@~58.0.14, RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute() (+4 more)

### Community 73 - "mobile/package.json"
Cohesion: 0.04
Nodes (71): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-device@~58.0.5, expo-font@~58.0.12 (+63 more)

### Community 74 - "pond-directory.tsx"
Cohesion: 0.17
Nodes (19): nextRecheck(), harvestStale(), Queued, rejectionText(), StaleBanner(), useOpResult(), cycleDay(), DirectoryPond (+11 more)

### Community 75 - "theme-choice.tsx"
Cohesion: 0.12
Nodes (19): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+11 more)

### Community 76 - "record.ts"
Cohesion: 0.18
Nodes (14): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+6 more)

### Community 77 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "users.tsx"
Cohesion: 0.21
Nodes (14): dm, phone(), ROLE, UserRow, state(), ended(), Filter, FILTERS (+6 more)

### Community 81 - "session.tsx"
Cohesion: 0.23
Nodes (13): expo-secure-store@~58.0.3, Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession() (+5 more)

### Community 82 - "useSession"
Cohesion: 0.17
Nodes (17): useSession(), PageSkeleton(), useLoans(), useMealReceipts(), Loans(), amount(), dated(), Held (+9 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "feed-sheet.data.ts"
Cohesion: 0.12
Nodes (8): FeedSheetController, FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), SheetDay

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "alert-history.tsx"
Cohesion: 0.23
Nodes (12): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+4 more)

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - "advisor.data.ts"
Cohesion: 0.19
Nodes (12): consultFarm(), FarmPonds, InputRow, loadFarm(), PLAN_READY, ponds(), shrimp(), AdvisorPond (+4 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "Card"
Cohesion: 0.29
Nodes (12): addDays(), critical(), FarmToday(), NoteForm(), save(), num(), Pond, PondCard() (+4 more)

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - ".report"
Cohesion: 0.18
Nodes (4): clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier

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

### Community 122 - "DeskTable"
Cohesion: 0.31
Nodes (8): DeskTable(), useRead(), EarningsPage(), Item, monthName(), period(), status(), tracking()

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "checkStorage"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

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

### Community 133 - "pondTitle"
Cohesion: 0.19
Nodes (15): Access, Shell(), pondTitle(), decimal(), Dest, DestSheet(), group(), JoinAsk() (+7 more)

### Community 134 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 136 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 137 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 139 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 140 - "FarmTeam"
Cohesion: 0.28
Nodes (14): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+6 more)

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 144 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @types/react@~19.3.0, typescript@~6.0.3, @types/react, typescript

### Community 145 - "NotificationSettings"
Cohesion: 0.60
Nodes (5): NotificationSettings(), on(), save(), t(), toggle()

### Community 149 - "sync-status.tsx"
Cohesion: 0.19
Nodes (11): entityName, QueueItem, queueItems(), clock(), name(), span(), reasonOf(), reasons (+3 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1166 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `pondTitle`, `Card`, `MorningWorkspace`, `cycle-forms.tsx`, `consultant/profile.tsx`, `advisers.tsx`, `ui/src/index.ts`, `history-import.tsx`, `NotificationSettings`, `Button`, `sync-status.tsx`, `ref_react`, `owner-home.tsx`, `corrections.tsx`, `model.ts`, `consultant/profile.tsx`, `feed-loans.tsx`, `thresholds.tsx`, `ref_phosphor_react_native`, `useAz`, `owner-pond.tsx`, `TabBar.tsx`, `meal-round.tsx`, `support.tsx`, `cycle-reports.tsx`, `formatNumber`, `day-close.tsx`, `notifications.tsx`, `customers.tsx`, `MealRound`, `plan.tsx`, `pond-directory.tsx`, `theme-choice.tsx`, `users.tsx`, `useSession`, `alert-history.tsx`, `Card`, `DeskTable`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.047357198967568175 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `restore-drill.e2e.test.ts`, `schema.ts`, `admin.controller.ts`, `history.controller.ts`, `.add`, `advisor.controller.ts`, `.farm`, `corrections.controller.ts`, `ConsultantsController`, `SyncOp`, `FeedLoansController`, `.record`, `feed-sheet.data.ts`, `.invite`, `.close`, `.summary`, `advisor.data.ts`, `CycleReportsController`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.0408483896307934 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `app.module.ts`, `corrections.controller.ts`, `.summary`, `ConsultantsController`, `.close`, `FeedLoansController`, `.record`, `admin.controller.ts`, `.farm`, `AuthService`, `feed-sheet.data.ts`, `history.controller.ts`, `.invite`, `.add`, `advisor.controller.ts`, `rollback.test.ts`, `.push`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02545579635362917 - nodes in this community are weakly interconnected._