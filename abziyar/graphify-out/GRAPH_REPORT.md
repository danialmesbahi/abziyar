# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 435 files · ~568,555 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3723 nodes · 12657 edges · 176 communities (122 shown, 54 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f4e5aaa5`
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
- HealthController
- schema.ts
- subscription.tsx
- ref_react_native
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
- subscription.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- sync.e2e.test.ts
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- Button
- thresholds.tsx
- react-native-svg
- owner-staff.tsx
- expo
- owner-pond.tsx
- workspace.tsx
- sync/src/index.ts
- session.tsx
- AccessClaims
- dependencies
- DailyRecords
- check
- playwright
- domain/src/index.ts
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
- Props
- MorningWorkspace
- tokens/package.json
- .upload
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
- notifications.tsx
- devDependencies
- @abziyar/ui@workspace:*
- .invite
- compilerOptions
- BackButton
- .close
- ui/package.json
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- expo-crypto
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
- useSession
- expo-image
- protocol.ts
- metro.config.js
- sync/src/client.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- expo-linking@~58.0.17
- Run locally
- alert-history.tsx
- react-native
- expo-secure-store
- expo-symbols@~58.0.5
- _layout.tsx
- NotificationsController
- .report
- sync-status.tsx
- react-native-web.d.ts
- expo-system-ui@~58.0.7
- OxygenAlertsController
- phosphor-react-native@3.0.6
- react@19.3.0
- ref_react
- pond-charts.tsx
- ReviewController
- typed.test.ts
- SectionHeader
- react-native-screens@~4.30.1
- react-native-web@~0.21.4
- FeedSheetController
- use-workspace-navigation.ts
- PondSummaryController
- day-close.ts
- fontFamily.ts
- ThresholdsController
- OwnerDaySummary
- @expo-google-fonts/vazirmatn@^0.4.1
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- react-native-gesture-handler@~3.3.0
- env.d.ts
- pnpm-workspace.yaml
- react-native-svg@15.16.0
- read-excel-file
- phosphor-react-native
- react-native-safe-area-context
- expo-glass-effect@~58.0.5
- expo-web-browser@~58.0.8
- react-native-reanimated@4.7.1

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 306 edges
2. `faDigits()` - 268 edges
3. `useAz()` - 248 edges
4. `Button()` - 181 edges
5. `AccessClaims` - 139 edges
6. `ListRow()` - 138 edges
7. `ListGroup()` - 137 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `useSession()` - 108 edges

## Surprising Connections (you probably didn't know these)
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (176 total, 54 thin omitted)

### Community 0 - "Db"
Cohesion: 0.06
Nodes (73): AuthedRequest, AuthGuard, DB, POOL, Account, customer, decision, Farm (+65 more)

### Community 1 - "Auth"
Cohesion: 0.16
Nodes (3): ConsultantController, mask(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (43): AppModule, DevSmsSender, loadConfig(), app, config, ClientErrorNotice, http(), invite() (+35 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (66): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+58 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.07
Nodes (58): addMonths(), answerBy(), Bar(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act() (+50 more)

### Community 5 - "morning/profile.tsx"
Cohesion: 0.06
Nodes (61): Admin(), More, MORE, Tab, tabs, AdvisorRow(), AccuracyPage(), follow() (+53 more)

### Community 6 - "farm.tsx"
Cohesion: 0.08
Nodes (63): Consultant(), Tab, tabs, clock, daysLeft(), dm, dmClock(), Earnings (+55 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.18
Nodes (15): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+7 more)

### Community 8 - "AlertHistory"
Cohesion: 0.36
Nodes (8): AlertHistory(), again(), figures(), hours(), limit(), name(), title(), one()

### Community 10 - "schema.ts"
Cohesion: 0.04
Nodes (73): Model, correction, FIELDS, Kind, kinds, report, reasonFor(), SyncTable (+65 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.13
Nodes (27): confirm(), save(), save(), isoToJalali(), commitName(), MobileChange(), request(), verify() (+19 more)

### Community 12 - "ref_react_native"
Cohesion: 0.12
Nodes (33): ColorName, colors, radius, shadows, size, space, type, usage (+25 more)

### Community 13 - "notes.tsx"
Cohesion: 0.08
Nodes (36): useUploads(), choose(), fromAny(), pick(), WaybillInput(), choose(), farmClock(), measuredAt() (+28 more)

### Community 14 - "history-parse.ts"
Cohesion: 0.10
Nodes (37): setField(), active(), blank(), build(), Built, Cell, Column, DateRead (+29 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "meal-round.tsx"
Cohesion: 0.08
Nodes (46): cancel(), choose(), InventoryData, Meal, prefix(), reasons, Row, Send (+38 more)

### Community 19 - "AuthService"
Cohesion: 0.05
Nodes (28): AuthController, MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthService, fail() (+20 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "testing.ts"
Cohesion: 0.14
Nodes (11): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), rotateSyncEpochs(), createTestDatabase() (+3 more)

### Community 23 - "subscription.controller.ts"
Cohesion: 0.10
Nodes (24): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+16 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.13
Nodes (16): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+8 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.10
Nodes (25): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+17 more)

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
Nodes (101): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+93 more)

### Community 34 - "SqliteStore"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 35 - "Button"
Cohesion: 0.17
Nodes (28): Pick(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+20 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (27): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+19 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "owner-staff.tsx"
Cohesion: 0.25
Nodes (16): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+8 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (28): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+20 more)

### Community 41 - "workspace.tsx"
Cohesion: 0.04
Nodes (21): openAlerts(), Destination, Feedback, Form, Pond, reasonLabel, Row, useOnboarding() (+13 more)

### Community 42 - "sync/src/index.ts"
Cohesion: 0.08
Nodes (12): AuthModule, ZodBody, CLIENT_ERRORS_PER_MINUTE, ClientErrorBody, clientErrorFingerprint(), ClientErrorsController, tehranDay(), ClientErrorNotifier (+4 more)

### Community 43 - "session.tsx"
Cohesion: 0.10
Nodes (24): Ctx, Session, SessionProvider(), State, Tokens, noteResponse(), api(), API_URL (+16 more)

### Community 44 - "AccessClaims"
Cohesion: 0.18
Nodes (4): Auth, AdminController, median(), monthKey()

### Community 45 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, @abziyar/tokens@workspace:*, expo-blur@~58.0.6, expo-constants@~58.0.16, expo-font@~58.0.12, expo-localization@~58.0.5, expo-router@~58.0.31, expo-splash-screen@~58.0.14 (+12 more)

### Community 46 - "DailyRecords"
Cohesion: 0.11
Nodes (20): correctable(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load(), reported(), reportOf() (+12 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "domain/src/index.ts"
Cohesion: 0.16
Nodes (16): schema, FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), SheetDay (+8 more)

### Community 50 - "AccessClaims"
Cohesion: 0.26
Nodes (4): AccessClaims, ConsultantsController, consultantSql(), rank()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (51): ActionTileItem, ButtonKind, ButtonProps, ButtonSize, Disclosure(), GlassButtonProps, cleanNumberInput(), DECIMAL (+43 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.18
Nodes (28): CycleChart(), Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet() (+20 more)

### Community 56 - "expo-sqlite"
Cohesion: 0.38
Nodes (4): expo-sqlite@~58.0.17, readSqliteDraft(), readLegacy(), expo-sqlite

### Community 57 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): expo-device@~58.0.5, expo-haptics@~58.0.8, expo-image-picker@~58.0.10, expo-status-bar@~58.0.5, react-dom@19.3.0, react-native-safe-area-context@~5.11.1, devDependencies, @types/react@~19.3.0 (+13 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (50): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+42 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.13
Nodes (16): Authed, FakeServer, op(), uuid(), Transport, Change, MAX_OPS_PER_PUSH, PullResponse (+8 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.13
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "owner-home.tsx"
Cohesion: 0.12
Nodes (23): AdvisorEntry(), Consultants, fromRow(), targetFromReport(), useReports(), useOwnerDay(), OwnerCriticalProtocol(), clock() (+15 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.14
Nodes (10): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+2 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.10
Nodes (33): addRecheck(), latestNotice(), openNotice(), updateNotice(), signalFeedback(), nextPond(), operation(), one() (+25 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.14
Nodes (5): OpOutcome, SyncService, OpResult, PushRequest, SyncOp

### Community 72 - "theme-choice.tsx"
Cohesion: 0.13
Nodes (18): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+10 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.08
Nodes (59): Local, nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow() (+51 more)

### Community 75 - "MealRound"
Cohesion: 0.21
Nodes (19): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+11 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.16
Nodes (19): save(), save(), save(), checked(), createOp(), deleteOp(), InvalidRecord, newId() (+11 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 85 - "notifications.tsx"
Cohesion: 0.16
Nodes (19): clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups, Inbox (+11 more)

### Community 86 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "BackButton"
Cohesion: 0.08
Nodes (51): top(), header(), askNotifications(), Dots(), Illustration(), Intro(), keyOf, Notify() (+43 more)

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

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.08
Nodes (46): ConsultantData, FileKind, money(), net(), percent(), TOPICS, wdm, year (+38 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.08
Nodes (43): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+35 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.14
Nodes (31): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+23 more)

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

### Community 111 - "useAz"
Cohesion: 0.11
Nodes (18): Authed, FarmNote, Wheel(), ActionTile(), MenuRow(), MenuPopup(), MenuRow(), useMenuAnchor() (+10 more)

### Community 112 - "PondEntry"
Cohesion: 0.14
Nodes (25): importDraft(), object(), reasons, text(), emptyForm(), Field, inspect(), reading() (+17 more)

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

### Community 120 - "useSession"
Cohesion: 0.11
Nodes (31): useSession(), useWarmRead(), useLoans(), asDate(), clock(), coverage(), Entry, grouped() (+23 more)

### Community 122 - "protocol.ts"
Cohesion: 0.11
Nodes (16): createData, entity, updateData, CLOCK_GRACE_MS, createOp, deleteOp, opBase, PROTOCOLS (+8 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "sync/src/client.ts"
Cohesion: 0.19
Nodes (11): Refused, Entry, LocalRecord, OutboxStatus, SyncReport, Entity, PROTOCOL_VERSION, syncOp (+3 more)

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

### Community 133 - "alert-history.tsx"
Cohesion: 0.10
Nodes (20): PageSkeleton(), Alert, Filter, whole(), ClosedDay(), DayCloseScreen(), names(), amount() (+12 more)

### Community 134 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 138 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 141 - "sync-status.tsx"
Cohesion: 0.11
Nodes (21): receiptLabel(), entityName, PhoneCard(), QueueItem, queueItems(), clock(), name(), span() (+13 more)

### Community 148 - "ref_react"
Cohesion: 0.10
Nodes (22): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), AnimatedSwitchTrack, SwitchProps (+14 more)

### Community 149 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (12): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), Day, FeedChart() (+4 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 152 - "SectionHeader"
Cohesion: 0.25
Nodes (10): Day, dm(), FeedSheetPanel(), open(), FIELDS, Input, Key, n() (+2 more)

### Community 157 - "use-workspace-navigation.ts"
Cohesion: 0.33
Nodes (6): equal(), initialView, Marker, useWorkspaceNavigation(), View, WorkspaceNavigation

### Community 159 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 160 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 162 - "OwnerDaySummary"
Cohesion: 0.40
Nodes (4): and(), OwnerDaySummary(), label(), shortTask()

### Community 164 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 165 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 171 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 172 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1183 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **54 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `consultants.tsx` to `owner.tsx`, `morning/profile.tsx`, `farm.tsx`, `alert-history.tsx`, `AlertHistory`, `subscription.tsx`, `ref_react_native`, `notes.tsx`, `history-parse.ts`, `sync-status.tsx`, `meal-round.tsx`, `pond-charts.tsx`, `SectionHeader`, `Sheet`, `OwnerDaySummary`, `Button`, `thresholds.tsx`, `owner-staff.tsx`, `owner-pond.tsx`, `workspace.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `notifications.tsx`, `BackButton`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `useAz`, `useSession`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.05622710622710623 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `Auth` to `Db`, `restore-drill.e2e.test.ts`, `schema.ts`, `NotificationsController`, `.report`, `OxygenAlertsController`, `.correct`, `history.controller.ts`, `ReviewController`, `subscription.controller.ts`, `.set`, `.set`, `AccessClaims`, `AccessClaims`, `FeedLoansController`, `advisor.controller.ts`, `.upload`, `Tx`, `.record`, `.invite`, `.close`, `.summary`, `CycleReportsController`, `MeController`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04684684684684685 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `morning/profile.tsx`, `alert-history.tsx`, `farm.tsx`, `_layout.tsx`, `subscription.tsx`, `ref_react_native`, `notes.tsx`, `meal-round.tsx`, `ref_react`, `pond-charts.tsx`, `Sheet.tsx`, `screens/verify.tsx`, `Sheet`, `OwnerDaySummary`, `Button`, `thresholds.tsx`, `owner-staff.tsx`, `workspace.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `theme-choice.tsx`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `notifications.tsx`, `BackButton`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `useSession`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07207207207207207 - nodes in this community are weakly interconnected._