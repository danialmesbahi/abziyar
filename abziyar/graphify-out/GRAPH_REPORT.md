# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 435 files · ~568,157 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3684 nodes · 12734 edges · 159 communities (107 shown, 52 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc72aae3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- workspace.tsx
- signup.tsx
- feed-sheet.ts
- advisor.controller.ts
- advisor.ts
- schema.ts
- subscription.tsx
- NumberField
- notes.tsx
- history-parse.ts
- api/package.json
- design-reference.check.cjs
- sync-status.tsx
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
- .set
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- AzText
- thresholds.tsx
- react-native-svg
- AzText
- expo
- owner-pond.tsx
- pond-charts.tsx
- .report
- session.tsx
- pond-entry.tsx
- dependencies
- DailyRecords
- check
- playwright
- day-close.ts
- AccessClaims
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- use-round.ts
- mobile/package.json
- .farm
- entities.ts
- load-fonts.web.ts
- client.test.ts
- typed.test.ts
- @tanstack/react-query
- error-queue.test.ts
- tokens/src/index.ts
- Props
- MorningWorkspace
- tokens/package.json
- NotesController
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
- @abziyar/tokens@workspace:*
- devDependencies
- @abziyar/ui@workspace:*
- .invite
- compilerOptions
- useAz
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
- feed-sheet.data.ts
- token-store.web.ts
- mobile/tsconfig.json
- ring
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
- expo-image-picker
- metro.config.js
- rollback.test.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-linking@~58.0.17
- Run locally
- expo-localization@~58.0.5
- react-native
- expo-secure-store
- expo-symbols@~58.0.5
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- react-native-safe-area-context
- react-native-web.d.ts
- expo-system-ui@~58.0.7
- expo-web-browser@~58.0.8
- phosphor-react-native@3.0.6
- react@19.3.0
- ref_react
- react-dom@19.3.0
- react-native-reanimated@4.7.1
- react-native-safe-area-context@~5.11.1
- KavenegarSmsSender
- react-native-screens@~4.30.1
- react-native-web@~0.21.4
- FeedSheetController
- react-native-worklets@0.13.0
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 314 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 254 edges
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

## Communities (159 total, 52 thin omitted)

### Community 0 - "Db"
Cohesion: 0.04
Nodes (72): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+64 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (11): Auth, AccessClaims, AdminController, planTargets(), ConsultantController, mask(), MeController, NotificationsController (+3 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (70): AppModule, DevSmsSender, loadConfig(), schema, app, config, POND_MONTH_PRICE, ClientErrorNotice (+62 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (84): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+76 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (53): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+45 more)

### Community 5 - "workspace.tsx"
Cohesion: 0.05
Nodes (98): Admin(), More, MORE, Tab, tabs, AdvisorEntry(), AdvisorRow(), farmRoleNames() (+90 more)

### Community 6 - "signup.tsx"
Cohesion: 0.06
Nodes (76): ConsultantData, daysLeft(), dm, dmClock(), Earnings, errorText(), FileKind, isToday() (+68 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (15): feedRate(), div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), num() (+7 more)

### Community 8 - "advisor.controller.ts"
Cohesion: 0.15
Nodes (23): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+15 more)

### Community 9 - "advisor.ts"
Cohesion: 0.13
Nodes (22): day(), addDays(), ADVISOR, AdvisorPond, avg(), clamp(), daysBetween(), Forecast (+14 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (63): Model, correction, FIELDS, Kind, kinds, report, SyncTable, TABLES (+55 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.24
Nodes (16): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+8 more)

### Community 12 - "NumberField"
Cohesion: 0.12
Nodes (23): Authed, FarmNote, ColorName, size, cleanNumberInput(), DECIMAL, THOUSANDS, useFullCap() (+15 more)

### Community 13 - "notes.tsx"
Cohesion: 0.07
Nodes (51): cancel(), choose(), useUploads(), choose(), save(), fromAny(), pick(), sendWaybills() (+43 more)

### Community 14 - "history-parse.ts"
Cohesion: 0.05
Nodes (81): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+73 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "sync-status.tsx"
Cohesion: 0.13
Nodes (17): entityName, QueueItem, queueItems(), clock(), name(), span(), reasonOf(), reasons (+9 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 21 - "history.controller.ts"
Cohesion: 0.11
Nodes (17): Counts, create, day, extra, fix, HistoryController, kg, parse() (+9 more)

### Community 22 - "testing.ts"
Cohesion: 0.20
Nodes (8): setup(), vitest, ProvidedContext, bootstrap(), createTestDatabase(), setup(), vitest, ProvidedContext

### Community 23 - "admin.controller.ts"
Cohesion: 0.05
Nodes (37): Account, customer, decision, Farm, fmt, look, median(), mobile (+29 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.10
Nodes (23): Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton(), SheetPresenter(), Blur() (+15 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (26): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+18 more)

### Community 27 - "sync.e2e.test.ts"
Cohesion: 0.10
Nodes (6): B, http(), L, pull(), push(), signIn()

### Community 29 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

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
Nodes (100): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+92 more)

### Community 34 - "SqliteStore"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 35 - "AzText"
Cohesion: 0.05
Nodes (86): clock, Note, Today, addDays(), critical(), FarmToday(), NoteForm(), save() (+78 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (30): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+22 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "AzText"
Cohesion: 0.04
Nodes (94): DeskTable(), PageSkeleton(), head(), Alert, AlertHistory(), again(), figures(), hours() (+86 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (26): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+18 more)

### Community 41 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 43 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

### Community 44 - "pond-entry.tsx"
Cohesion: 0.14
Nodes (7): Feedback, Props, roundColumns, TimeWheel(), Wheel(), Disclosure(), SaveFeedback()

### Community 45 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@^0.4.1, expo-router@~58.0.31, expo-sqlite@~58.0.17, expo-status-bar@~58.0.5 (+10 more)

### Community 46 - "DailyRecords"
Cohesion: 0.10
Nodes (23): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+15 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 52 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (40): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps (+32 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (25): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), make(), forecast() (+17 more)

### Community 56 - "use-round.ts"
Cohesion: 0.08
Nodes (33): applyNoticeReceipt(), CriticalNotice, nextRecheck(), openAlerts(), pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending() (+25 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): expo-constants@~58.0.16, expo-splash-screen@~58.0.14, @expo/ui@~58.0.28, react-native-svg@15.16.0, read-excel-file@^9.3.24, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 58 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (37): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+29 more)

### Community 61 - "client.test.ts"
Cohesion: 0.14
Nodes (15): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+7 more)

### Community 62 - "typed.test.ts"
Cohesion: 0.07
Nodes (25): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, here (+17 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.10
Nodes (17): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+9 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.11
Nodes (31): addRecheck(), latestNotice(), openNotice(), updateNotice(), signalFeedback(), nextPond(), operation(), receiptLabel() (+23 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.22
Nodes (4): OpOutcome, SyncService, OpResult, SyncOp

### Community 72 - "theme-choice.tsx"
Cohesion: 0.09
Nodes (21): RootLayout(), Routes(), webLayout(), WebRoute(), Ctx, Mini(), OPTIONS, Pal (+13 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.09
Nodes (55): save(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond() (+47 more)

### Community 75 - "MealRound"
Cohesion: 0.12
Nodes (26): deliver(), Meal, MealRound(), historyOf(), itemName(), openFeed(), previous(), put() (+18 more)

### Community 76 - "view.test.ts"
Cohesion: 0.15
Nodes (14): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, syncOp, QueuedOp, ServerRecord, applied() (+6 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.16
Nodes (16): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+8 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 86 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "useAz"
Cohesion: 0.08
Nodes (49): askNotifications(), Dots(), Illustration(), Intro(), keyOf, Notify(), Onboarding(), pages (+41 more)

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
Cohesion: 0.14
Nodes (12): noteResponse(), api(), API_URL, ApiError, BUILD, ErrorUtilsLike, GlobalHandler, PLATFORMS (+4 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.12
Nodes (35): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+27 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "feed-sheet.data.ts"
Cohesion: 0.36
Nodes (8): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), nextSuggestedKg(), SheetDay

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 111 - "ring"
Cohesion: 0.14
Nodes (14): Box, MenuField(), MenuRow(), MenuField(), MenuOption, MenuPopup(), MenuRow(), useMenuAnchor() (+6 more)

### Community 112 - "model.ts"
Cohesion: 0.09
Nodes (35): importDraft(), object(), reasons, text(), Context, emptyForm(), inspect(), measuredAt() (+27 more)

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
Cohesion: 0.08
Nodes (36): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+28 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1158 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `workspace.tsx`, `signup.tsx`, `subscription.tsx`, `NumberField`, `notes.tsx`, `history-parse.ts`, `sync-status.tsx`, `ref_react`, `Sheet`, `AzText`, `thresholds.tsx`, `AzText`, `owner-pond.tsx`, `pond-charts.tsx`, `pond-entry.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `use-round.ts`, `MorningWorkspace`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `useAz`, `corrections.tsx`, `model.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.04432455305194118 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `Tx`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `.record`, `AccessClaims`, `FeedLoansController`, `.correct`, `history.controller.ts`, `admin.controller.ts`, `.invite`, `.farm`, `.close`, `.set`, `.summary`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.0408483896307934 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `workspace.tsx`, `signup.tsx`, `subscription.tsx`, `NumberField`, `notes.tsx`, `history-parse.ts`, `ref_react`, `Sheet.tsx`, `screens/verify.tsx`, `Sheet`, `AzText`, `thresholds.tsx`, `AzText`, `pond-charts.tsx`, `pond-entry.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `use-round.ts`, `MorningWorkspace`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `corrections.tsx`, `ring`, `model.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.035382308845577214 - nodes in this community are weakly interconnected._