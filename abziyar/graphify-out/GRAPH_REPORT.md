# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 449 files · ~584,224 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3840 nodes · 13167 edges · 166 communities (114 shown, 52 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d2b5b4f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- faDigits
- farm.tsx
- feed-sheet.ts
- pond-entry.tsx
- TopBar
- schema.ts
- subscription.tsx
- named.ts
- inventory.tsx
- notifications.tsx
- api/package.json
- design-reference.check.cjs
- expo-sqlite
- AzText.tsx
- AuthService
- client.test.ts
- Button
- restore-drill.e2e.test.ts
- AdminController
- Sheet.tsx
- .add
- screens/verify.tsx
- error-report.ts
- .set
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- Props
- thresholds.tsx
- radius
- cycle-reports.tsx
- expo
- corrections.tsx
- daily-records.tsx
- client-errors.controller.ts
- useAz
- protocol.ts
- devDependencies
- Props
- check
- playwright
- peerDependencies
- .push
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- owner-pond.tsx
- advisor-fixture.cjs
- dependencies
- advisor.controller.ts
- entities.ts
- subscription.controller.ts
- client.test.ts
- ref_node_fs
- consultant/profile.tsx
- error-queue.test.ts
- tokens/src/index.ts
- NotesController
- workspace.tsx
- tokens/package.json
- OxygenAlertsController
- Tx
- SheetBarButton.ios.tsx
- _layout.tsx
- owner-staff.tsx
- cycle-forms.tsx
- MealRound
- view.test.ts
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- .record
- record.ts
- main.tsx
- phosphor-react-native
- sync/package.json
- morning-round.check.cjs
- theme-choice.tsx
- ui/package.json
- KavenegarSmsSender
- .invite
- compilerOptions
- react-native
- .close
- react-native-safe-area-context
- domain/package.json
- react-native-svg
- .summary
- MemoryStore
- ref_node_assert
- Props
- expo-blur@~58.0.6
- consultant/profile.tsx
- expo-file-system
- history-import.tsx
- owner-home.tsx
- tasks
- expo-glass-effect@~58.0.5
- CycleReportsController
- compilerOptions
- ThemeProvider.tsx
- token-store.web.ts
- mobile/tsconfig.json
- expo-symbols@~58.0.5
- PondEntry
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- react-native@0.88.1
- gallery/tsconfig.json
- scripts
- inventory.tsx
- .correct
- react-native-screens@~4.30.1
- metro.config.js
- pond-charts.tsx
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- session.tsx
- Run locally
- owner-review.tsx
- ErrorReportQueue
- fontFamily.ts
- @tanstack/react-query
- @abziyar/domain@workspace:*
- @abziyar/ui@workspace:*
- expo-device
- @expo-google-fonts/vazirmatn@^0.4.1
- react-native-web.d.ts
- expo-haptics
- expo-image
- expo-linking@~58.0.17
- expo-localization@~58.0.5
- ref_react
- expo-system-ui@~58.0.7
- @expo/ui@~58.0.28
- typed.test.ts
- phosphor-react-native@3.0.6
- react-dom@19.3.0
- Abziyar icon set — drawing spec (v2, filled)
- .set
- react-native-reanimated@4.7.1
- react-native-web@~0.21.4
- read-excel-file
- gen.sh
- env.d.ts
- pnpm-workspace.yaml
- mobile/package.json
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 300 edges
2. `faDigits()` - 269 edges
3. `useAz()` - 252 edges
4. `Button()` - 182 edges
5. `ListRow()` - 144 edges
6. `ListGroup()` - 141 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 118 edges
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

## Communities (166 total, 52 thin omitted)

### Community 0 - "Db"
Cohesion: 0.03
Nodes (99): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+91 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (15): Auth, AccessClaims, ConsultantController, mask(), ConsultantsController, consultantSql(), HistoryController, parse() (+7 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (70): reflect-metadata@^0.2.2, @nestjs/testing@^12.5.0, supertest@^7.3.2, AppModule, TokenPair, DevSmsSender, SMS, SmsSender (+62 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (71): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+63 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (60): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+52 more)

### Community 5 - "faDigits"
Cohesion: 0.08
Nodes (47): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+39 more)

### Community 6 - "farm.tsx"
Cohesion: 0.07
Nodes (75): clock, ConsultantData, daysLeft(), dm, dmClock(), Earnings, errorText(), FileKind (+67 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (16): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+8 more)

### Community 8 - "pond-entry.tsx"
Cohesion: 0.05
Nodes (15): chunk(), Day, dm(), FeedSheetPanel(), fed(), save(), variance(), FIELDS (+7 more)

### Community 9 - "TopBar"
Cohesion: 0.10
Nodes (36): Logo(), top(), header(), ClosedDay(), DayCloseScreen(), names(), Notifications(), askNotifications() (+28 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (67): Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq(), pgConstraint() (+59 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.24
Nodes (16): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+8 more)

### Community 12 - "named.ts"
Cohesion: 0.08
Nodes (38): Tab, TABS, AddressBookIcon, ArticleIcon, BasketIcon, BuildingsIcon, CalendarCheckIcon, CameraIcon (+30 more)

### Community 13 - "inventory.tsx"
Cohesion: 0.05
Nodes (66): cancel(), choose(), useUploads(), choose(), save(), deliver(), Meal, prefix() (+58 more)

### Community 14 - "notifications.tsx"
Cohesion: 0.12
Nodes (22): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+14 more)

### Community 15 - "api/package.json"
Cohesion: 0.06
Nodes (45): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+37 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (38): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+30 more)

### Community 17 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

### Community 18 - "AzText.tsx"
Cohesion: 0.13
Nodes (25): ColorName, radius, size, MagnifyingGlassIcon, WarningCircleIcon, WarningIcon, XCircleIcon, useFullCap() (+17 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "client.test.ts"
Cohesion: 0.29
Nodes (3): LocalStore, syncFarm(), Change

### Community 21 - "Button"
Cohesion: 0.08
Nodes (50): ManySheet(), DeskMax(), MaxSheet(), ArrivalForm(), StockForm(), Alert, AlertHistory(), again() (+42 more)

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.07
Nodes (19): setup(), vitest, ProvidedContext, Api, appUrlOf(), Counts, dbUrl(), ownerUrlOf() (+11 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.16
Nodes (10): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode() (+2 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (30): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+22 more)

### Community 27 - "error-report.ts"
Cohesion: 0.13
Nodes (15): noteResponse(), api(), API_URL, ApiError, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler (+7 more)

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
Cohesion: 0.06
Nodes (74): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+66 more)

### Community 34 - "SqliteStore"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.11
Nodes (26): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+18 more)

### Community 37 - "radius"
Cohesion: 0.11
Nodes (19): FRAME, INSETS, DESKTOP_MIN, RAIL_MIN, hex(), homeIndicatorBand(), mix(), PhoneBarShown (+11 more)

### Community 38 - "cycle-reports.tsx"
Cohesion: 0.14
Nodes (33): confirm(), save(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc() (+25 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "corrections.tsx"
Cohesion: 0.13
Nodes (34): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+26 more)

### Community 41 - "daily-records.tsx"
Cohesion: 0.09
Nodes (25): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+17 more)

### Community 42 - "client-errors.controller.ts"
Cohesion: 0.10
Nodes (15): CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier, dayOps(), create() (+7 more)

### Community 43 - "useAz"
Cohesion: 0.14
Nodes (20): Checkbox(), CheckboxProps, CheckMark(), MenuRow(), Stepper(), Frame(), SheetAction(), SheetPanel() (+12 more)

### Community 44 - "protocol.ts"
Cohesion: 0.09
Nodes (21): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+13 more)

### Community 45 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "peerDependencies"
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 52 - "ui/src/index.ts"
Cohesion: 0.07
Nodes (42): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, Disclosure() (+34 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (26): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+18 more)

### Community 56 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 57 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, @abziyar/tokens@workspace:*, expo-constants@~58.0.16, expo-crypto@~58.0.8, expo-router@~58.0.31, expo-secure-store@~58.0.3, expo-web-browser@~58.0.8, react@19.3.0 (+11 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (56): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+48 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 60 - "subscription.controller.ts"
Cohesion: 0.14
Nodes (14): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+6 more)

### Community 61 - "client.test.ts"
Cohesion: 0.14
Nodes (15): Authed, FakeServer, op(), uuid(), Transport, MAX_OPS_PER_PUSH, PullResponse, PushResponse (+7 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.07
Nodes (26): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+18 more)

### Community 63 - "consultant/profile.tsx"
Cohesion: 0.05
Nodes (80): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+72 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.21
Nodes (6): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "workspace.tsx"
Cohesion: 0.04
Nodes (77): addRecheck(), applyNoticeReceipt(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), pendingNotices(), RECHECK_MINUTES (+69 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.20
Nodes (5): OpOutcome, SyncService, OpResult, PushRequest, SyncOp

### Community 72 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 73 - "owner-staff.tsx"
Cohesion: 0.22
Nodes (16): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+8 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.09
Nodes (56): save(), nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow() (+48 more)

### Community 75 - "MealRound"
Cohesion: 0.16
Nodes (19): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+11 more)

### Community 76 - "view.test.ts"
Cohesion: 0.14
Nodes (15): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord (+7 more)

### Community 77 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 78 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.18
Nodes (15): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+7 more)

### Community 81 - "main.tsx"
Cohesion: 0.16
Nodes (9): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), MotionPreference() (+1 more)

### Community 82 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 85 - "theme-choice.tsx"
Cohesion: 0.11
Nodes (19): Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+11 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 97 - "ref_node_assert"
Cohesion: 0.18
Nodes (12): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound(), assert (+4 more)

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.11
Nodes (30): mark(), wdm, digits(), DOCS, docState(), Draft, DropCard(), EMPTY (+22 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (79): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+71 more)

### Community 103 - "owner-home.tsx"
Cohesion: 0.07
Nodes (39): AdvisorEntry(), useSession(), PageSkeleton(), useWarmRead(), useWarmInventory(), Consultants, useReports(), and() (+31 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "ThemeProvider.tsx"
Cohesion: 0.15
Nodes (13): colors, shadows, space, type, usage, zIndex, Palette, ThemeName (+5 more)

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "PondEntry"
Cohesion: 0.16
Nodes (24): importDraft(), object(), reasons, text(), emptyForm(), inspect(), measuredAt(), reading() (+16 more)

### Community 113 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, start, typecheck, web

### Community 114 - "tsconfig.base.json"
Cohesion: 0.29
Nodes (4): extends, include, extends, include

### Community 116 - "usePhoneCaret"
Cohesion: 0.47
Nodes (4): usePhoneCaret(), compositionEnd(), compositionStart(), update()

### Community 118 - "gallery/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, lib, types, extends, include

### Community 119 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 120 - "inventory.tsx"
Cohesion: 0.08
Nodes (52): addDays(), between(), cache, clock(), dateLabel(), DUE, IncomingCard(), kilos() (+44 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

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

### Community 131 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

### Community 132 - "Run locally"
Cohesion: 0.50
Nodes (3): API, Run locally, آبزیار (Abziyar)

### Community 133 - "owner-review.tsx"
Cohesion: 0.24
Nodes (13): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+5 more)

### Community 136 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 148 - "ref_react"
Cohesion: 0.11
Nodes (14): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), SwitchProps, keepHeight() (+6 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 171 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): @abziyar/sync@workspace:*, expo-font@~58.0.12, expo-image-picker@~58.0.10, expo-splash-screen@~58.0.14, expo-status-bar@~58.0.5, react-native-gesture-handler@~3.3.0, devDependencies, @types/react@~19.3.0 (+13 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1201 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `owner-review.tsx`, `farm.tsx`, `TopBar`, `subscription.tsx`, `named.ts`, `inventory.tsx`, `notifications.tsx`, `AzText.tsx`, `ref_react`, `Button`, `Sheet`, `thresholds.tsx`, `cycle-reports.tsx`, `corrections.tsx`, `daily-records.tsx`, `useAz`, `ui/src/index.ts`, `owner-pond.tsx`, `consultant/profile.tsx`, `workspace.tsx`, `owner-staff.tsx`, `cycle-forms.tsx`, `MealRound`, `consultant/profile.tsx`, `history-import.tsx`, `owner-home.tsx`, `PondEntry`, `inventory.tsx`, `pond-charts.tsx`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.028988682000730192 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `Tx`, `CycleReportsController`, `schema.ts`, `.set`, `.record`, `FeedLoansController`, `restore-drill.e2e.test.ts`, `AdminController`, `.invite`, `.correct`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.04325242233543103 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `.correct`, `schema.ts`, `.set`, `.set`, `.record`, `.push`, `AuthService`, `FeedLoansController`, `AdminController`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.032507936507936507 - nodes in this community are weakly interconnected._