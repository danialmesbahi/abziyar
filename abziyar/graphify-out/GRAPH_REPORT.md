# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 432 files · ~564,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3660 nodes · 12628 edges · 157 communities (104 shown, 53 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `23162f47`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListGroup
- Card
- feed-sheet.data.ts
- AdminController
- Sheet
- schema.ts
- protocol.ts
- ref_react_native
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- net.ts
- corrections.controller.ts
- AuthService
- syncFarm
- history.controller.ts
- testing.ts
- admin.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- Props
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- inventory.tsx
- SqliteStore
- AzText
- thresholds.tsx
- react-native-svg
- faDigits
- expo
- owner-pond.tsx
- mobile/package.json
- owner-staff.tsx
- session.tsx
- useAz
- sync-provider.tsx
- DailyRecords
- check
- playwright
- history-parse.ts
- record.ts
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- legacy-sqlite.ts
- dependencies
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- typed.test.ts
- MealRound
- error-queue.test.ts
- tokens/src/index.ts
- Sync
- MorningWorkspace
- tokens/package.json
- NotesController
- Tx
- theme-choice.tsx
- _layout.tsx
- formatNumber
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
- @abziyar/domain@workspace:*
- ui/package.json
- contrast.ts
- .invite
- compilerOptions
- TabBar.tsx
- .close
- @abziyar/sync@workspace:*
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- @abziyar/tokens@workspace:*
- @abziyar/ui@workspace:*
- advisor-fixture.cjs
- ErrorUtilsLike
- AlertDialog
- tasks
- expo-device
- CycleReportsController
- compilerOptions
- expo-crypto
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
- @tanstack/react-query
- expo-haptics
- expo-secure-store
- metro.config.js
- expo-file-system
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-image
- Run locally
- expo-image-picker
- expo-system-ui@~58.0.7
- phosphor-react-native@3.0.6
- expo-linking@~58.0.17
- expo-localization@~58.0.5
- react-native-screens@~4.30.1
- react-native-web@~0.21.4
- react-native-worklets@0.13.0
- react-native-web.d.ts
- expo-web-browser@~58.0.8
- react@19.3.0
- react-native-reanimated@4.7.1
- ref_react_native
- react-native-safe-area-context@~5.11.1
- KavenegarSmsSender
- day-close.ts
- .set
- expo-notifications
- expo-symbols@~58.0.5
- react-dom@19.3.0
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 306 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 244 edges
4. `Button()` - 187 edges
5. `ListGroup()` - 146 edges
6. `ListRow()` - 146 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `MorningWorkspace()` - 116 edges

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

## Communities (157 total, 53 thin omitted)

### Community 0 - "Db"
Cohesion: 0.04
Nodes (74): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+66 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (13): Auth, AccessClaims, planTargets(), ConsultantController, mask(), ConsultantsController, consultantSql(), rank() (+5 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (59): AppModule, DevSmsSender, loadConfig(), schema, app, config, POND_MONTH_PRICE, ClientErrorNotice (+51 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (65): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+57 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (53): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), Consultants, ConsultantsPage(), act() (+45 more)

### Community 5 - "ListGroup"
Cohesion: 0.05
Nodes (81): Admin(), More, MORE, Tab, tabs, AdvisorEntry(), AdvisorRow(), farmRoleNames() (+73 more)

### Community 6 - "Card"
Cohesion: 0.05
Nodes (108): Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm, dmClock() (+100 more)

### Community 7 - "feed-sheet.data.ts"
Cohesion: 0.36
Nodes (7): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), SheetDay

### Community 9 - "Sheet"
Cohesion: 0.05
Nodes (104): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+96 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (67): Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq(), pgConstraint() (+59 more)

### Community 11 - "protocol.ts"
Cohesion: 0.10
Nodes (21): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+13 more)

### Community 12 - "ref_react_native"
Cohesion: 0.18
Nodes (15): ColorName, radius, size, DECIMAL, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps (+7 more)

### Community 13 - "AzText"
Cohesion: 0.09
Nodes (45): Logo(), head(), top(), header(), DayCloseScreen(), names(), askNotifications(), Dots() (+37 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.09
Nodes (35): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+27 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "net.ts"
Cohesion: 0.13
Nodes (16): receiptLabel(), entityName, PhoneCard(), QueueItem, queueItems(), clock(), name(), span() (+8 more)

### Community 18 - "corrections.controller.ts"
Cohesion: 0.07
Nodes (17): clientErrorFingerprint(), tehranDay(), correction, CorrectionsController, FIELDS, Kind, kinds, numbers() (+9 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.06
Nodes (28): Account, customer, decision, Farm, fmt, look, median(), mobile (+20 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.14
Nodes (15): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+7 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.10
Nodes (25): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+17 more)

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

### Community 33 - "inventory.tsx"
Cohesion: 0.04
Nodes (81): cancel(), choose(), useUploads(), choose(), Entry, submit(), InventoryData, Item (+73 more)

### Community 34 - "SqliteStore"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 35 - "AzText"
Cohesion: 0.08
Nodes (54): head(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+46 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (31): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+23 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "faDigits"
Cohesion: 0.05
Nodes (76): DeskTable(), DeskMax(), Alert, AlertHistory(), again(), figures(), hours(), limit() (+68 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (26): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+18 more)

### Community 41 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): expo-constants@~58.0.16, expo-splash-screen@~58.0.14, @expo/ui@~58.0.28, react-native-svg@15.16.0, read-excel-file@^9.3.24, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 42 - "owner-staff.tsx"
Cohesion: 0.23
Nodes (17): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+9 more)

### Community 43 - "session.tsx"
Cohesion: 0.19
Nodes (13): Ctx, Session, SessionProvider(), State, Tokens, Alert, OwnerCriticalAlerts(), createServerReads() (+5 more)

### Community 44 - "useAz"
Cohesion: 0.18
Nodes (12): Wheel(), Stepper(), Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton() (+4 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.18
Nodes (11): localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, SyncProblem, OutboxStatus, Entity (+3 more)

### Community 46 - "DailyRecords"
Cohesion: 0.14
Nodes (13): correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load(), reported() (+5 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "history-parse.ts"
Cohesion: 0.11
Nodes (34): active(), blank(), build(), Built, Cell, Column, DateRead, digits() (+26 more)

### Community 50 - "record.ts"
Cohesion: 0.13
Nodes (20): PondBiometry(), load(), save(), save(), save(), checked(), createOp(), deleteOp() (+12 more)

### Community 52 - "ui/src/index.ts"
Cohesion: 0.10
Nodes (27): ActionTile(), ActionTileItem, ActionTiles(), THOUSANDS, Checkbox(), CheckboxProps, CheckMark(), NumberFieldProps (+19 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (27): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+19 more)

### Community 57 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@^0.4.1, expo-router@~58.0.31, expo-sqlite@~58.0.17, expo-status-bar@~58.0.5 (+10 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.05
Nodes (63): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+55 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.15
Nodes (16): Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse, PushRequest (+8 more)

### Community 62 - "typed.test.ts"
Cohesion: 0.12
Nodes (14): here, render(), SOURCE, TARGET, from, here, version, EDGE (+6 more)

### Community 63 - "MealRound"
Cohesion: 0.12
Nodes (26): deliver(), Meal, MealRound(), historyOf(), itemName(), openFeed(), previous(), put() (+18 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.10
Nodes (17): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+9 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.07
Nodes (46): addRecheck(), applyNoticeReceipt(), latestNotice(), openAlerts(), openNotice(), pendingNotices(), RECHECK_MINUTES, updateNotice() (+38 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.21
Nodes (7): OpOutcome, SyncService, Tx, OpResult, parseOpData(), RejectReason, SyncOp

### Community 71 - "theme-choice.tsx"
Cohesion: 0.11
Nodes (23): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+15 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.12
Nodes (14): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+6 more)

### Community 73 - "formatNumber"
Cohesion: 0.14
Nodes (10): summary(), number(), PondObservation(), kg(), now(), save(), Props, TimeWheel() (+2 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.10
Nodes (48): nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond() (+40 more)

### Community 75 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 77 - "Wizard"
Cohesion: 0.16
Nodes (12): InputCell(), mb(), pickFile(), Review(), SelectCell(), Table(), Wizard(), setField() (+4 more)

### Community 79 - ".record"
Cohesion: 0.12
Nodes (8): access(), InventoryController, kg, stock(), stockEntry, WAYBILL_MIMES, feedItems, feedStockEntries

### Community 80 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 81 - "main.tsx"
Cohesion: 0.15
Nodes (9): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+1 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 86 - "ui/package.json"
Cohesion: 0.07
Nodes (38): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, devDependencies, @expo-google-fonts/vazirmatn@0.4.1, phosphor-react-native@3.0.6, react-dom@19.3.0 (+30 more)

### Community 87 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TabBar.tsx"
Cohesion: 0.11
Nodes (22): FRAME, INSETS, DESKTOP_MIN, RAIL_MIN, EdgeFade(), hex(), homeIndicatorBand(), mix() (+14 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.11
Nodes (19): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, @expo/ui@~58.0.28, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font (+11 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 103 - "AlertDialog"
Cohesion: 0.11
Nodes (22): PageSkeleton(), StaleBanner(), and(), ClosedDay(), OwnerDaySummary(), label(), shortTask(), amount() (+14 more)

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

### Community 112 - "model.ts"
Cohesion: 0.07
Nodes (53): CriticalNotice, needsReceipt(), sendPending(), withReceipts(), importDraft(), object(), reasons, text() (+45 more)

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

### Community 148 - "ref_react_native"
Cohesion: 0.09
Nodes (28): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+20 more)

### Community 153 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 159 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1153 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `Tx`, `AdminController`, `CycleReportsController`, `schema.ts`, `.set`, `.record`, `corrections.controller.ts`, `FeedLoansController`, `history.controller.ts`, `admin.controller.ts`, `.invite`, `advisor.controller.ts`, `.close`, `.set`, `.summary`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.04079254079254079 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `Sheet`, `ref_react_native`, `AzText`, `history-import.tsx`, `net.ts`, `ref_react_native`, `corrections.tsx`, `inventory.tsx`, `AzText`, `thresholds.tsx`, `owner-pond.tsx`, `owner-staff.tsx`, `session.tsx`, `useAz`, `DailyRecords`, `history-parse.ts`, `record.ts`, `ui/src/index.ts`, `cycle-reports.tsx`, `MealRound`, `MorningWorkspace`, `theme-choice.tsx`, `formatNumber`, `cycle-forms.tsx`, `pond-charts.tsx`, `Wizard`, `AlertDialog`, `model.ts`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.042877906976744186 - nodes in this community are weakly interconnected._
- **Why does `AzText()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `Sheet`, `ref_react_native`, `history-import.tsx`, `net.ts`, `ref_react_native`, `screens/verify.tsx`, `corrections.tsx`, `inventory.tsx`, `AzText`, `thresholds.tsx`, `faDigits`, `owner-pond.tsx`, `owner-staff.tsx`, `session.tsx`, `useAz`, `DailyRecords`, `record.ts`, `ui/src/index.ts`, `cycle-reports.tsx`, `MealRound`, `MorningWorkspace`, `theme-choice.tsx`, `_layout.tsx`, `formatNumber`, `cycle-forms.tsx`, `pond-charts.tsx`, `Wizard`, `main.tsx`, `TabBar.tsx`, `AlertDialog`, `model.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03226863226863227 - nodes in this community are weakly interconnected._