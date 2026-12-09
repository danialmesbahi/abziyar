# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 432 files · ~565,420 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3708 nodes · 12417 edges · 144 communities (115 shown, 29 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0ce31539`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- withUser
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListGroup
- Card
- feed-sheet.ts
- AdminController
- Sheet
- schema.ts
- cycle-forms.tsx
- NumberField
- meal-round.tsx
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- net.ts
- .correct
- AuthService
- syncFarm
- history.controller.ts
- restore-drill.e2e.test.ts
- admin.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- ref_react_native
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- notes.tsx
- SqliteStore
- AzText
- thresholds.tsx
- react-native-svg
- AzText
- expo
- owner-pond.tsx
- devDependencies
- client-errors.controller.ts
- session.tsx
- useAz
- sync-provider.tsx
- DailyRecords
- check
- playwright
- history-parse.ts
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
- signup.tsx
- error-queue.test.ts
- tokens/src/index.ts
- workspace.tsx
- MorningWorkspace
- tokens/package.json
- .upload
- Tx
- theme-choice.tsx
- _layout.tsx
- notifications.tsx
- cycle-forms.tsx
- pond-charts.tsx
- view.test.ts
- Wizard
- .push
- .record
- component-motion.check.cjs
- main.tsx
- AlertHistoryController
- sync/package.json
- morning-round.check.cjs
- corrections.controller.ts
- devDependencies
- contrast.ts
- .invite
- compilerOptions
- TabBar.tsx
- .close
- ui/package.json
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- NotificationsController
- HistoryImport
- advisor-fixture.cjs
- error-report.ts
- owner-home.tsx
- tasks
- deviceLabel
- CycleReportsController
- compilerOptions
- normalizeIranMobile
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
- .report
- OxygenAlertsController
- ReviewController
- metro.config.js
- typed.test.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- PondSummaryController
- Run locally
- @expo/ui
- react-native
- react-native-web.d.ts
- ref_react
- KavenegarSmsSender
- day-close.ts
- .set
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 280 edges
2. `faDigits()` - 243 edges
3. `useAz()` - 220 edges
4. `Button()` - 165 edges
5. `AccessClaims` - 139 edges
6. `Auth` - 131 edges
7. `ListRow()` - 128 edges
8. `ListGroup()` - 127 edges
9. `withUser()` - 121 edges
10. `useSession()` - 108 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (144 total, 29 thin omitted)

### Community 0 - "Db"
Cohesion: 0.07
Nodes (59): AuthedRequest, AuthGuard, CONFIG, DB, POOL, HistoryAlert, CONSULT_SHARE, fee (+51 more)

### Community 1 - "withUser"
Cohesion: 0.16
Nodes (3): ConsultantController, mask(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (44): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, http() (+36 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (69): ponds(), Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt() (+61 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (55): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+47 more)

### Community 5 - "ListGroup"
Cohesion: 0.07
Nodes (67): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+59 more)

### Community 6 - "Card"
Cohesion: 0.07
Nodes (68): clock, ConsultantData, daysLeft(), dm, dmClock(), Earnings, errorText(), isToday() (+60 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.08
Nodes (23): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), MeController, div() (+15 more)

### Community 8 - "AdminController"
Cohesion: 0.22
Nodes (4): Auth, AdminController, median(), monthKey()

### Community 9 - "Sheet"
Cohesion: 0.06
Nodes (101): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+93 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (68): planTargets(), Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), nextSyncSeq(), pgConstraint() (+60 more)

### Community 11 - "cycle-forms.tsx"
Cohesion: 0.05
Nodes (41): nextRecheck(), EmptyPond(), harvestStale(), Queued, rejectionText(), StaleBanner(), useOpResult(), Filter (+33 more)

### Community 12 - "NumberField"
Cohesion: 0.17
Nodes (16): useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus(), NumberField() (+8 more)

### Community 13 - "meal-round.tsx"
Cohesion: 0.06
Nodes (42): cancel(), choose(), Meal, prefix(), reasons, Row, Send, useMealReceipts() (+34 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.09
Nodes (32): Counts, Cycle, span(), Page, Summary, when(), setField(), active() (+24 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "net.ts"
Cohesion: 0.12
Nodes (19): expo-file-system@~58.0.16, entityName, QueueItem, queueItems(), clock(), name(), span(), reasonOf() (+11 more)

### Community 19 - "AuthService"
Cohesion: 0.08
Nodes (17): AuthController, MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthService, fail() (+9 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.06
Nodes (26): setup(), vitest, ProvidedContext, Api, appUrlOf(), Counts, dayOps(), dbUrl() (+18 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.10
Nodes (26): Account, customer, decision, Farm, fmt, look, mobile, older() (+18 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.16
Nodes (15): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+7 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (28): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+20 more)

### Community 27 - "ref_react_native"
Cohesion: 0.11
Nodes (28): ColorName, colors, radius, shadows, size, space, type, usage (+20 more)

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

### Community 33 - "notes.tsx"
Cohesion: 0.11
Nodes (28): save(), fromAny(), pick(), WaybillInput(), choose(), capture(), fromFile(), LocalOp (+20 more)

### Community 34 - "SqliteStore"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 35 - "AzText"
Cohesion: 0.07
Nodes (69): Pick(), head(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel() (+61 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.08
Nodes (49): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+41 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "AzText"
Cohesion: 0.05
Nodes (88): sign(), PageSkeleton(), docRow(), Alert, AlertHistory(), again(), figures(), hours() (+80 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (27): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+19 more)

### Community 41 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @types/react@~19.3.0, typescript@~6.0.3, @types/react, typescript

### Community 42 - "client-errors.controller.ts"
Cohesion: 0.05
Nodes (18): SmsSender, ZodBody, Config, HealthController, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController (+10 more)

### Community 43 - "session.tsx"
Cohesion: 0.23
Nodes (13): expo-secure-store@~58.0.3, Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession() (+5 more)

### Community 44 - "useAz"
Cohesion: 0.10
Nodes (18): Authed, FarmNote, InputCell(), Props, RecheckForm(), TimeWheel(), Wheel(), DrawnSegmented() (+10 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.11
Nodes (15): expo-sqlite@~58.0.17, localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, Sync, SyncProblem (+7 more)

### Community 46 - "DailyRecords"
Cohesion: 0.12
Nodes (14): correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load(), reported() (+6 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "history-parse.ts"
Cohesion: 0.18
Nodes (18): blank(), build(), digits(), doy(), fa(), guessField(), inRange(), iso() (+10 more)

### Community 50 - "AccessClaims"
Cohesion: 0.17
Nodes (4): AccessClaims, ConsultantsController, consultantSql(), rank()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (32): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, GlassButtonProps, cleanNumberInput() (+24 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (26): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), make(), forecast() (+18 more)

### Community 56 - "use-round.ts"
Cohesion: 0.10
Nodes (23): applyNoticeReceipt(), CriticalNotice, openAlerts(), pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending(), withReceipts() (+15 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.04
Nodes (72): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5 (+64 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

### Community 59 - "entities.ts"
Cohesion: 0.07
Nodes (25): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+17 more)

### Community 61 - "client.test.ts"
Cohesion: 0.08
Nodes (32): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+24 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "signup.tsx"
Cohesion: 0.11
Nodes (23): FileKind, TOPICS, digits(), DOCS, docState(), Draft, DropCard(), EMPTY (+15 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "workspace.tsx"
Cohesion: 0.10
Nodes (11): destinationTitle, roundColumns, one(), Pond, PondList(), pondMeals(), DESK_PEERS, ExpertTab (+3 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.11
Nodes (30): addRecheck(), latestNotice(), openNotice(), updateNotice(), signalFeedback(), nextPond(), operation(), receiptLabel() (+22 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.13
Nodes (10): OpOutcome, SyncService, Tx, OpResult, parseOpData(), protocolSupported(), RejectReason, SyncOp (+2 more)

### Community 71 - "theme-choice.tsx"
Cohesion: 0.15
Nodes (15): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+7 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.19
Nodes (8): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), RouteTransition(), useAzFonts()

### Community 73 - "notifications.tsx"
Cohesion: 0.15
Nodes (20): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+12 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.10
Nodes (40): save(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), group() (+32 more)

### Community 75 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 76 - "view.test.ts"
Cohesion: 0.13
Nodes (15): useSync(), Change numbers, Epoch: server restored from backup, Morning rounds, Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull` (+7 more)

### Community 77 - "Wizard"
Cohesion: 0.19
Nodes (12): CyclesView(), count(), fa(), mb(), Panel(), pickFile(), Review(), SelectCell() (+4 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 85 - "corrections.controller.ts"
Cohesion: 0.13
Nodes (10): AuthModule, correction, FIELDS, Kind, kinds, report, SyncModule, TABLES (+2 more)

### Community 86 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, @expo-google-fonts/vazirmatn@0.4.1, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 87 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TabBar.tsx"
Cohesion: 0.08
Nodes (39): FRAME, INSETS, Phone(), ReviewDialog(), Round(), RoundAsk(), RoundBody(), Scrim() (+31 more)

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

### Community 100 - "HistoryImport"
Cohesion: 0.19
Nodes (10): applyAnswers(), clean(), errorMessage(), FixView(), submit(), HistoryImport(), send(), problemOut() (+2 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "error-report.ts"
Cohesion: 0.11
Nodes (18): expo-constants@~58.0.16, expo-crypto@~58.0.8, noteResponse(), api(), BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler (+10 more)

### Community 103 - "owner-home.tsx"
Cohesion: 0.07
Nodes (35): Overview, AdvisorEntry(), AdvisorRow(), useWarmRead(), Consultants, useReports(), and(), ClosedDay() (+27 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "deviceLabel"
Cohesion: 0.40
Nodes (5): expo-device@~58.0.5, deviceLabel(), verify(), webDeviceLabel(), expo-device

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "normalizeIranMobile"
Cohesion: 0.31
Nodes (9): schema, formatIranMobile(), normalizeIranMobile(), toAsciiDigits(), toPersianDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText() (+1 more)

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "model.ts"
Cohesion: 0.11
Nodes (36): importDraft(), object(), reasons, text(), BIOMETRY_DUE_DAYS, Confirmation, Context, emptyForm() (+28 more)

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

### Community 125 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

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

### Community 133 - "@expo/ui"
Cohesion: 0.67
Nodes (3): @expo/ui@~58.0.28, @expo/ui, @expo/ui@*

### Community 134 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 148 - "ref_react"
Cohesion: 0.11
Nodes (15): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), keepHeight(), MotionModal() (+7 more)

### Community 153 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1179 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `withUser` to `Db`, `restore-drill.e2e.test.ts`, `feed-sheet.ts`, `AdminController`, `schema.ts`, `.correct`, `history.controller.ts`, `restore-drill.e2e.test.ts`, `admin.controller.ts`, `.set`, `.set`, `AccessClaims`, `FeedLoansController`, `advisor.controller.ts`, `.upload`, `Tx`, `.record`, `corrections.controller.ts`, `.invite`, `.close`, `.summary`, `NotificationsController`, `CycleReportsController`, `.report`, `OxygenAlertsController`, `ReviewController`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.06691635455680399 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `ListGroup`, `Card`, `Sheet`, `meal-round.tsx`, `history-import.tsx`, `net.ts`, `ref_react_native`, `corrections.tsx`, `notes.tsx`, `AzText`, `thresholds.tsx`, `AzText`, `owner-pond.tsx`, `useAz`, `history-parse.ts`, `ui/src/index.ts`, `cycle-reports.tsx`, `use-round.ts`, `signup.tsx`, `workspace.tsx`, `theme-choice.tsx`, `notifications.tsx`, `cycle-forms.tsx`, `pond-charts.tsx`, `Wizard`, `TabBar.tsx`, `owner-home.tsx`, `model.ts`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04664224664224664 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `withUser`, `feed-sheet.ts`, `AdminController`, `schema.ts`, `.correct`, `AuthService`, `history.controller.ts`, `admin.controller.ts`, `.add`, `.set`, `.set`, `client-errors.controller.ts`, `FeedLoansController`, `advisor.controller.ts`, `.upload`, `.push`, `.record`, `corrections.controller.ts`, `.invite`, `.close`, `.summary`, `NotificationsController`, `.report`, `OxygenAlertsController`, `ReviewController`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0735930735930736 - nodes in this community are weakly interconnected._