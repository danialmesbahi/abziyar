# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 427 files · ~549,403 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3671 nodes · 12394 edges · 170 communities (118 shown, 52 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ba041af3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- app.module.ts
- owner.tsx
- consultants.tsx
- storekeeper.tsx
- Card
- save
- workspace.tsx
- advisers.tsx
- schema.ts
- Sheet
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- AdminController
- AuthService
- round-review.tsx
- history.controller.ts
- AzText
- useReducedMotion
- ref_react_native
- .add
- errorMessage
- advisor.controller.ts
- .set
- owner-home.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- use-round.ts
- Card
- Button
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
- inventory.tsx
- .farm
- Banner
- critical-delivery.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- client-errors.controller.ts
- write
- notifications.tsx
- entities.ts
- customers.tsx
- rollback.test.ts
- component-motion.check.cjs
- MealRound
- api.ts
- tokens/src/index.ts
- feed-sheet.data.ts
- error-queue.test.ts
- tokens/package.json
- ErrorReportQueue
- SyncOp
- rollback.test.ts
- ref_react
- dependencies
- formatNumber
- ThemeProvider.tsx
- view.test.ts
- typed.test.ts
- FeedLoansController
- .record
- fontFamily.ts
- session.tsx
- Props
- sync/package.json
- morning-round.check.cjs
- .set
- ui/package.json
- NotesController
- .invite
- compilerOptions
- OxygenAlertsController
- .close
- checkStorage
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
- CycleReportsController
- compilerOptions
- home.tsx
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
- farm.tsx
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
- expo-blur@~58.0.6
- workspace.tsx
- expo-constants
- @expo-google-fonts/vazirmatn@^0.4.1
- expo-haptics
- expo-image
- expo-image-picker
- expo-linking@~58.0.17
- expo-localization@~58.0.5
- expo-web-browser@~58.0.8
- expo-sqlite
- expo-system-ui@~58.0.7
- @expo/ui@~58.0.28
- react-dom@19.3.0
- react-native@0.88.1
- react-native-reanimated@4.7.1
- react-native-safe-area-context@~5.11.1
- react-native-screens@~4.30.1
- react-native-svg@15.16.0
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
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (170 total, 52 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (83): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, TokenPair (+75 more)

### Community 1 - "AccessClaims"
Cohesion: 0.05
Nodes (12): Auth, AccessClaims, ConsultantController, mask(), ConsultantsController, consultantSql(), MeController, NotificationsController (+4 more)

### Community 2 - "app.module.ts"
Cohesion: 0.03
Nodes (73): AppModule, AuthModule, DevSmsSender, SMS, SmsSender, SupportAlert, Config, CONFIG (+65 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (79): Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa(), CONFIDENCE (+71 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (47): addMonths(), answerBy(), clock, Consultant, ConsultantsPage(), act(), cancel(), end() (+39 more)

### Community 5 - "storekeeper.tsx"
Cohesion: 0.09
Nodes (37): Admin(), More, MORE, Tab, tabs, AccessPage(), Me, Logo() (+29 more)

### Community 6 - "Card"
Cohesion: 0.09
Nodes (52): Consultant(), daysLeft(), dmClock(), Earnings, errorText(), list(), money(), net() (+44 more)

### Community 7 - "save"
Cohesion: 0.26
Nodes (12): nextPond(), home(), openDestination(), openPonds(), pondList(), save(), select(), setDestination() (+4 more)

### Community 8 - "workspace.tsx"
Cohesion: 0.06
Nodes (8): destinationTitle, Row, roundColumns, DESK_PEERS, ExpertTab, expertTabs, Page, PHONE_PEERS

### Community 9 - "advisers.tsx"
Cohesion: 0.14
Nodes (32): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+24 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (66): planTargets(), Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq() (+58 more)

### Community 11 - "Sheet"
Cohesion: 0.08
Nodes (42): ago(), Billing, BillRow, clock, ConsultantRow, Consultants, daysAgo(), Device (+34 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.10
Nodes (39): ColorName, radius, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize (+31 more)

### Community 13 - "AzText"
Cohesion: 0.09
Nodes (43): farmRoleNames(), names, OpenLoans(), Storekeeper(), head(), top(), header(), and() (+35 more)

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
Cohesion: 0.10
Nodes (14): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+6 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "round-review.tsx"
Cohesion: 0.20
Nodes (8): Field, Pond, reasonLabel, cellStyles, columns, previousAge(), rejection, trsub

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "AzText"
Cohesion: 0.07
Nodes (60): DeskTable(), ConsultNote(), save(), Alert, Filter, ConsultantCard(), Directory(), money() (+52 more)

### Community 23 - "useReducedMotion"
Cohesion: 0.10
Nodes (23): duration, Disclosure(), AnimatedPressable, Lift(), Checkbox(), CheckboxProps, hasNativeSegmented, NativeSegmented() (+15 more)

### Community 24 - "ref_react_native"
Cohesion: 0.12
Nodes (19): Authed, FarmNote, Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode() (+11 more)

### Community 26 - "errorMessage"
Cohesion: 0.08
Nodes (27): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+19 more)

### Community 27 - "advisor.controller.ts"
Cohesion: 0.13
Nodes (25): day(), addDays(), ADVISOR, avg(), clamp(), cycleDay(), daysBetween(), Forecast (+17 more)

### Community 29 - "owner-home.tsx"
Cohesion: 0.05
Nodes (83): AdvisorEntry(), AdvisorRow(), useSession(), useWarmInventory(), Support(), Consultants, clockAt(), correctable() (+75 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "use-round.ts"
Cohesion: 0.18
Nodes (10): applyNoticeReceipt(), pendingNotices(), needsReceipt(), sendPending(), withReceipts(), readSqliteDraft(), readLegacy(), Form (+2 more)

### Community 34 - "Card"
Cohesion: 0.10
Nodes (26): ConsultantData, FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft (+18 more)

### Community 35 - "Button"
Cohesion: 0.07
Nodes (62): area(), depth(), ManySheet(), NewCustomer(), cancel(), create(), num(), head() (+54 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.16
Nodes (24): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), text() (+16 more)

### Community 37 - "NumberField.tsx"
Cohesion: 0.23
Nodes (13): size, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus() (+5 more)

### Community 38 - "PondEntry"
Cohesion: 0.17
Nodes (23): importDraft(), object(), reasons, text(), emptyForm(), inspect(), reading(), SkipReason (+15 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useAz"
Cohesion: 0.15
Nodes (14): axisDates(), Day, FeedChart(), NICE, Illustration(), Stepper(), Frame(), SheetAction() (+6 more)

### Community 41 - "ref_pg"
Cohesion: 0.14
Nodes (11): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), rotateSyncEpochs(), createTestDatabase() (+3 more)

### Community 42 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (26): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+18 more)

### Community 43 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (16): feedRate(), div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg() (+8 more)

### Community 44 - "TabBar.tsx"
Cohesion: 0.14
Nodes (16): FRAME, INSETS, EdgeFade(), hex(), homeIndicatorBand(), mix(), statusBand(), useFooterBottom() (+8 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (9): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem, SyncProvider() (+1 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "inventory.tsx"
Cohesion: 0.05
Nodes (75): choose(), useLoans(), asDate(), clock(), coverage(), Entry, grouped(), Inventory() (+67 more)

### Community 50 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 51 - "Banner"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 52 - "critical-delivery.ts"
Cohesion: 0.31
Nodes (9): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), Round (+1 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.18
Nodes (29): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet() (+21 more)

### Community 56 - "client-errors.controller.ts"
Cohesion: 0.09
Nodes (17): ZodBody, schema, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier (+9 more)

### Community 57 - "write"
Cohesion: 0.17
Nodes (14): queuedAfter(), sendNotePhotos(), Capture, capture(), LocalOp, PendingClose, recorded(), useDayReport() (+6 more)

### Community 58 - "notifications.tsx"
Cohesion: 0.14
Nodes (19): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+11 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (37): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+29 more)

### Community 60 - "customers.tsx"
Cohesion: 0.16
Nodes (15): CustomerPhone(), CustomersPage(), ponds(), digits(), Draft, e164(), EMPTY, Filter (+7 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.14
Nodes (16): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+8 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.10
Nodes (28): InventoryData, deliver(), Meal, MealRound(), historyOf(), itemName(), openFeed(), previous() (+20 more)

### Community 64 - "api.ts"
Cohesion: 0.14
Nodes (14): noteResponse(), api(), BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+6 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "feed-sheet.data.ts"
Cohesion: 0.36
Nodes (7): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), SheetDay

### Community 67 - "error-queue.test.ts"
Cohesion: 0.21
Nodes (6): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorSendResult, ids(), MemoryStore, Report

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncOp"
Cohesion: 0.21
Nodes (7): OpOutcome, SyncService, Tx, OpResult, parseOpData(), RejectReason, SyncOp

### Community 71 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 72 - "ref_react"
Cohesion: 0.08
Nodes (12): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), RouteTransition(), Props (+4 more)

### Community 73 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-glass-effect@~58.0.5, expo-router@~58.0.31, expo-secure-store@~58.0.3, expo-splash-screen@~58.0.14, react@19.3.0 (+10 more)

### Community 74 - "formatNumber"
Cohesion: 0.07
Nodes (70): Local, PondBiometry(), load(), save(), nextRecheck(), Access, cell(), DateField() (+62 more)

### Community 75 - "ThemeProvider.tsx"
Cohesion: 0.10
Nodes (20): Ctx, Mini(), OPTIONS, Pal, pop, Tile(), useTween(), colors (+12 more)

### Community 76 - "view.test.ts"
Cohesion: 0.13
Nodes (15): useSync(), Change numbers, Epoch: server restored from backup, Morning rounds, Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull` (+7 more)

### Community 77 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 81 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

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

### Community 92 - "checkStorage"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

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
Cohesion: 0.20
Nodes (14): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), Refused, The phone, OutboxStatus (+6 more)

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

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "home.tsx"
Cohesion: 0.33
Nodes (6): equal(), initialView, Marker, useWorkspaceNavigation(), View, WorkspaceNavigation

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

### Community 122 - "farm.tsx"
Cohesion: 0.16
Nodes (25): clock, dm, isToday(), when(), EarningsPage(), Item, monthName(), period() (+17 more)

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
Cohesion: 0.09
Nodes (43): PageSkeleton(), AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+35 more)

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 144 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): expo-crypto@~58.0.8, expo-font@~58.0.12, expo-status-bar@~58.0.5, expo-symbols@~58.0.5, phosphor-react-native@3.0.6, react-native-gesture-handler@~3.3.0, devDependencies, @types/react@~19.3.0 (+13 more)

### Community 149 - "workspace.tsx"
Cohesion: 0.09
Nodes (24): operation(), receiptLabel(), useOnboarding(), PhoneCard(), QueueItem, queueItems(), clock(), name() (+16 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1172 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **52 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `app.module.ts`, `.summary`, `SyncOp`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `FeedLoansController`, `.record`, `admin.controller.ts`, `AdminController`, `.farm`, `.set`, `history.controller.ts`, `.invite`, `.add`, `.close`, `.set`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.040354330708661415 - nodes in this community are weakly interconnected._
- **Why does `AzText()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `storekeeper.tsx`, `Card`, `advisers.tsx`, `Sheet`, `faDigits`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `round-review.tsx`, `workspace.tsx`, `useReducedMotion`, `ref_react_native`, `errorMessage`, `owner-home.tsx`, `Card`, `Button`, `thresholds.tsx`, `NumberField.tsx`, `useAz`, `owner-pond.tsx`, `TabBar.tsx`, `inventory.tsx`, `Banner`, `cycle-reports.tsx`, `notifications.tsx`, `customers.tsx`, `MealRound`, `formatNumber`, `ThemeProvider.tsx`, `farm.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.04625984251968504 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `storekeeper.tsx`, `Card`, `advisers.tsx`, `Sheet`, `faDigits`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `round-review.tsx`, `AzText`, `useReducedMotion`, `ref_react_native`, `errorMessage`, `owner-home.tsx`, `Card`, `Button`, `thresholds.tsx`, `NumberField.tsx`, `TabBar.tsx`, `inventory.tsx`, `Banner`, `cycle-reports.tsx`, `notifications.tsx`, `customers.tsx`, `MealRound`, `ref_react`, `formatNumber`, `ThemeProvider.tsx`, `farm.tsx`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02766189007799746 - nodes in this community are weakly interconnected._