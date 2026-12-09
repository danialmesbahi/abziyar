# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 432 files · ~565,868 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3715 nodes · 12169 edges · 149 communities (115 shown, 34 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 126 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `177a35fb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- withUser
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- account.tsx
- requests.tsx
- feed-sheet.ts
- AdminController
- DeskTable
- schema.ts
- workspace.tsx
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
- ThemeProvider.tsx
- consultant/profile.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- support.tsx
- SqliteStore
- AzText
- thresholds.tsx
- react-native-svg
- owner-staff.tsx
- expo
- owner-pond.tsx
- customers.tsx
- client-errors.controller.ts
- session.tsx
- useAz
- expo-sqlite
- DailyRecords
- check
- playwright
- farm.tsx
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
- typed.test.ts
- signup.tsx
- error-queue.test.ts
- tokens/src/index.ts
- history.controller.ts
- MorningWorkspace
- tokens/package.json
- .upload
- Tx
- errorMessage
- _layout.tsx
- faDigits
- cycle-forms.tsx
- MealRound
- view.test.ts
- AzText
- .push
- .record
- record.ts
- main.tsx
- AlertHistoryController
- sync/package.json
- morning-round.check.cjs
- corrections.controller.ts
- devDependencies
- SegmentedControl.tsx
- .invite
- compilerOptions
- Screen
- .close
- ui/package.json
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- NotificationsController
- MeController
- advisor-fixture.cjs
- error-report.ts
- owner-home.tsx
- tasks
- onboarding.tsx
- CycleReportsController
- compilerOptions
- feed-sheet.data.ts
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
- rollback.test.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- PondSummaryController
- Run locally
- ThresholdsController
- react-native
- Props
- restore.ts
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- react-native-safe-area-context
- react-native-web.d.ts
- ref_react
- KavenegarSmsSender
- .set
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 236 edges
2. `faDigits()` - 201 edges
3. `useAz()` - 200 edges
4. `AccessClaims` - 139 edges
5. `Button()` - 131 edges
6. `Auth` - 131 edges
7. `withUser()` - 121 edges
8. `useSession()` - 108 edges
9. `ListGroup()` - 98 edges
10. `ListRow()` - 98 edges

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

## Communities (149 total, 34 thin omitted)

### Community 0 - "Db"
Cohesion: 0.06
Nodes (48): AuthedRequest, AuthGuard, AuthModule, TokenPair, newOtpCode(), safeEqualHex(), TokenService, Config (+40 more)

### Community 1 - "withUser"
Cohesion: 0.16
Nodes (3): ConsultantController, mask(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (58): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, http() (+50 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (78): Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa(), CONFIDENCE (+70 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (54): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+46 more)

### Community 5 - "account.tsx"
Cohesion: 0.07
Nodes (42): More, MORE, Tab, tabs, farmRoleNames(), names, Me, Logo() (+34 more)

### Community 6 - "requests.tsx"
Cohesion: 0.11
Nodes (39): Consultant(), Tab, tabs, ConsultantData, daysLeft(), dmClock(), FileKind, list() (+31 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.18
Nodes (15): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+7 more)

### Community 9 - "DeskTable"
Cohesion: 0.13
Nodes (36): Admin(), AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent() (+28 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (67): closure, Model, reasonFor(), SyncTable, nextSyncSeq(), pgConstraint(), pgErrorCode(), pgErrorMessage() (+59 more)

### Community 11 - "workspace.tsx"
Cohesion: 0.05
Nodes (27): Local, Props, Filter, labels, Local, names, RecordData, seenRows (+19 more)

### Community 12 - "NumberField"
Cohesion: 0.18
Nodes (16): ColorName, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus() (+8 more)

### Community 13 - "notes.tsx"
Cohesion: 0.06
Nodes (56): cancel(), submit(), save(), deliver(), useMealReceipts(), check(), fromAny(), queueWaybill() (+48 more)

### Community 14 - "history-parse.ts"
Cohesion: 0.06
Nodes (55): span(), setField(), active(), blank(), build(), Built, Cell, Column (+47 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "meal-round.tsx"
Cohesion: 0.08
Nodes (42): InventoryData, Meal, prefix(), reasons, Row, Send, ClosedDay(), DayCloseScreen() (+34 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (8): AuthController, AuthService, fail(), hashOtp(), newRefreshToken(), sha256(), AUTH, mobileCanSignIn()

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.06
Nodes (37): Account, customer, decision, Farm, fmt, look, median(), mobile (+29 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.12
Nodes (17): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+9 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (29): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+21 more)

### Community 27 - "ThemeProvider.tsx"
Cohesion: 0.16
Nodes (13): colors, shadows, space, type, usage, zIndex, Palette, ThemeName (+5 more)

### Community 29 - "consultant/profile.tsx"
Cohesion: 0.08
Nodes (39): year, AccountPage(), consultantRole(), DeskMax(), free(), historyLine(), MaxSheet(), nowLine() (+31 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "support.tsx"
Cohesion: 0.07
Nodes (38): Billing, BillRow, ConsultantRow, Consultants, Customer, daysAgo(), Device, Devices (+30 more)

### Community 34 - "SqliteStore"
Cohesion: 0.10
Nodes (11): localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync (+3 more)

### Community 35 - "AzText"
Cohesion: 0.09
Nodes (55): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+47 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.14
Nodes (28): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+20 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "owner-staff.tsx"
Cohesion: 0.09
Nodes (39): PageSkeleton(), Alert, AlertHistory(), again(), figures(), hours(), limit(), name() (+31 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (26): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+18 more)

### Community 41 - "customers.tsx"
Cohesion: 0.11
Nodes (25): area(), CustomerPhone(), CustomersPage(), depth(), digits(), Draft, e164(), EMPTY (+17 more)

### Community 42 - "client-errors.controller.ts"
Cohesion: 0.07
Nodes (22): SmsSender, schema, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), CLIENT_ERROR_NOTIFIER (+14 more)

### Community 43 - "session.tsx"
Cohesion: 0.23
Nodes (13): expo-secure-store@~58.0.3, Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession() (+5 more)

### Community 44 - "useAz"
Cohesion: 0.11
Nodes (20): InputCell(), AnimatedPressable, PressFeedback(), Checkbox(), CheckboxProps, CheckMark(), Stepper(), AlertPanel() (+12 more)

### Community 45 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

### Community 46 - "DailyRecords"
Cohesion: 0.15
Nodes (10): outboxKey(), useReportOutbox(), DailyRecords(), load(), reported(), reportOf(), setRows(), kindName() (+2 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "farm.tsx"
Cohesion: 0.13
Nodes (27): clock, dm, errorText(), isToday(), when(), addDays(), critical(), expired() (+19 more)

### Community 50 - "AccessClaims"
Cohesion: 0.26
Nodes (4): Auth, ConsultantsController, consultantSql(), rank()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (38): radius, size, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize (+30 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (28): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+20 more)

### Community 56 - "use-round.ts"
Cohesion: 0.11
Nodes (24): applyNoticeReceipt(), CriticalNotice, openAlerts(), pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending(), withReceipts() (+16 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.04
Nodes (78): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-device@~58.0.5, expo-file-system@~58.0.16 (+70 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (38): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+30 more)

### Community 61 - "client.test.ts"
Cohesion: 0.14
Nodes (15): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+7 more)

### Community 62 - "typed.test.ts"
Cohesion: 0.07
Nodes (25): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, here (+17 more)

### Community 63 - "signup.tsx"
Cohesion: 0.09
Nodes (27): wdm, digits(), DOCS, docState(), Draft, DropCard(), EMPTY, ibanOf() (+19 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "history.controller.ts"
Cohesion: 0.09
Nodes (19): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, ZodBody, Counts, create (+11 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.10
Nodes (30): addRecheck(), latestNotice(), openNotice(), updateNotice(), Feedback, signalFeedback(), nextPond(), operation() (+22 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.15
Nodes (5): OpOutcome, SyncService, Tx, OpResult, SyncOp

### Community 71 - "errorMessage"
Cohesion: 0.13
Nodes (20): confirm(), save(), save(), Day, dm(), FeedSheetPanel(), open(), save() (+12 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.17
Nodes (10): expo-splash-screen@~58.0.14, RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute() (+2 more)

### Community 73 - "faDigits"
Cohesion: 0.08
Nodes (44): AdvisorEntry(), AdvisorRow(), AccuracyPage(), follow(), Earnings, useRead(), EarningsPage(), Item (+36 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.07
Nodes (54): nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond() (+46 more)

### Community 75 - "MealRound"
Cohesion: 0.20
Nodes (18): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+10 more)

### Community 76 - "view.test.ts"
Cohesion: 0.15
Nodes (14): Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord, applied() (+6 more)

### Community 77 - "AzText"
Cohesion: 0.08
Nodes (50): WaitingPage(), head(), ReportForm(), applyAnswers(), clean(), Counts, Cycle, CyclesView() (+42 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.18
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

### Community 85 - "corrections.controller.ts"
Cohesion: 0.14
Nodes (13): correction, FIELDS, Kind, kinds, report, TABLES, dayOps(), create() (+5 more)

### Community 86 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 87 - "SegmentedControl.tsx"
Cohesion: 0.20
Nodes (12): hasNativeSegmented, NativeSegmented(), DrawnSegmented(), Segment, AppShell(), ShellPage(), useShell(), DESKTOP_MIN (+4 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "Screen"
Cohesion: 0.14
Nodes (18): FRAME, INSETS, EdgeFade(), hex(), homeIndicatorBand(), mix(), Screen(), statusBand() (+10 more)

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
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "error-report.ts"
Cohesion: 0.13
Nodes (15): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+7 more)

### Community 103 - "owner-home.tsx"
Cohesion: 0.05
Nodes (69): useSession(), useWarmRead(), useWarmInventory(), Consultants, clockAt(), correctable(), CorrectionForm(), save() (+61 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "onboarding.tsx"
Cohesion: 0.22
Nodes (10): askNotifications(), Dots(), Illustration(), Intro(), keyOf, Notify(), Onboarding(), pages (+2 more)

### Community 106 - "CycleReportsController"
Cohesion: 0.20
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "feed-sheet.data.ts"
Cohesion: 0.36
Nodes (7): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), SheetDay

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "model.ts"
Cohesion: 0.08
Nodes (38): importDraft(), object(), reasons, text(), emptyForm(), Field, Form, inspect() (+30 more)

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

### Community 125 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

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

### Community 134 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 138 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 139 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 140 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 141 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 148 - "ref_react"
Cohesion: 0.13
Nodes (16): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), AnimatedSwitchTrack, SwitchProps (+8 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1172 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `withUser` to `Db`, `restore-drill.e2e.test.ts`, `AdminController`, `schema.ts`, `.correct`, `history.controller.ts`, `admin.controller.ts`, `.set`, `.set`, `AccessClaims`, `FeedLoansController`, `advisor.controller.ts`, `history.controller.ts`, `.upload`, `Tx`, `.record`, `corrections.controller.ts`, `.invite`, `.close`, `.summary`, `NotificationsController`, `MeController`, `CycleReportsController`, `.report`, `OxygenAlertsController`, `ReviewController`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `faDigits()` (e.g. with `DayCloseScreen()` and `OwnerHome()`) actually correct?**
  _`faDigits()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.06013745704467354 - nodes in this community are weakly interconnected._
- **Why does `Db` connect `Db` to `withUser`, `restore-drill.e2e.test.ts`, `PondSummaryController`, `ThresholdsController`, `schema.ts`, `history.controller.ts`, `admin.controller.ts`, `.set`, `client-errors.controller.ts`, `FeedLoansController`, `advisor.controller.ts`, `history.controller.ts`, `.upload`, `Tx`, `.record`, `AlertHistoryController`, `corrections.controller.ts`, `.close`, `NotificationsController`, `MeController`, `CycleReportsController`, `.report`, `OxygenAlertsController`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.037070938215102975 - nodes in this community are weakly interconnected._
- **Why does `@samasante/liquid-glass` connect `ui/package.json` to `Sheet.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._