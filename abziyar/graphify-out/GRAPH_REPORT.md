# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 449 files · ~583,833 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3808 nodes · 13216 edges · 183 communities (125 shown, 58 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9360a402`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- Auth
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- morning/profile.tsx
- farm.tsx
- feed-sheet.ts
- AlertHistory
- TabBar.tsx
- schema.ts
- subscription.tsx
- ref_react_native
- notes.tsx
- auth.controller.ts
- api/package.json
- design-reference.check.cjs
- use-round.ts
- .correct
- AuthService
- syncFarm
- history.controller.ts
- testing.ts
- admin.controller.ts
- Sheet.tsx
- screens/verify.tsx
- error-report.ts
- .set
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- observation.tsx
- thresholds.tsx
- SegmentedControl.tsx
- owner-staff.tsx
- expo
- owner-pond.tsx
- scripts
- sync/src/index.ts
- session.tsx
- AccessClaims
- dependencies
- DailyRecords
- check
- playwright
- subscription.e2e.test.ts
- AccessClaims
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- expo-sqlite
- mobile/package.json
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- owner-home.tsx
- error-queue.test.ts
- tokens/src/index.ts
- preview.mjs
- MorningWorkspace
- tokens/package.json
- .upload
- Tx
- MotionModal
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
- named.ts
- ui/package.json
- KavenegarSmsSender
- .invite
- compilerOptions
- TopBar
- .close
- dependencies
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- component-motion.check.cjs
- consultant/profile.tsx
- advisor-fixture.cjs
- history-import.tsx
- corrections.tsx
- tasks
- expo-file-system
- CycleReportsController
- compilerOptions
- MeController
- token-store.web.ts
- mobile/tsconfig.json
- useAz
- PondEntry
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- inventory.tsx
- expo-image
- protocol.ts
- metro.config.js
- sync-provider.tsx
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-linking@~58.0.17
- Run locally
- owner-review.tsx
- react-native
- api.ts
- ErrorReportQueue
- _layout.tsx
- NotificationsController
- .report
- write
- react-native-web.d.ts
- expo-system-ui@~58.0.7
- OxygenAlertsController
- contrast.ts
- PondsController
- ref_react
- pond-charts.tsx
- ReviewController
- typed.test.ts
- SectionHeader
- react-native-screens@~4.30.1
- Abziyar icon set — drawing spec (v2, filled)
- FeedSheetController
- Checkbox.tsx
- use-workspace-navigation.ts
- PondSummaryController
- day-close.ts
- fontFamily.ts
- @tanstack/react-query
- gen.sh
- @expo-google-fonts/vazirmatn@^0.4.1
- expo-blur@~58.0.6
- expo-constants
- expo-device
- env.d.ts
- pnpm-workspace.yaml
- react-native-svg@15.16.0
- expo-haptics
- expo-image-picker
- expo-localization@~58.0.5
- @expo/ui@~58.0.28
- expo-web-browser@~58.0.8
- react-native-reanimated@4.7.1
- react-dom@19.3.0
- react-native@0.88.1
- react-native-safe-area-context@~5.11.1
- react-native-worklets@0.13.0
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 307 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 256 edges
4. `Button()` - 187 edges
5. `ListRow()` - 146 edges
6. `ListGroup()` - 144 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `MorningWorkspace()` - 116 edges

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

## Communities (183 total, 58 thin omitted)

### Community 0 - "Db"
Cohesion: 0.05
Nodes (64): AuthedRequest, AuthGuard, AuthModule, Config, CONFIG, DB, POOL, HealthController (+56 more)

### Community 1 - "Auth"
Cohesion: 0.16
Nodes (3): ConsultantController, mask(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (51): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, http() (+43 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (85): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+77 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (53): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+45 more)

### Community 5 - "morning/profile.tsx"
Cohesion: 0.06
Nodes (71): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+63 more)

### Community 6 - "farm.tsx"
Cohesion: 0.06
Nodes (95): Consultant(), Tab, tabs(), clock, ConsultantData, daysLeft(), dm, dmClock() (+87 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.10
Nodes (22): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), div(), farmHarvest() (+14 more)

### Community 8 - "AlertHistory"
Cohesion: 0.24
Nodes (11): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+3 more)

### Community 9 - "TabBar.tsx"
Cohesion: 0.16
Nodes (15): FRAME, INSETS, hex(), homeIndicatorBand(), mix(), PhoneBarShown, statusBand(), useFooterBottom() (+7 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (62): Model, reasonFor(), SyncTable, nextSyncSeq(), pgConstraint(), pgErrorCode(), pgErrorMessage(), accounts (+54 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.24
Nodes (16): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+8 more)

### Community 12 - "ref_react_native"
Cohesion: 0.12
Nodes (28): ColorName, radius, size, CaretUpDownIcon, MagnifyingGlassIcon, WarningCircleIcon, WarningIcon, XCircleIcon (+20 more)

### Community 13 - "notes.tsx"
Cohesion: 0.10
Nodes (33): choose(), save(), fromAny(), pick(), Waybill, WaybillInput(), choose(), farmClock() (+25 more)

### Community 14 - "auth.controller.ts"
Cohesion: 0.18
Nodes (8): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, ZodBody, PullQuery, MAX_CHANGES_PER_PULL

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (38): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+30 more)

### Community 17 - "use-round.ts"
Cohesion: 0.08
Nodes (36): queuedAfter(), applyNoticeReceipt(), pendingNotices(), needsReceipt(), sendPending(), withReceipts(), readSqliteDraft(), readLegacy() (+28 more)

### Community 19 - "AuthService"
Cohesion: 0.07
Nodes (13): AuthController, AuthService, fail(), TokenPair, SmsSender, hashOtp(), newOtpCode(), newRefreshToken() (+5 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "testing.ts"
Cohesion: 0.14
Nodes (11): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), rotateSyncEpochs(), createTestDatabase() (+3 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.07
Nodes (36): Account, customer, decision, Farm, fmt, look, mobile, older() (+28 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.15
Nodes (11): Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode(), Target (+3 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (30): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+22 more)

### Community 27 - "error-report.ts"
Cohesion: 0.19
Nodes (10): BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS, RejectionTracker, Report (+2 more)

### Community 29 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "Sheet"
Cohesion: 0.05
Nodes (100): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+92 more)

### Community 34 - "SqliteStore"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 35 - "observation.tsx"
Cohesion: 0.20
Nodes (3): Props, TimeWheel(), Wheel()

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (29): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+21 more)

### Community 37 - "SegmentedControl.tsx"
Cohesion: 0.24
Nodes (7): cleanNumberInput(), DECIMAL, THOUSANDS, hasNativeSegmented, NativeSegmented(), DrawnSegmented(), Segment

### Community 38 - "owner-staff.tsx"
Cohesion: 0.12
Nodes (29): DeskTable(), AddPond(), save(), describe(), FarmOverview(), kinds, PondType, toLabel() (+21 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (28): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+20 more)

### Community 41 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, db:migrate, design:check, design:gate, dev:api, dev:mobile, lint, test (+1 more)

### Community 42 - "sync/src/index.ts"
Cohesion: 0.10
Nodes (14): CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), CLIENT_ERROR_NOTIFIER, ClientErrorNotice, ClientErrorNotifier (+6 more)

### Community 43 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

### Community 44 - "AccessClaims"
Cohesion: 0.22
Nodes (4): AccessClaims, AdminController, median(), monthKey()

### Community 45 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-glass-effect@~58.0.5, expo-router@~58.0.31, expo-secure-store@~58.0.3, expo-splash-screen@~58.0.14, react@19.3.0 (+10 more)

### Community 46 - "DailyRecords"
Cohesion: 0.09
Nodes (25): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), useReports(), DailyRecords() (+17 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.13
Nodes (15): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+7 more)

### Community 49 - "subscription.e2e.test.ts"
Cohesion: 0.13
Nodes (19): schema, Bill, confirm(), http(), lastCode(), normal(), path(), report() (+11 more)

### Community 50 - "AccessClaims"
Cohesion: 0.20
Nodes (4): Auth, ConsultantsController, consultantSql(), rank()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.07
Nodes (48): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps (+40 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (25): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), make(), forecast() (+17 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): expo-crypto@~58.0.8, expo-font@~58.0.12, expo-status-bar@~58.0.5, expo-symbols@~58.0.5, phosphor-react-native@3.0.6, react-native-gesture-handler@~3.3.0, devDependencies, @types/react@~19.3.0 (+13 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.14
Nodes (15): Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse, PushResponse (+7 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.12
Nodes (12): from, here, ext, body, exportsList, files, here, list (+4 more)

### Community 63 - "owner-home.tsx"
Cohesion: 0.12
Nodes (22): useWarmRead(), useWarmInventory(), Consultants, fromRow(), targetFromReport(), useOwnerDay(), OwnerCriticalProtocol(), clock() (+14 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.21
Nodes (6): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "preview.mjs"
Cohesion: 0.28
Nodes (7): acct, acctCard(), here, inner(), list, sym, use()

### Community 67 - "MorningWorkspace"
Cohesion: 0.08
Nodes (43): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), Feedback (+35 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.14
Nodes (5): OpOutcome, SyncService, OpResult, PushRequest, SyncOp

### Community 71 - "MotionModal"
Cohesion: 0.12
Nodes (10): hasNativeSegmented, keepHeight(), MotionModal(), panelRef(), play(), scrimRef(), hasSheetBarButton, SheetPresenter() (+2 more)

### Community 72 - "theme-choice.tsx"
Cohesion: 0.13
Nodes (18): Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+10 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.07
Nodes (63): Local, PondBiometry(), load(), save(), Props, nextRecheck(), Access, cell() (+55 more)

### Community 75 - "MealRound"
Cohesion: 0.16
Nodes (22): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+14 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.17
Nodes (15): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+7 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.13
Nodes (17): assert, { chromium, webkit }, { once }, run(), pinClock(), assert, { chromium, webkit }, fs (+9 more)

### Community 85 - "named.ts"
Cohesion: 0.05
Nodes (54): destinationTitle, changed(), clock(), dayHeader(), dayKey(), entityName, Group, groups (+46 more)

### Community 86 - "ui/package.json"
Cohesion: 0.08
Nodes (30): description, devDependencies, phosphor-react-native@3.0.6, react-dom@19.3.0, react-native-svg@15.16.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0 (+22 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TopBar"
Cohesion: 0.10
Nodes (36): PageSkeleton(), Meal, reasons, Row, Send, top(), header(), and() (+28 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, @abziyar/tokens, @samasante/liquid-glass

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.09
Nodes (22): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@0.4.1, @expo/ui@~58.0.28, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur (+14 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.29
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.09
Nodes (34): mark(), FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft (+26 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (82): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+74 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.13
Nodes (32): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+24 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "expo-file-system"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 111 - "useAz"
Cohesion: 0.15
Nodes (18): MenuRow(), Stepper(), Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton() (+10 more)

### Community 112 - "PondEntry"
Cohesion: 0.08
Nodes (40): importDraft(), object(), reasons, text(), Confirmation, Context, emptyForm(), Field (+32 more)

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

### Community 120 - "inventory.tsx"
Cohesion: 0.07
Nodes (57): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+49 more)

### Community 122 - "protocol.ts"
Cohesion: 0.09
Nodes (22): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+14 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (12): localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, OutboxStatus (+4 more)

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

### Community 133 - "owner-review.tsx"
Cohesion: 0.27
Nodes (12): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+4 more)

### Community 134 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 136 - "api.ts"
Cohesion: 0.32
Nodes (5): noteResponse(), api(), API_URL, ApiError, send()

### Community 138 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 141 - "write"
Cohesion: 0.10
Nodes (26): cancel(), Logo(), choose(), askNotifications(), Dots(), Illustration(), Intro(), keyOf (+18 more)

### Community 146 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 148 - "ref_react"
Cohesion: 0.11
Nodes (23): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+15 more)

### Community 149 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 152 - "SectionHeader"
Cohesion: 0.21
Nodes (13): chunk(), Day, dm(), FeedSheetPanel(), fed(), open(), save(), variance() (+5 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 156 - "Checkbox.tsx"
Cohesion: 0.50
Nodes (3): Checkbox(), CheckboxProps, CheckMark()

### Community 157 - "use-workspace-navigation.ts"
Cohesion: 0.33
Nodes (6): equal(), initialView, Marker, useWorkspaceNavigation(), View, WorkspaceNavigation

### Community 159 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 160 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1180 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **58 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AzText()` connect `farm.tsx` to `owner.tsx`, `consultants.tsx`, `morning/profile.tsx`, `owner-review.tsx`, `AlertHistory`, `TabBar.tsx`, `subscription.tsx`, `ref_react_native`, `notes.tsx`, `write`, `use-round.ts`, `ref_react`, `pond-charts.tsx`, `SectionHeader`, `screens/verify.tsx`, `Checkbox.tsx`, `Sheet`, `observation.tsx`, `thresholds.tsx`, `SegmentedControl.tsx`, `owner-staff.tsx`, `owner-pond.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `named.ts`, `TopBar`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `useAz`, `PondEntry`, `inventory.tsx`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.05225225225225225 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `morning/profile.tsx`, `farm.tsx`, `TabBar.tsx`, `_layout.tsx`, `subscription.tsx`, `ref_react_native`, `notes.tsx`, `write`, `ref_react`, `pond-charts.tsx`, `screens/verify.tsx`, `Checkbox.tsx`, `Sheet`, `observation.tsx`, `thresholds.tsx`, `SegmentedControl.tsx`, `owner-staff.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `MorningWorkspace`, `MotionModal`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `named.ts`, `TopBar`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `PondEntry`, `inventory.tsx`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03978678850180849 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `morning/profile.tsx`, `farm.tsx`, `owner-review.tsx`, `AlertHistory`, `subscription.tsx`, `ref_react_native`, `notes.tsx`, `use-round.ts`, `pond-charts.tsx`, `SectionHeader`, `Sheet`, `observation.tsx`, `thresholds.tsx`, `SegmentedControl.tsx`, `owner-staff.tsx`, `owner-pond.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `named.ts`, `TopBar`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `useAz`, `PondEntry`, `inventory.tsx`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05994051704415466 - nodes in this community are weakly interconnected._