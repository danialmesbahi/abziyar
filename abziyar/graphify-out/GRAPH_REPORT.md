# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 427 files · ~549,842 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3674 nodes · 12400 edges · 163 communities (113 shown, 50 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8040cb18`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- app.module.ts
- owner.tsx
- consultants.tsx
- ListGroup
- Card
- daily-records.tsx
- workspace.tsx
- DeskTable
- schema.ts
- customers.tsx
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- corrections.controller.ts
- AuthService
- owner-home.tsx
- history.controller.ts
- subscription.tsx
- useReducedMotion
- ref_react_native
- .add
- errorMessage
- advisor.controller.ts
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- useRound
- Card
- faDigits
- thresholds.tsx
- ConsultantsController
- PondEntry
- expo
- useAz
- theme-choice.tsx
- owner-pond.tsx
- feed-sheet.ts
- TabBar.tsx
- sync-provider.tsx
- syncFarm
- check
- playwright
- meal-round.tsx
- .farm
- Banner
- formatNumber
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- .report
- queueItems
- notifications.tsx
- entities.ts
- load-fonts.web.ts
- rollback.test.ts
- component-motion.check.cjs
- MealRound
- error-report.ts
- tokens/src/index.ts
- today-board.tsx
- @abziyar/tokens@workspace:*
- tokens/package.json
- @abziyar/ui@workspace:*
- SyncOp
- expo-crypto
- ref_react
- dependencies
- formatNumber
- ThemeProvider.tsx
- view.test.ts
- typed.test.ts
- FeedLoansController
- .record
- fontFamily.ts
- expo-font@~58.0.12
- Props
- sync/package.json
- morning-round.check.cjs
- FeedSheetController
- ui/package.json
- NotesController
- .invite
- compilerOptions
- OxygenAlertsController
- .close
- expo-glass-effect@~58.0.5
- domain/package.json
- peerDependencies
- .push
- MemoryStore
- ref_node_assert
- Props
- protocol.ts
- .summary
- advisor-fixture.cjs
- devDependencies
- advisor.controller.ts
- tasks
- KavenegarSmsSender
- CycleReportsController
- compilerOptions
- expo-secure-store
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- expo-notifications
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- Props
- AlertHistoryController
- expo-status-bar@~58.0.5
- metro.config.js
- Props
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- @tanstack/react-query
- Run locally
- @abziyar/domain@workspace:*
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- react-native
- react-native-safe-area-context
- faDigits
- react-native-svg
- react-native-web.d.ts
- mobile/package.json
- @abziyar/sync@workspace:*
- expo-device
- Sync
- expo-symbols@~58.0.5
- MorningWorkspace
- expo-constants
- @expo-google-fonts/vazirmatn@^0.4.1
- react-native-gesture-handler@~3.3.0
- expo-image
- read-excel-file
- expo-web-browser@~58.0.8
- expo-sqlite
- @expo/ui@~58.0.28
- react-native-reanimated@4.7.1
- react-native-screens@~4.30.1
- env.d.ts
- pnpm-workspace.yaml
- react-native-worklets@0.13.0

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 302 edges
2. `faDigits()` - 266 edges
3. `useAz()` - 244 edges
4. `Button()` - 180 edges
5. `AccessClaims` - 138 edges
6. `ListGroup()` - 138 edges
7. `ListRow()` - 138 edges
8. `Auth` - 130 edges
9. `withUser()` - 123 edges
10. `useSession()` - 104 edges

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

## Communities (163 total, 50 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.05
Nodes (73): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+65 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (10): Auth, AccessClaims, AdminController, planTargets(), ConsultantController, mask(), MeController, NotificationsController (+2 more)

### Community 2 - "app.module.ts"
Cohesion: 0.03
Nodes (62): AppModule, DevSmsSender, loadConfig(), schema, app, config, POND_MONTH_PRICE, ClientErrorNotice (+54 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (67): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+59 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (57): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+49 more)

### Community 5 - "ListGroup"
Cohesion: 0.08
Nodes (51): Admin(), More, MORE, Tab, tabs, AdvisorEntry(), AdvisorRow(), farmRoleNames() (+43 more)

### Community 6 - "Card"
Cohesion: 0.07
Nodes (81): Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm, dmClock() (+73 more)

### Community 7 - "daily-records.tsx"
Cohesion: 0.08
Nodes (35): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+27 more)

### Community 8 - "workspace.tsx"
Cohesion: 0.06
Nodes (7): destinationTitle, roundColumns, DESK_PEERS, ExpertTab, expertTabs, Page, PHONE_PEERS

### Community 9 - "DeskTable"
Cohesion: 0.08
Nodes (51): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+43 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (71): Model, reasonFor(), SyncTable, http(), push(), signIn(), createDb(), createFarmWithOwner() (+63 more)

### Community 11 - "customers.tsx"
Cohesion: 0.08
Nodes (49): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+41 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (49): ColorName, radius, size, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps (+41 more)

### Community 13 - "AzText"
Cohesion: 0.07
Nodes (64): Pick(), head(), PhotoPicker(), OpenLoans(), Local, PondBiometry(), top(), header() (+56 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (80): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+72 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "admin.controller.ts"
Cohesion: 0.05
Nodes (37): Account, customer, decision, Farm, fmt, look, median(), mobile (+29 more)

### Community 18 - "corrections.controller.ts"
Cohesion: 0.09
Nodes (15): correction, CorrectionsController, FIELDS, Kind, kinds, numbers(), report, TABLES (+7 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "owner-home.tsx"
Cohesion: 0.11
Nodes (23): useWarmInventory(), Consultants, OwnerDetail, Report, useReports(), useOwnerDay(), OwnerCriticalProtocol(), clock() (+15 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "subscription.tsx"
Cohesion: 0.24
Nodes (16): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+8 more)

### Community 23 - "useReducedMotion"
Cohesion: 0.11
Nodes (21): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), hasNativeSegmented, NativeSegmented() (+13 more)

### Community 24 - "ref_react_native"
Cohesion: 0.10
Nodes (23): Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton(), Blur(), useGlassMode() (+15 more)

### Community 26 - "errorMessage"
Cohesion: 0.07
Nodes (31): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+23 more)

### Community 27 - "advisor.controller.ts"
Cohesion: 0.13
Nodes (21): ADVISOR, avg(), clamp(), daysBetween(), feedRate(), ForecastPoint, Horizon, horizonDays() (+13 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.13
Nodes (33): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+25 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "useRound"
Cohesion: 0.22
Nodes (11): addRecheck(), applyNoticeReceipt(), latestNotice(), openAlerts(), openNotice(), pendingNotices(), RECHECK_MINUTES, updateNotice() (+3 more)

### Community 34 - "Card"
Cohesion: 0.11
Nodes (22): FileKind, TOPICS, digits(), DOCS, docState(), Draft, DropCard(), EMPTY (+14 more)

### Community 35 - "faDigits"
Cohesion: 0.06
Nodes (77): ChangeForm(), critical(), NoteForm(), num(), PondCard(), DeskMax(), MaxSheet(), addDays() (+69 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.16
Nodes (25): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), text() (+17 more)

### Community 38 - "PondEntry"
Cohesion: 0.16
Nodes (23): importDraft(), object(), reasons, text(), emptyForm(), inspect(), reading(), SkipReason (+15 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useAz"
Cohesion: 0.16
Nodes (19): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+11 more)

### Community 41 - "theme-choice.tsx"
Cohesion: 0.14
Nodes (16): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+8 more)

### Community 42 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (27): Correctable, correctable(), Target, ago(), between(), estimates(), methods, monthDay() (+19 more)

### Community 43 - "feed-sheet.ts"
Cohesion: 0.13
Nodes (22): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), div(), farmHarvest() (+14 more)

### Community 44 - "TabBar.tsx"
Cohesion: 0.15
Nodes (16): FRAME, INSETS, hex(), homeIndicatorBand(), mix(), statusBand(), useFooterBottom(), hoverFade (+8 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (9): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem, SyncProvider() (+1 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "meal-round.tsx"
Cohesion: 0.04
Nodes (86): InventoryData, save(), Meal, reasons, Row, Send, fromAny(), pick() (+78 more)

### Community 50 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 51 - "Banner"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 52 - "formatNumber"
Cohesion: 0.16
Nodes (21): asDate(), clock(), coverage(), Entry, Inventory(), low(), submit(), Item (+13 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (26): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), make(), forecast() (+18 more)

### Community 56 - ".report"
Cohesion: 0.18
Nodes (4): clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier

### Community 57 - "queueItems"
Cohesion: 0.33
Nodes (6): queueItems(), clock(), name(), span(), reasonOf(), refused()

### Community 58 - "notifications.tsx"
Cohesion: 0.09
Nodes (31): Ctx, Session, SessionProvider(), State, Tokens, changed(), clock(), dayHeader() (+23 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.17
Nodes (11): Authed, Transport, PullResponse, PushResponse, create(), current(), day, previous() (+3 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.16
Nodes (22): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+14 more)

### Community 64 - "error-report.ts"
Cohesion: 0.07
Nodes (26): BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS, RejectionTracker, Report (+18 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "today-board.tsx"
Cohesion: 0.60
Nodes (4): one(), Pond, PondList(), pondMeals()

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncOp"
Cohesion: 0.20
Nodes (8): OpOutcome, SyncService, Tx, OpResult, parseOpData(), PushRequest, RejectReason, SyncOp

### Community 72 - "ref_react"
Cohesion: 0.18
Nodes (8): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), RouteTransition(), useAzFonts()

### Community 73 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, expo-file-system@~58.0.16, expo-image-picker@~58.0.10, expo-localization@~58.0.5, expo-router@~58.0.31, expo-system-ui@~58.0.7, phosphor-react-native@3.0.6, react-dom@19.3.0 (+12 more)

### Community 74 - "formatNumber"
Cohesion: 0.06
Nodes (68): ConsultNote(), save(), nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal() (+60 more)

### Community 75 - "ThemeProvider.tsx"
Cohesion: 0.17
Nodes (12): colors, shadows, space, type, usage, zIndex, Palette, ThemeName (+4 more)

### Community 76 - "view.test.ts"
Cohesion: 0.15
Nodes (14): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, QueuedOp, ServerRecord, applied() (+6 more)

### Community 77 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 96 - "MemoryStore"
Cohesion: 0.18
Nodes (6): clonePhone(), MemoryStore, FakeServer, op(), uuid(), Change

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "protocol.ts"
Cohesion: 0.09
Nodes (23): withReceipts(), Row, Entry, LocalRecord, SyncReport, createData, entity, updateData (+15 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - "advisor.controller.ts"
Cohesion: 0.14
Nodes (25): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+17 more)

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

### Community 112 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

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

### Community 140 - "faDigits"
Cohesion: 0.12
Nodes (30): useSession(), PageSkeleton(), useLoans(), Loans(), amount(), dated(), Held, kind() (+22 more)

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 144 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): expo-blur@~58.0.6, expo-haptics@~58.0.8, expo-linking@~58.0.17, expo-splash-screen@~58.0.14, react@19.3.0, react-native-web@~0.21.4, devDependencies, @types/react@~19.3.0 (+13 more)

### Community 149 - "MorningWorkspace"
Cohesion: 0.11
Nodes (27): signalFeedback(), nextPond(), operation(), MorningWorkspace(), aeratorOn(), entryButton(), home(), mealNumber() (+19 more)

### Community 158 - "expo-sqlite"
Cohesion: 0.38
Nodes (4): expo-sqlite@~58.0.17, readSqliteDraft(), readLegacy(), expo-sqlite

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1173 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `app.module.ts`, `.summary`, `ConsultantsController`, `SyncOp`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `FeedLoansController`, `.record`, `admin.controller.ts`, `.farm`, `corrections.controller.ts`, `history.controller.ts`, `.invite`, `.add`, `.close`, `.set`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `daily-records.tsx`, `DeskTable`, `customers.tsx`, `faDigits`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `owner-home.tsx`, `subscription.tsx`, `useReducedMotion`, `corrections.tsx`, `Card`, `thresholds.tsx`, `useAz`, `theme-choice.tsx`, `owner-pond.tsx`, `TabBar.tsx`, `meal-round.tsx`, `formatNumber`, `cycle-reports.tsx`, `queueItems`, `notifications.tsx`, `MealRound`, `today-board.tsx`, `formatNumber`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.04324127906976744 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `daily-records.tsx`, `DeskTable`, `customers.tsx`, `faDigits`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `owner-home.tsx`, `subscription.tsx`, `useReducedMotion`, `ref_react_native`, `errorMessage`, `corrections.tsx`, `Card`, `faDigits`, `thresholds.tsx`, `theme-choice.tsx`, `TabBar.tsx`, `meal-round.tsx`, `Banner`, `formatNumber`, `cycle-reports.tsx`, `notifications.tsx`, `MealRound`, `ref_react`, `formatNumber`, `ThemeProvider.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02819047619047619 - nodes in this community are weakly interconnected._