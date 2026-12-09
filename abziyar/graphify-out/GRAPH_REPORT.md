# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 429 files · ~563,194 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3680 nodes · 12381 edges · 157 communities (109 shown, 48 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `59607e09`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- app.module.ts
- owner.tsx
- consultants.tsx
- consultant/profile.tsx
- Card
- Chip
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
- sync.module.ts
- AuthService
- ListGroup
- history.controller.ts
- subscription.tsx
- RouteTransition
- ref_react_native
- .add
- errorMessage
- advisor.controller.ts
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- support.tsx
- Card
- feed-loans.tsx
- thresholds.tsx
- testing.ts
- record.ts
- expo
- useAz
- users.tsx
- DailyRecords
- feed-sheet.ts
- MotionModal
- sync-provider.tsx
- syncFarm
- check
- playwright
- inventory.tsx
- .farm
- HealthController
- SubscriptionController
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- normalizeIranMobile
- expo-file-system
- expo-image-picker
- entities.ts
- load-fonts.web.ts
- rollback.test.ts
- component-motion.check.cjs
- MealRound
- error-report.ts
- tokens/src/index.ts
- phosphor-react-native@3.0.6
- @abziyar/tokens@workspace:*
- tokens/package.json
- react-native-safe-area-context@~5.11.1
- SyncOp
- expo-crypto
- ref_react
- dependencies
- formatNumber
- react-native-web@~0.21.4
- view.test.ts
- typed.test.ts
- FeedLoansController
- .record
- fontFamily.ts
- expo-font@~58.0.12
- Props
- sync/package.json
- morning-round.check.cjs
- feed-sheet.data.ts
- ui/package.json
- NotesController
- .invite
- compilerOptions
- .close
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
- metro.config.js
- Props
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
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
1. `AzText()` - 296 edges
2. `faDigits()` - 263 edges
3. `useAz()` - 242 edges
4. `Button()` - 177 edges
5. `AccessClaims` - 138 edges
6. `ListGroup()` - 136 edges
7. `ListRow()` - 136 edges
8. `Auth` - 130 edges
9. `withUser()` - 123 edges
10. `useSession()` - 105 edges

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

## Communities (157 total, 48 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (73): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, TokenService (+65 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (12): Auth, AccessClaims, ConsultAdvisorController, ConsultantController, mask(), ConsultantsController, consultantSql(), MeController (+4 more)

### Community 2 - "app.module.ts"
Cohesion: 0.03
Nodes (79): AppModule, TokenPair, DevSmsSender, SMS, SmsSender, SupportAlert, hashOtp(), newOtpCode() (+71 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (68): Accuracy, change(), CONFIDENCE, dayName(), dm(), fmt(), Horizon, horizonAt() (+60 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (56): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+48 more)

### Community 5 - "consultant/profile.tsx"
Cohesion: 0.05
Nodes (63): More, MORE, Tab, tabs, farmRoleNames(), names, Me, Logo() (+55 more)

### Community 6 - "Card"
Cohesion: 0.07
Nodes (64): DeskTable(), Consultant(), ConsultantData, daysLeft(), dmClock(), Earnings, errorText(), FileKind (+56 more)

### Community 7 - "Chip"
Cohesion: 0.08
Nodes (31): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+23 more)

### Community 8 - "workspace.tsx"
Cohesion: 0.03
Nodes (86): Meal, prefix(), reasons, Row, Send, applyNoticeReceipt(), CriticalNotice, nextRecheck() (+78 more)

### Community 9 - "DeskTable"
Cohesion: 0.10
Nodes (41): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+33 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (62): planTargets(), Model, reasonFor(), SyncTable, nextSyncSeq(), pgConstraint(), pgErrorMessage(), accounts (+54 more)

### Community 11 - "customers.tsx"
Cohesion: 0.11
Nodes (24): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+16 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.05
Nodes (92): DeskMax(), Props, ColorName, colors, duration, easing, radius, shadows (+84 more)

### Community 13 - "AzText"
Cohesion: 0.06
Nodes (66): Pick(), head(), Authed, ConsultNote(), FarmNote, DropCard(), Section(), head() (+58 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.06
Nodes (60): applyAnswers(), clean(), Counts, Cycle, span(), errorMessage(), submit(), Page (+52 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "admin.controller.ts"
Cohesion: 0.07
Nodes (29): Account, AdminController, customer, decision, Farm, fmt, look, median() (+21 more)

### Community 18 - "sync.module.ts"
Cohesion: 0.15
Nodes (4): AuthModule, CorrectionsController, numbers(), SyncModule

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "ListGroup"
Cohesion: 0.05
Nodes (61): AdvisorEntry(), AdvisorRow(), PageSkeleton(), AccountPage(), useWarmInventory(), Storekeeper(), Avatar(), Support() (+53 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "subscription.tsx"
Cohesion: 0.23
Nodes (17): Rows(), Bill, BillPond, days(), dm(), due(), money(), monthName() (+9 more)

### Community 23 - "RouteTransition"
Cohesion: 0.14
Nodes (3): RouteTransition(), CheckboxProps, SwitchProps

### Community 24 - "ref_react_native"
Cohesion: 0.08
Nodes (16): App(), only, q, TurboModuleRegistry, SCREENS, Blur(), useGlassMode(), BlurProps (+8 more)

### Community 26 - "errorMessage"
Cohesion: 0.09
Nodes (29): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+21 more)

### Community 27 - "advisor.controller.ts"
Cohesion: 0.13
Nodes (21): day(), addDays(), ADVISOR, avg(), clamp(), daysBetween(), Forecast, ForecastPoint (+13 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.05
Nodes (67): clockAt(), Correctable, correctable(), CorrectionForm(), save(), start(), dayMonth(), dayWord() (+59 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.12
Nodes (27): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+19 more)

### Community 33 - "support.tsx"
Cohesion: 0.15
Nodes (24): Admin(), ago(), clock, Device, Devices, LogRow, Look, version() (+16 more)

### Community 34 - "Card"
Cohesion: 0.08
Nodes (37): clock, dm, wdm, EarningsPage(), Item, monthName(), period(), status() (+29 more)

### Community 35 - "feed-loans.tsx"
Cohesion: 0.08
Nodes (51): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+43 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.21
Nodes (19): DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove(), text() (+11 more)

### Community 37 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 38 - "record.ts"
Cohesion: 0.18
Nodes (14): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+6 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useAz"
Cohesion: 0.13
Nodes (25): Band, Pt, ScenarioChart(), TrendChart(), clockFa(), follow(), axisDates(), ChartCard() (+17 more)

### Community 41 - "users.tsx"
Cohesion: 0.22
Nodes (13): phone(), ROLE, UserRow, ended(), Filter, FILTERS, role(), state() (+5 more)

### Community 42 - "DailyRecords"
Cohesion: 0.24
Nodes (7): DailyRecords(), load(), reported(), reportOf(), setRows(), summary(), number()

### Community 43 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (16): feedRate(), div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg() (+8 more)

### Community 44 - "MotionModal"
Cohesion: 0.15
Nodes (11): FRAME, INSETS, hex(), homeIndicatorBand(), mix(), useFooterBottom(), CriticalScreen(), MotionModal() (+3 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.11
Nodes (16): localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem (+8 more)

### Community 46 - "syncFarm"
Cohesion: 0.29
Nodes (3): LocalStore, syncFarm(), Change

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.08
Nodes (24): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+16 more)

### Community 49 - "inventory.tsx"
Cohesion: 0.04
Nodes (82): Entry, submit(), InventoryData, Item, Mode, Movement, movementName, REASONS (+74 more)

### Community 50 - ".farm"
Cohesion: 0.28
Nodes (3): actionTitle(), AdvisorController, Tx

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (26): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+18 more)

### Community 56 - "normalizeIranMobile"
Cohesion: 0.12
Nodes (13): schema, clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier, formatIranMobile(), normalizeIranMobile(), toAsciiDigits() (+5 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.11
Nodes (18): expo-constants@~58.0.16, Authed, FakeServer, op(), uuid(), Transport, MAX_OPS_PER_PUSH, PullResponse (+10 more)

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.13
Nodes (27): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+19 more)

### Community 64 - "error-report.ts"
Cohesion: 0.09
Nodes (18): BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS, RejectionTracker, Report (+10 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncOp"
Cohesion: 0.21
Nodes (6): OpOutcome, SyncService, Tx, OpResult, parseOpData(), RejectReason

### Community 72 - "ref_react"
Cohesion: 0.11
Nodes (20): RootLayout(), Routes(), webLayout(), WebRoute(), Ctx, Session, SessionProvider(), State (+12 more)

### Community 73 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, expo-blur@~58.0.6, expo-glass-effect@~58.0.5, expo-localization@~58.0.5, expo-router@~58.0.31, expo-secure-store@~58.0.3, expo-status-bar@~58.0.5, expo-system-ui@~58.0.7 (+11 more)

### Community 74 - "formatNumber"
Cohesion: 0.07
Nodes (75): Local, PondBiometry(), load(), save(), Access, cell(), DateField(), dateLabel() (+67 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 77 - "typed.test.ts"
Cohesion: 0.17
Nodes (12): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+4 more)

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
Cohesion: 0.15
Nodes (12): assert, { chromium, webkit }, fs, main(), { once }, path, run(), assert (+4 more)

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

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "protocol.ts"
Cohesion: 0.10
Nodes (20): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+12 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - "advisor.controller.ts"
Cohesion: 0.14
Nodes (24): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+16 more)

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
Cohesion: 0.13
Nodes (29): useSession(), amount(), dated(), Held, kind(), one(), people(), pondName() (+21 more)

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 144 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): @abziyar/ui@workspace:*, expo-haptics@~58.0.8, expo-linking@~58.0.17, expo-splash-screen@~58.0.14, react@19.3.0, react-dom@19.3.0, devDependencies, @types/react@~19.3.0 (+13 more)

### Community 149 - "MorningWorkspace"
Cohesion: 0.11
Nodes (31): addRecheck(), latestNotice(), openNotice(), updateNotice(), signalFeedback(), nextPond(), operation(), receiptLabel() (+23 more)

### Community 158 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1173 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAz()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `consultant/profile.tsx`, `Card`, `Chip`, `workspace.tsx`, `DeskTable`, `customers.tsx`, `faDigits`, `ui/src/index.ts`, `history-import.tsx`, `ListGroup`, `subscription.tsx`, `errorMessage`, `corrections.tsx`, `Card`, `feed-loans.tsx`, `useAz`, `users.tsx`, `DailyRecords`, `MotionModal`, `inventory.tsx`, `cycle-reports.tsx`, `MealRound`, `ref_react`, `formatNumber`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.042249766759962684 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `consultant/profile.tsx`, `Card`, `Chip`, `workspace.tsx`, `DeskTable`, `customers.tsx`, `ui/src/index.ts`, `AzText`, `history-import.tsx`, `faDigits`, `ListGroup`, `MorningWorkspace`, `subscription.tsx`, `corrections.tsx`, `support.tsx`, `Card`, `feed-loans.tsx`, `users.tsx`, `DailyRecords`, `inventory.tsx`, `cycle-reports.tsx`, `MealRound`, `formatNumber`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.04133738601823708 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `app.module.ts`, `.summary`, `SyncOp`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `FeedLoansController`, `.record`, `admin.controller.ts`, `.farm`, `sync.module.ts`, `feed-sheet.data.ts`, `history.controller.ts`, `.invite`, `.add`, `.close`, `.set`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02928444104914693 - nodes in this community are weakly interconnected._