# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 427 files · ~549,266 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3633 nodes · 12456 edges · 162 communities (127 shown, 35 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc6fa286`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- auth.e2e.test.ts
- owner.tsx
- consultants.tsx
- storekeeper.tsx
- Card
- MorningWorkspace
- daily-records.tsx
- account.tsx
- schema.ts
- Sheet
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- rollback.e2e.test.ts
- AuthService
- sync.e2e.test.ts
- history.controller.ts
- subscription.tsx
- ref_react
- ref_react_native
- pgErrorCode
- errorMessage
- advisor.controller.ts
- owner-home.tsx
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- meal-round.tsx
- Card
- AzText
- thresholds.tsx
- NumberField.tsx
- PondEntry
- expo
- useAz
- ref_pg
- owner-pond.tsx
- feed-sheet.ts
- TabBar.tsx
- sync-provider.tsx
- syncFarm
- check
- playwright
- notes.tsx
- .farm
- Banner
- restore-drill.e2e.test.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- ref_vitest
- write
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
- subscription.e2e.test.ts
- _layout.tsx
- dependencies
- formatNumber
- theme-choice.tsx
- record.ts
- typed.test.ts
- FeedLoansController
- .record
- pond-charts.tsx
- session.tsx
- useSession
- sync/package.json
- morning-round.check.cjs
- feed-sheet.data.ts
- ui/package.json
- .upload
- .invite
- compilerOptions
- OxygenAlertsController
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
- advisor.controller.ts
- tasks
- KavenegarSmsSender
- withUser
- compilerOptions
- home.tsx
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- uuidv7
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- load-fonts.web.ts
- AlertHistoryController
- ListGroup
- metro.config.js
- admin.e2e.test.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- @tanstack/react-query
- Run locally
- scripts
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- react-native
- react-native-safe-area-context
- FarmTeam
- react-native-svg
- react-native-web.d.ts
- mobile/package.json
- HealthController
- deviceLabel
- Sync
- targetFromReport
- workspace.tsx
- expo-font@~58.0.12
- expo-glass-effect@~58.0.5
- expo-haptics
- expo-image
- expo-image-picker
- expo-splash-screen
- expo-symbols@~58.0.5
- expo-web-browser@~58.0.8
- react@19.3.0
- react-native-gesture-handler@~3.3.0
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 307 edges
2. `faDigits()` - 276 edges
3. `useAz()` - 248 edges
4. `Button()` - 184 edges
5. `ListGroup()` - 143 edges
6. `ListRow()` - 143 edges
7. `AccessClaims` - 138 edges
8. `Auth` - 130 edges
9. `withUser()` - 123 edges
10. `MorningWorkspace()` - 113 edges

## Surprising Connections (you probably didn't know these)
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (162 total, 35 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.05
Nodes (70): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+62 more)

### Community 1 - "AccessClaims"
Cohesion: 0.07
Nodes (7): Auth, AccessClaims, AdminController, planTargets(), MeController, NotificationsController, ReviewController

### Community 2 - "auth.e2e.test.ts"
Cohesion: 0.12
Nodes (18): reflect-metadata@^0.2.2, AppModule, loadConfig(), app, config, ClientErrorNotice, http(), invite() (+10 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (74): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+66 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (50): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+42 more)

### Community 5 - "storekeeper.tsx"
Cohesion: 0.10
Nodes (26): Admin(), More, MORE, Tab, tabs, Logo(), SignOutButton(), ThemeCard() (+18 more)

### Community 6 - "Card"
Cohesion: 0.07
Nodes (78): Consultant(), Tab, tabs, clock, daysLeft(), dm, dmClock(), Earnings (+70 more)

### Community 7 - "MorningWorkspace"
Cohesion: 0.09
Nodes (35): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), nextPond() (+27 more)

### Community 8 - "daily-records.tsx"
Cohesion: 0.10
Nodes (23): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+15 more)

### Community 9 - "account.tsx"
Cohesion: 0.14
Nodes (21): farmRoleNames(), names, Me, SignOutAction(), AccountMenu(), Device, pendingCounts(), AccountProfile() (+13 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (63): Model, correction, FIELDS, Kind, kinds, report, SyncTable, TABLES (+55 more)

### Community 11 - "Sheet"
Cohesion: 0.07
Nodes (74): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+66 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (40): ColorName, radius, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize (+32 more)

### Community 13 - "AzText"
Cohesion: 0.09
Nodes (43): top(), header(), and(), ClosedDay(), DayCloseScreen(), names(), OwnerDaySummary(), label() (+35 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (77): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+69 more)

### Community 15 - "api/package.json"
Cohesion: 0.06
Nodes (42): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+34 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "admin.controller.ts"
Cohesion: 0.05
Nodes (37): Account, customer, decision, Farm, fmt, look, median(), mobile (+29 more)

### Community 18 - "rollback.e2e.test.ts"
Cohesion: 0.15
Nodes (14): DevSmsSender, SMS, SupportAlert, http(), push(), signIn(), createDb(), createFarmWithOwner() (+6 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "sync.e2e.test.ts"
Cohesion: 0.10
Nodes (6): B, http(), L, pull(), push(), signIn()

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "subscription.tsx"
Cohesion: 0.09
Nodes (38): confirm(), save(), Rows(), Day, dm(), FeedSheetPanel(), save(), FIELDS (+30 more)

### Community 23 - "ref_react"
Cohesion: 0.09
Nodes (26): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+18 more)

### Community 24 - "ref_react_native"
Cohesion: 0.11
Nodes (19): size, Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe() (+11 more)

### Community 25 - "pgErrorCode"
Cohesion: 0.09
Nodes (6): PondsController, ThresholdsController, reasonFor(), pgConstraint(), pgErrorCode(), pgErrorMessage()

### Community 26 - "errorMessage"
Cohesion: 0.09
Nodes (24): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+16 more)

### Community 27 - "advisor.controller.ts"
Cohesion: 0.13
Nodes (25): day(), addDays(), ADVISOR, avg(), clamp(), cycleDay(), daysBetween(), Forecast (+17 more)

### Community 28 - "owner-home.tsx"
Cohesion: 0.14
Nodes (18): useWarmInventory(), Consultants, useReports(), useOwnerDay(), OwnerCriticalProtocol(), clock(), critical(), dated() (+10 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.15
Nodes (30): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+22 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "meal-round.tsx"
Cohesion: 0.06
Nodes (33): Meal, reasons, Row, Send, Local, Props, applyNoticeReceipt(), pendingNotices() (+25 more)

### Community 34 - "Card"
Cohesion: 0.10
Nodes (27): ConsultantData, FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft (+19 more)

### Community 35 - "AzText"
Cohesion: 0.07
Nodes (73): Pick(), useSession(), head(), addDays(), ArrivalForm(), between(), cache, clock() (+65 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.13
Nodes (26): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), text() (+18 more)

### Community 37 - "NumberField.tsx"
Cohesion: 0.16
Nodes (16): InputCell(), cleanNumberInput(), DECIMAL, THOUSANDS, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps (+8 more)

### Community 38 - "PondEntry"
Cohesion: 0.15
Nodes (24): signalFeedback(), importDraft(), object(), reasons, text(), emptyForm(), Form, inspect() (+16 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useAz"
Cohesion: 0.17
Nodes (13): Wheel(), Checkbox(), CheckboxProps, Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton (+5 more)

### Community 41 - "ref_pg"
Cohesion: 0.16
Nodes (9): setup(), vitest, ProvidedContext, bootstrap(), rotateSyncEpochs(), createTestDatabase(), setup(), vitest (+1 more)

### Community 42 - "owner-pond.tsx"
Cohesion: 0.12
Nodes (24): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+16 more)

### Community 43 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (16): feedRate(), div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg() (+8 more)

### Community 44 - "TabBar.tsx"
Cohesion: 0.15
Nodes (15): FRAME, INSETS, hex(), homeIndicatorBand(), mix(), statusBand(), useFooterBottom(), hoverFade (+7 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (9): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem, SyncProvider() (+1 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "notes.tsx"
Cohesion: 0.13
Nodes (26): choose(), save(), fromAny(), pick(), Waybill, WaybillInput(), choose(), capture() (+18 more)

### Community 50 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 51 - "Banner"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 52 - "restore-drill.e2e.test.ts"
Cohesion: 0.12
Nodes (9): Api, appUrlOf(), Counts, dbUrl(), ownerUrlOf(), pgDump, pgRestore, report (+1 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.18
Nodes (29): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet() (+21 more)

### Community 56 - "ref_vitest"
Cohesion: 0.21
Nodes (9): schema, formatIranMobile(), normalizeIranMobile(), toAsciiDigits(), toPersianDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText() (+1 more)

### Community 57 - "write"
Cohesion: 0.10
Nodes (27): cancel(), choose(), submit(), deliver(), useMealReceipts(), check(), queueWaybill(), sendWaybills() (+19 more)

### Community 58 - "notifications.tsx"
Cohesion: 0.15
Nodes (20): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+12 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (37): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+29 more)

### Community 60 - "customers.tsx"
Cohesion: 0.12
Nodes (23): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+15 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.12
Nodes (21): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+13 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.10
Nodes (30): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+22 more)

### Community 64 - "api.ts"
Cohesion: 0.11
Nodes (17): expo-constants@~58.0.16, expo-crypto@~58.0.8, noteResponse(), api(), BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler (+9 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "ConsultantsController"
Cohesion: 0.21
Nodes (3): ConsultantsController, consultantSql(), rank()

### Community 70 - "SyncOp"
Cohesion: 0.21
Nodes (7): OpOutcome, SyncService, Tx, OpResult, parseOpData(), RejectReason, SyncOp

### Community 71 - "subscription.e2e.test.ts"
Cohesion: 0.19
Nodes (11): POND_MONTH_PRICE, Bill, confirm(), http(), lastCode(), normal(), path(), report() (+3 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.12
Nodes (16): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+8 more)

### Community 73 - "dependencies"
Cohesion: 0.06
Nodes (33): dependencies, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-file-system@~58.0.16, @expo-google-fonts/vazirmatn@^0.4.1, expo-localization@~58.0.5, expo-notifications@~58.1.11, expo-router@~58.0.31 (+25 more)

### Community 74 - "formatNumber"
Cohesion: 0.09
Nodes (56): nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond() (+48 more)

### Community 75 - "theme-choice.tsx"
Cohesion: 0.17
Nodes (13): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+5 more)

### Community 76 - "record.ts"
Cohesion: 0.16
Nodes (18): save(), save(), save(), checked(), createOp(), deleteOp(), InvalidRecord, newId() (+10 more)

### Community 77 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (12): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), Day, FeedChart() (+4 more)

### Community 81 - "session.tsx"
Cohesion: 0.23
Nodes (12): Ctx, Session, SessionProvider(), State, Tokens, ApiError, createServerReads(), clearSession() (+4 more)

### Community 82 - "useSession"
Cohesion: 0.27
Nodes (12): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+4 more)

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
Cohesion: 0.24
Nodes (11): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+3 more)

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
Cohesion: 0.14
Nodes (15): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord (+7 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - "advisor.controller.ts"
Cohesion: 0.16
Nodes (20): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+12 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "withUser"
Cohesion: 0.11
Nodes (6): ConsultantController, mask(), CycleReportsController, dayNo(), yearOf(), withUser()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "home.tsx"
Cohesion: 0.29
Nodes (7): equal(), initialView, Marker, useWorkspaceNavigation(), View, FarmHome(), HomeScreen()

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "uuidv7"
Cohesion: 0.20
Nodes (6): clientErrorFingerprint(), dayOps(), create(), RFC-9562, uuidv7(), uuidv7Time()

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

### Community 122 - "ListGroup"
Cohesion: 0.28
Nodes (14): AccessPage(), AdvisorEntry(), AdvisorRow(), useRead(), EarningsPage(), Item, monthName(), period() (+6 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "admin.e2e.test.ts"
Cohesion: 0.52
Nodes (5): http(), invite(), lastCode(), normal(), signIn()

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

### Community 133 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, typecheck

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
Cohesion: 0.23
Nodes (16): PageSkeleton(), FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor() (+8 more)

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 144 - "mobile/package.json"
Cohesion: 0.07
Nodes (29): @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, expo-linking@~58.0.17, expo-system-ui@~58.0.7, react-dom@19.3.0, react-native@0.88.1, react-native-safe-area-context@~5.11.1 (+21 more)

### Community 146 - "deviceLabel"
Cohesion: 0.40
Nodes (5): expo-device@~58.0.5, deviceLabel(), verify(), webDeviceLabel(), expo-device

### Community 148 - "targetFromReport"
Cohesion: 0.50
Nodes (4): fromRow(), targetFromReport(), keep(), openReport()

### Community 149 - "workspace.tsx"
Cohesion: 0.09
Nodes (31): receiptLabel(), database(), open(), read(), entityName, PhoneCard(), QueueItem, queueItems() (+23 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1149 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **35 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `storekeeper.tsx`, `Card`, `MorningWorkspace`, `daily-records.tsx`, `account.tsx`, `Sheet`, `FarmTeam`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `workspace.tsx`, `subscription.tsx`, `owner-home.tsx`, `corrections.tsx`, `meal-round.tsx`, `Card`, `AzText`, `thresholds.tsx`, `NumberField.tsx`, `PondEntry`, `useAz`, `owner-pond.tsx`, `TabBar.tsx`, `notes.tsx`, `cycle-reports.tsx`, `write`, `notifications.tsx`, `customers.tsx`, `MealRound`, `_layout.tsx`, `formatNumber`, `pond-charts.tsx`, `useSession`, `alert-history.tsx`, `home.tsx`, `ListGroup`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.048539057841383425 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `storekeeper.tsx`, `Card`, `MorningWorkspace`, `daily-records.tsx`, `account.tsx`, `Sheet`, `FarmTeam`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `workspace.tsx`, `subscription.tsx`, `ref_react`, `ref_react_native`, `errorMessage`, `owner-home.tsx`, `corrections.tsx`, `meal-round.tsx`, `Card`, `AzText`, `thresholds.tsx`, `NumberField.tsx`, `PondEntry`, `TabBar.tsx`, `notes.tsx`, `Banner`, `cycle-reports.tsx`, `write`, `notifications.tsx`, `customers.tsx`, `MealRound`, `_layout.tsx`, `formatNumber`, `theme-choice.tsx`, `pond-charts.tsx`, `ListGroup`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.07364185110663984 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withUser` to `app.module.ts`, `AccessClaims`, `schema.ts`, `admin.controller.ts`, `rollback.e2e.test.ts`, `history.controller.ts`, `pgErrorCode`, `.farm`, `restore-drill.e2e.test.ts`, `corrections.controller.ts`, `ConsultantsController`, `SyncOp`, `FeedLoansController`, `.record`, `feed-sheet.data.ts`, `.upload`, `.invite`, `OxygenAlertsController`, `.close`, `.summary`, `advisor.controller.ts`, `AlertHistoryController`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `auth.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11965811965811966 - nodes in this community are weakly interconnected._