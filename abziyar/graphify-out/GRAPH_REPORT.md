# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 431 files · ~564,854 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3699 nodes · 12514 edges · 166 communities (119 shown, 47 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9126ead5`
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
- mobile.ts
- Sheet
- Sheet
- schema.ts
- workspace.tsx
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- Auth
- client-errors.controller.ts
- AuthService
- syncFarm
- history.controller.ts
- restore-drill.e2e.test.ts
- AccessClaims
- Sheet.tsx
- .add
- screens/verify.tsx
- Props
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- daily-records.tsx
- SqliteStore
- feed-loans.tsx
- thresholds.tsx
- react-native-svg
- notifications.tsx
- expo
- owner-pond.tsx
- mobile/package.json
- pond-entry.tsx
- TextField.tsx
- subscription.tsx
- MeController
- ListGroup
- check
- playwright
- history-parse.ts
- record.ts
- Card
- admin.controller.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- support.module.ts
- dependencies
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- MealRound
- error-queue.test.ts
- tokens/src/index.ts
- NotificationsController
- MorningWorkspace
- tokens/package.json
- .upload
- SyncService
- theme-choice.tsx
- _layout.tsx
- .report
- formatNumber
- session.tsx
- view.test.ts
- ReviewController
- FeedLoansController
- .record
- component-motion.check.cjs
- main.tsx
- .farm
- sync/package.json
- morning-round.check.cjs
- Chip
- ui/package.json
- contrast.ts
- .invite
- compilerOptions
- TabBar.tsx
- .close
- sync/src/client.ts
- domain/package.json
- peerDependencies
- PondSummaryController
- MemoryStore
- ref_node_assert
- Props
- pond-charts.tsx
- .summary
- advisor-fixture.cjs
- devDependencies
- owner-home.tsx
- tasks
- protocol.ts
- CycleReportsController
- compilerOptions
- .correct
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
- @expo/ui
- owner-pond.tsx
- metro.config.js
- expo-glass-effect@~58.0.5
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-image
- Run locally
- OxygenAlertsController
- feed-sheet.tsx
- DeskTable
- expo-sqlite
- react-native
- .push
- owner-staff.tsx
- error-report.ts
- react-native-web.d.ts
- typed.test.ts
- expo-status-bar@~58.0.5
- corrections.controller.ts
- react-native-reanimated@4.7.1
- ref_react_native
- react-native-safe-area-context@~5.11.1
- react-native-svg@15.16.0
- AlertHistoryController
- KavenegarSmsSender
- day-close.ts
- DayCloseController
- .set
- ThresholdsController
- targetFromReport
- expo-notifications
- expo-font@~58.0.12
- expo-symbols@~58.0.5
- @expo/ui@~58.0.28
- react-dom@19.3.0
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 302 edges
2. `faDigits()` - 265 edges
3. `useAz()` - 244 edges
4. `Button()` - 181 edges
5. `AccessClaims` - 139 edges
6. `ListGroup()` - 138 edges
7. `ListRow()` - 138 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `useSession()` - 108 edges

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

## Communities (166 total, 47 thin omitted)

### Community 0 - "Db"
Cohesion: 0.05
Nodes (72): AuthedRequest, AuthGuard, DB, POOL, Account, customer, decision, Farm (+64 more)

### Community 1 - "withUser"
Cohesion: 0.20
Nodes (4): ConsultantsController, consultantSql(), rank(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (44): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, http() (+36 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (76): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+68 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.07
Nodes (42): addMonths(), answerBy(), clock, Consultant, ConsultantsPage(), act(), cancel(), end() (+34 more)

### Community 5 - "ListGroup"
Cohesion: 0.07
Nodes (48): farmRoleNames(), names, Me, usePhoneCaret(), SignOutAction(), SignOutButton(), ThemeCard(), StockItem (+40 more)

### Community 6 - "Card"
Cohesion: 0.07
Nodes (77): Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm, dmClock() (+69 more)

### Community 7 - "mobile.ts"
Cohesion: 0.31
Nodes (9): schema, formatIranMobile(), normalizeIranMobile(), toAsciiDigits(), toPersianDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText() (+1 more)

### Community 8 - "Sheet"
Cohesion: 0.06
Nodes (58): useLoans(), asDate(), clock(), coverage(), Entry, grouped(), Inventory(), low() (+50 more)

### Community 9 - "Sheet"
Cohesion: 0.06
Nodes (80): Admin(), More, MORE, Tab, tabs, AdvisersPage(), Detail(), DOC (+72 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (66): Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), nextSyncSeq(), pgConstraint(), pgErrorMessage() (+58 more)

### Community 11 - "workspace.tsx"
Cohesion: 0.06
Nodes (11): clockLabel(), Section(), roundColumns, one(), Pond, PondList(), DESK_PEERS, ExpertTab (+3 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (46): ColorName, radius, shadows, Palette, ThemeName, ActionTile(), ActionTileItem, ActionTiles() (+38 more)

### Community 13 - "AzText"
Cohesion: 0.09
Nodes (54): PhotoPicker(), head(), ConsultantCard(), top(), header(), Tag(), Tile(), and() (+46 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.07
Nodes (49): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+41 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "Auth"
Cohesion: 0.18
Nodes (3): Auth, ConsultantController, mask()

### Community 18 - "client-errors.controller.ts"
Cohesion: 0.09
Nodes (15): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, ZodBody, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody (+7 more)

### Community 19 - "AuthService"
Cohesion: 0.08
Nodes (15): AuthController, AuthModule, AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken() (+7 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.06
Nodes (26): setup(), vitest, ProvidedContext, Api, appUrlOf(), Counts, dayOps(), dbUrl() (+18 more)

### Community 23 - "AccessClaims"
Cohesion: 0.22
Nodes (4): AccessClaims, AdminController, median(), monthKey()

### Community 24 - "Sheet.tsx"
Cohesion: 0.13
Nodes (18): SheetProps, hasSheetBarButton, SheetBarButton(), Blur(), useGlassMode(), Blur(), BlurProps, GlassMode (+10 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.12
Nodes (21): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+13 more)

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

### Community 33 - "daily-records.tsx"
Cohesion: 0.07
Nodes (42): load(), DailyRecords(), load(), reported(), reportOf(), setRows(), Filter, kindName() (+34 more)

### Community 34 - "SqliteStore"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 35 - "feed-loans.tsx"
Cohesion: 0.12
Nodes (34): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+26 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (29): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+21 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "notifications.tsx"
Cohesion: 0.14
Nodes (21): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+13 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.17
Nodes (18): ago(), between(), estimates(), monthDay(), one(), OwnerPond(), biomassValue(), clock() (+10 more)

### Community 41 - "mobile/package.json"
Cohesion: 0.08
Nodes (27): @abziyar/sync@workspace:*, expo-blur@~58.0.6, expo-file-system@~58.0.16, expo-splash-screen@~58.0.14, phosphor-react-native@3.0.6, react@19.3.0, react-native@0.88.1, react-native-gesture-handler@~3.3.0 (+19 more)

### Community 42 - "pond-entry.tsx"
Cohesion: 0.26
Nodes (15): inspect(), reading(), FieldRow(), PondEntry(), commitRow(), criticalNeedsResponse(), now(), number() (+7 more)

### Community 43 - "TextField.tsx"
Cohesion: 0.15
Nodes (18): Authed, FarmNote, size, DECIMAL, THOUSANDS, useFullCap(), FieldBox(), FieldFrame() (+10 more)

### Community 44 - "subscription.tsx"
Cohesion: 0.23
Nodes (17): Rows(), Bill, BillPond, days(), dm(), due(), money(), monthName() (+9 more)

### Community 46 - "ListGroup"
Cohesion: 0.10
Nodes (30): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+22 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "history-parse.ts"
Cohesion: 0.11
Nodes (33): active(), blank(), build(), Cell, Column, DateRead, digits(), doy() (+25 more)

### Community 50 - "record.ts"
Cohesion: 0.16
Nodes (19): save(), save(), save(), checked(), createOp(), deleteOp(), InvalidRecord, newId() (+11 more)

### Community 51 - "Card"
Cohesion: 0.11
Nodes (26): wdm, digits(), DOCS, docState(), Draft, DropCard(), EMPTY, ibanOf() (+18 more)

### Community 52 - "admin.controller.ts"
Cohesion: 0.19
Nodes (14): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+6 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.17
Nodes (31): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet() (+23 more)

### Community 56 - "support.module.ts"
Cohesion: 0.09
Nodes (9): SmsSender, Config, HealthController, CLIENT_ERROR_NOTIFIER, ClientErrorNotice, createClientErrorNotifier(), errorShortName(), logger (+1 more)

### Community 57 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, @abziyar/domain@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-device@~58.0.5, @expo-google-fonts/vazirmatn@^0.4.1, expo-haptics@~58.0.8, expo-image-picker@~58.0.10 (+24 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.05
Nodes (70): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+62 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.13
Nodes (16): Authed, FakeServer, op(), uuid(), Transport, Change, MAX_OPS_PER_PUSH, PullResponse (+8 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "MealRound"
Cohesion: 0.19
Nodes (21): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+13 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.09
Nodes (34): useMealReceipts(), addRecheck(), latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), nextPond() (+26 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncService"
Cohesion: 0.14
Nodes (5): OpOutcome, SyncService, OpResult, PushRequest, SyncOp

### Community 71 - "theme-choice.tsx"
Cohesion: 0.11
Nodes (20): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+12 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.17
Nodes (10): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute(), FormPageModal() (+2 more)

### Community 74 - "formatNumber"
Cohesion: 0.08
Nodes (65): MaxSheet(), ConsultNote(), Local, PondBiometry(), ReportForm(), nextRecheck(), Access, cell() (+57 more)

### Community 75 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 82 - ".farm"
Cohesion: 0.18
Nodes (3): actionTitle(), AdvisorController, ConsultAdvisorController

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "Chip"
Cohesion: 0.13
Nodes (21): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+13 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 87 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TabBar.tsx"
Cohesion: 0.09
Nodes (23): FRAME, INSETS, DESKTOP_MIN, RAIL_MIN, EdgeFade(), hex(), homeIndicatorBand(), mix() (+15 more)

### Community 92 - "sync/src/client.ts"
Cohesion: 0.19
Nodes (11): Refused, Entry, LocalRecord, OutboxStatus, SyncReport, Entity, PROTOCOL_VERSION, syncOp (+3 more)

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.11
Nodes (19): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, phosphor-react-native@3.0.6, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font (+11 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (12): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), Day, FeedChart() (+4 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, @expo-google-fonts/vazirmatn@0.4.1, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 103 - "owner-home.tsx"
Cohesion: 0.10
Nodes (30): AdvisorEntry(), useSession(), useWarmRead(), useWarmInventory(), Consultants, useReports(), useOwnerDay(), destinationTitle (+22 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "protocol.ts"
Cohesion: 0.11
Nodes (16): createData, entity, updateData, CLOCK_GRACE_MS, createOp, deleteOp, opBase, PROTOCOLS (+8 more)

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
Cohesion: 0.04
Nodes (61): InventoryData, Meal, reasons, Row, Send, queuedAfter(), applyNoticeReceipt(), CriticalNotice (+53 more)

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

### Community 121 - "@expo/ui"
Cohesion: 0.67
Nodes (3): @expo/ui@~58.0.28, @expo/ui, @expo/ui@*

### Community 122 - "owner-pond.tsx"
Cohesion: 0.14
Nodes (11): Correctable, correctable(), Target, useHistory(), methods, target(), PondSummary, Preset (+3 more)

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

### Community 134 - "feed-sheet.tsx"
Cohesion: 0.24
Nodes (10): Day, dm(), FeedSheetPanel(), open(), save(), FIELDS, Input, Key (+2 more)

### Community 136 - "DeskTable"
Cohesion: 0.33
Nodes (7): DeskTable(), EarningsPage(), Item, monthName(), period(), status(), tracking()

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "owner-staff.tsx"
Cohesion: 0.12
Nodes (29): PageSkeleton(), Loans(), amount(), dated(), Held, kind(), one(), people() (+21 more)

### Community 141 - "error-report.ts"
Cohesion: 0.13
Nodes (15): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+7 more)

### Community 144 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 146 - "corrections.controller.ts"
Cohesion: 0.22
Nodes (8): correction, FIELDS, Kind, kinds, report, TABLES, recordCorrections, recordReports

### Community 148 - "ref_react_native"
Cohesion: 0.08
Nodes (27): OtpInput(), Props, styles, Feedback, signalFeedback(), noBrowserOutline, Props, RouteTransition() (+19 more)

### Community 153 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 157 - "targetFromReport"
Cohesion: 0.50
Nodes (4): fromRow(), targetFromReport(), keep(), openReport()

### Community 159 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1176 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **47 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `ListGroup`, `Card`, `feed-sheet.tsx`, `DeskTable`, `Sheet`, `Sheet`, `owner-staff.tsx`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `ref_react_native`, `corrections.tsx`, `daily-records.tsx`, `feed-loans.tsx`, `thresholds.tsx`, `notifications.tsx`, `owner-pond.tsx`, `TextField.tsx`, `subscription.tsx`, `ListGroup`, `history-parse.ts`, `Card`, `cycle-reports.tsx`, `MealRound`, `theme-choice.tsx`, `formatNumber`, `Chip`, `TabBar.tsx`, `pond-charts.tsx`, `owner-home.tsx`, `model.ts`, `owner-pond.tsx`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.051490037030506086 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withUser` to `Db`, `restore-drill.e2e.test.ts`, `OxygenAlertsController`, `schema.ts`, `Auth`, `corrections.controller.ts`, `history.controller.ts`, `restore-drill.e2e.test.ts`, `AccessClaims`, `.set`, `.set`, `.list`, `MeController`, `admin.controller.ts`, `advisor.controller.ts`, `NotificationsController`, `.upload`, `SyncService`, `.report`, `ReviewController`, `FeedLoansController`, `.record`, `.farm`, `.invite`, `.close`, `.summary`, `CycleReportsController`, `.correct`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0482635342185904 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `withUser`, `OxygenAlertsController`, `schema.ts`, `.push`, `Auth`, `client-errors.controller.ts`, `AuthService`, `corrections.controller.ts`, `history.controller.ts`, `.add`, `.set`, `.set`, `.list`, `MeController`, `admin.controller.ts`, `advisor.controller.ts`, `NotificationsController`, `.upload`, `.report`, `ReviewController`, `FeedLoansController`, `.record`, `.farm`, `.invite`, `.close`, `.summary`, `.correct`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07030812324929972 - nodes in this community are weakly interconnected._