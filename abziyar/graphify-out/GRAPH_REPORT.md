# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 426 files · ~547,714 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3588 nodes · 12453 edges · 169 communities (122 shown, 47 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0117161c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- meal-round.tsx
- Card
- workspace.tsx
- formatNumber
- consultant/profile.tsx
- schema.ts
- AzText
- ui/src/index.ts
- BackButton
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- history-parse.ts
- AuthService
- Sheet
- history.controller.ts
- NumberField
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
- support.tsx
- signup.tsx
- Button
- thresholds.tsx
- ref_phosphor_react_native
- .farm
- expo
- useAz
- inventory.tsx
- owner-pond.tsx
- feed-sheet.ts
- storekeeper.tsx
- sync-provider.tsx
- sync/src/index.ts
- check
- playwright
- write
- daily-records.tsx
- ThemeProvider.tsx
- protocol.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- ConsultantsController
- faDigits
- notifications.tsx
- entities.ts
- customers.tsx
- advisor.ts
- component-motion.check.cjs
- MealRound
- api.ts
- tokens/src/index.ts
- mobile/package.json
- error-queue.test.ts
- tokens/package.json
- TabBar.tsx
- SyncOp
- testing.ts
- _layout.tsx
- dependencies
- ListGroup
- theme-choice.tsx
- record.ts
- typed.test.ts
- FeedLoansController
- .record
- sqlite-store.ts
- session.tsx
- owner-staff.tsx
- sync/package.json
- morning-round.check.cjs
- alert-history.tsx
- ui/package.json
- devDependencies
- .invite
- compilerOptions
- normalizeIranMobile
- .close
- owner-review.tsx
- domain/package.json
- peerDependencies
- .push
- MemoryStore
- ref_node_assert
- Props
- view.test.ts
- .summary
- advisor-fixture.cjs
- syncFarm
- Sheet.tsx
- tasks
- KavenegarSmsSender
- CycleReportsController
- compilerOptions
- otp-input.tsx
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
- OxygenAlertsController
- metro.config.js
- Sync
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- @tanstack/react-query
- Run locally
- expo-notifications
- Props
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- react-native
- react-native-safe-area-context
- react-native-svg
- react-native-web.d.ts
- @abziyar/domain@workspace:*
- @abziyar/sync@workspace:*
- @abziyar/tokens@workspace:*
- @abziyar/ui@workspace:*
- expo-crypto
- expo-file-system
- @expo-google-fonts/vazirmatn@^0.4.1
- expo-image
- expo-image-picker
- expo-linking@~58.0.17
- expo-secure-store
- expo-splash-screen
- expo-symbols@~58.0.5
- expo-system-ui@~58.0.7
- @expo/ui@~58.0.28
- expo-web-browser@~58.0.8
- phosphor-react-native@3.0.6
- react@19.3.0
- react-native@0.88.1
- react-native-gesture-handler@~3.3.0
- react-native-reanimated@4.7.1
- react-native-web@~0.21.4
- react-native-worklets@0.13.0
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 305 edges
2. `faDigits()` - 275 edges
3. `useAz()` - 245 edges
4. `Button()` - 186 edges
5. `ListGroup()` - 141 edges
6. `ListRow()` - 141 edges
7. `AccessClaims` - 138 edges
8. `Auth` - 130 edges
9. `withUser()` - 124 edges
10. `MorningWorkspace()` - 107 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (169 total, 47 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (76): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+68 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (12): Auth, AccessClaims, AdminController, planTargets(), ConsultantController, mask(), MeController, NotificationsController (+4 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (75): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, ClientErrorNotice (+67 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (69): Accuracy, change(), CONFIDENCE, dayName(), dm(), fmt(), Horizon, horizonAt() (+61 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.05
Nodes (67): addMonths(), answerBy(), clock, Consultant, ConsultantsPage(), act(), cancel(), end() (+59 more)

### Community 5 - "meal-round.tsx"
Cohesion: 0.07
Nodes (53): Meal, reasons, Row, Send, applyNoticeReceipt(), CriticalNotice, pendingNotices(), RECHECK_MINUTES (+45 more)

### Community 6 - "Card"
Cohesion: 0.08
Nodes (67): clock, ConsultantData, daysLeft(), dm, dmClock(), Earnings, errorText(), isToday() (+59 more)

### Community 7 - "workspace.tsx"
Cohesion: 0.06
Nodes (58): useMealReceipts(), addRecheck(), openAlerts(), openNotice(), updateNotice(), needsReceipt(), signalFeedback(), nextPond() (+50 more)

### Community 8 - "formatNumber"
Cohesion: 0.09
Nodes (61): latestNotice(), nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow() (+53 more)

### Community 9 - "consultant/profile.tsx"
Cohesion: 0.08
Nodes (51): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+43 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (62): Model, correction, FIELDS, Kind, kinds, report, SyncTable, TABLES (+54 more)

### Community 11 - "AzText"
Cohesion: 0.11
Nodes (53): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+45 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.10
Nodes (36): radius, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES (+28 more)

### Community 13 - "BackButton"
Cohesion: 0.09
Nodes (44): top(), header(), and(), ClosedDay(), DayCloseScreen(), OwnerDaySummary(), label(), shortTask() (+36 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.08
Nodes (42): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+34 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "admin.controller.ts"
Cohesion: 0.06
Nodes (29): Account, customer, decision, Farm, fmt, look, median(), mobile (+21 more)

### Community 18 - "history-parse.ts"
Cohesion: 0.10
Nodes (38): setField(), active(), blank(), build(), Built, Cell, Column, DateRead (+30 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "Sheet"
Cohesion: 0.10
Nodes (34): ManySheet(), fromAny(), pick(), WaybillInput(), choose(), ReportForm(), ExportSheet(), capture() (+26 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.11
Nodes (17): Counts, create, day, extra, fix, HistoryController, kg, parse() (+9 more)

### Community 22 - "NumberField"
Cohesion: 0.09
Nodes (31): DeskMax(), FeeSheet(), save(), MaxSheet(), save(), ready(), PondBiometry(), load() (+23 more)

### Community 23 - "ref_react"
Cohesion: 0.12
Nodes (15): Props, RouteTransition(), colors, duration, easing, space, type, usage (+7 more)

### Community 24 - "ref_react_native"
Cohesion: 0.11
Nodes (19): size, Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe() (+11 more)

### Community 25 - "pgErrorCode"
Cohesion: 0.06
Nodes (4): FeedSheetController, PondsController, ThresholdsController, pgErrorCode()

### Community 26 - "errorMessage"
Cohesion: 0.13
Nodes (24): Verify(), AuthFrame(), RememberBrowser(), OtpInput(), usePhoneCaret(), confirm(), save(), commitName() (+16 more)

### Community 27 - "advisor.controller.ts"
Cohesion: 0.13
Nodes (26): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+18 more)

### Community 28 - "owner-home.tsx"
Cohesion: 0.12
Nodes (22): useSession(), useWarmInventory(), Consultants, useReports(), useOwnerDay(), Alert, OwnerCriticalAlerts(), OwnerCriticalProtocol() (+14 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.11
Nodes (32): CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow(), DEPENDENT (+24 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (26): population(), estimates(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount() (+18 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.12
Nodes (27): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+19 more)

### Community 33 - "support.tsx"
Cohesion: 0.11
Nodes (27): ago(), Billing, BillRow, clock, ConsultantRow, Consultants, daysAgo(), Device (+19 more)

### Community 34 - "signup.tsx"
Cohesion: 0.11
Nodes (25): sign(), FileKind, TOPICS, digits(), DOCS, docState(), Draft, DropCard() (+17 more)

### Community 35 - "Button"
Cohesion: 0.15
Nodes (29): head(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+21 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.13
Nodes (26): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), text() (+18 more)

### Community 37 - "ref_phosphor_react_native"
Cohesion: 0.14
Nodes (18): ColorName, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus() (+10 more)

### Community 38 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useAz"
Cohesion: 0.12
Nodes (21): Aurora(), Blob, Pool(), useDrift(), Ripple(), Authed, FarmNote, AnimatedPressable (+13 more)

### Community 41 - "inventory.tsx"
Cohesion: 0.13
Nodes (26): useLoans(), asDate(), clock(), coverage(), Entry, grouped(), Inventory(), low() (+18 more)

### Community 42 - "owner-pond.tsx"
Cohesion: 0.12
Nodes (25): Correctable, Target, ago(), between(), methods, monthDay(), one(), OwnerPond() (+17 more)

### Community 43 - "feed-sheet.ts"
Cohesion: 0.13
Nodes (22): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), div(), farmHarvest() (+14 more)

### Community 44 - "storekeeper.tsx"
Cohesion: 0.11
Nodes (19): Logo(), PageSkeleton(), OpenLoans(), Loans(), Storekeeper(), head(), tabs, Support() (+11 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.12
Nodes (10): localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem (+2 more)

### Community 46 - "sync/src/index.ts"
Cohesion: 0.14
Nodes (16): Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse, PushRequest (+8 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.08
Nodes (24): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+16 more)

### Community 49 - "write"
Cohesion: 0.15
Nodes (21): cancel(), sendWaybills(), queuedAfter(), Local, Props, sendNotePhotos(), database(), keys() (+13 more)

### Community 50 - "daily-records.tsx"
Cohesion: 0.12
Nodes (23): clockAt(), correctable(), HistoryList(), OwnerDetailBody(), OwnerPill(), ReportFacts(), useHistory(), DailyRecords() (+15 more)

### Community 51 - "ThemeProvider.tsx"
Cohesion: 0.10
Nodes (17): shadows, Palette, ThemeName, App(), only, q, Fixture(), TurboModuleRegistry (+9 more)

### Community 52 - "protocol.ts"
Cohesion: 0.09
Nodes (21): Row, Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS (+13 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (22): Authed, compare(), CycleReports(), dm(), esc(), make(), forecast(), grams() (+14 more)

### Community 56 - "ConsultantsController"
Cohesion: 0.24
Nodes (3): ConsultantsController, consultantSql(), rank()

### Community 57 - "faDigits"
Cohesion: 0.16
Nodes (22): ponds(), Band, Pt, ScenarioChart(), TrendChart(), clockFa(), follow(), axisDates() (+14 more)

### Community 58 - "notifications.tsx"
Cohesion: 0.14
Nodes (21): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+13 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 60 - "customers.tsx"
Cohesion: 0.13
Nodes (19): area(), CustomerPhone(), depth(), digits(), Draft, e164(), EMPTY, Filter (+11 more)

### Community 61 - "advisor.ts"
Cohesion: 0.13
Nodes (20): ADVISOR, avg(), clamp(), daysBetween(), feedRate(), Forecast, ForecastPoint, horizonDays() (+12 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.20
Nodes (19): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+11 more)

### Community 64 - "api.ts"
Cohesion: 0.13
Nodes (15): noteResponse(), api(), API_URL, ApiError, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler (+7 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): expo-device@~58.0.5, expo-haptics@~58.0.8, expo-status-bar@~58.0.5, react-native-safe-area-context@~5.11.1, react-native-screens@~4.30.1, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 67 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "TabBar.tsx"
Cohesion: 0.15
Nodes (14): FRAME, INSETS, EdgeFade(), hex(), homeIndicatorBand(), mix(), statusBand(), useFooterBottom() (+6 more)

### Community 70 - "SyncOp"
Cohesion: 0.22
Nodes (4): OpOutcome, SyncService, OpResult, SyncOp

### Community 71 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute(), RouteTransition() (+1 more)

### Community 73 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, expo-blur@~58.0.6, expo-constants@~58.0.16, expo-font@~58.0.12, expo-glass-effect@~58.0.5, expo-localization@~58.0.5, expo-router@~58.0.31, react-dom@19.3.0 (+9 more)

### Community 74 - "ListGroup"
Cohesion: 0.24
Nodes (16): AdvisorEntry(), AdvisorRow(), Steps(), CycleReport(), PondCycles(), useReports(), yearFa(), NotificationSettings() (+8 more)

### Community 75 - "theme-choice.tsx"
Cohesion: 0.17
Nodes (13): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+5 more)

### Community 76 - "record.ts"
Cohesion: 0.18
Nodes (15): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+7 more)

### Community 77 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "sqlite-store.ts"
Cohesion: 0.18
Nodes (10): expo-sqlite@~58.0.17, readLegacy(), OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord, ViewRecord (+2 more)

### Community 81 - "session.tsx"
Cohesion: 0.23
Nodes (13): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), browserRemembered(), clearSession() (+5 more)

### Community 82 - "owner-staff.tsx"
Cohesion: 0.29
Nodes (15): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+7 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.15
Nodes (12): assert, { chromium, webkit }, fs, main(), { once }, path, run(), assert (+4 more)

### Community 85 - "alert-history.tsx"
Cohesion: 0.23
Nodes (12): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+4 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 87 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "normalizeIranMobile"
Cohesion: 0.29
Nodes (9): schema, InviteForm(), send(), normalizeIranMobile(), toAsciiDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText() (+1 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "owner-review.tsx"
Cohesion: 0.27
Nodes (12): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+4 more)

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
Cohesion: 0.27
Nodes (7): Morning rounds, Push: `POST /sync/push`, applied(), create(), del(), opId(), update()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 103 - "Sheet.tsx"
Cohesion: 0.36
Nodes (7): Frame(), SheetAction(), SheetNote(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton()

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "otp-input.tsx"
Cohesion: 0.29
Nodes (4): Props, styles, Feedback, noBrowserOutline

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

### Community 136 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 137 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 138 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 139 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1122 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **47 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `restore-drill.e2e.test.ts`, `.summary`, `.farm`, `SyncOp`, `.invite`, `CycleReportsController`, `.close`, `schema.ts`, `FeedLoansController`, `.record`, `admin.controller.ts`, `history.controller.ts`, `ConsultantsController`, `pgErrorCode`, `advisor.controller.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03991841491841492 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `meal-round.tsx`, `Card`, `workspace.tsx`, `formatNumber`, `consultant/profile.tsx`, `AzText`, `ui/src/index.ts`, `BackButton`, `history-import.tsx`, `history-parse.ts`, `Sheet`, `NumberField`, `ref_react_native`, `owner-home.tsx`, `corrections.tsx`, `support.tsx`, `signup.tsx`, `Button`, `thresholds.tsx`, `ref_phosphor_react_native`, `useAz`, `inventory.tsx`, `owner-pond.tsx`, `storekeeper.tsx`, `write`, `daily-records.tsx`, `cycle-reports.tsx`, `notifications.tsx`, `customers.tsx`, `MealRound`, `ListGroup`, `owner-staff.tsx`, `alert-history.tsx`, `owner-review.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.040833597799640325 - nodes in this community are weakly interconnected._
- **Why does `uuidv7()` connect `restore-drill.e2e.test.ts` to `app.module.ts`, `AccessClaims`, `api.ts`, `meal-round.tsx`, `schema.ts`, `record.ts`, `.report`, `AuthService`, `Sheet`, `corrections.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.036698412698412695 - nodes in this community are weakly interconnected._