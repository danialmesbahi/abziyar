# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 430 files · ~564,907 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3655 nodes · 12553 edges · 158 communities (111 shown, 47 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d3804d3f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- workspace.tsx
- Card
- .report
- observation.tsx
- Sheet
- schema.ts
- alert-history.tsx
- ref_react_native
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- Auth
- owner-review.tsx
- AuthService
- faDigits
- history.controller.ts
- faDigits
- useAz
- ref_react_native
- .add
- session.tsx
- pond-directory.tsx
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- protocol.ts
- SqliteStore
- feed-loans.tsx
- thresholds.tsx
- testing.ts
- PondBiometry
- expo
- owner-pond.tsx
- history-parse.ts
- signup.tsx
- fontFamily.ts
- daily-records.tsx
- queueItems
- inventory.tsx
- check
- playwright
- notes.tsx
- Offline sync
- sync-provider.tsx
- subscription.controller.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- KavenegarSmsSender
- dependencies
- react-native-svg
- entities.ts
- load-fonts.web.ts
- client.test.ts
- typed.test.ts
- MealRound
- error-report.ts
- tokens/src/index.ts
- pond-charts.tsx
- MorningWorkspace
- tokens/package.json
- react-native-safe-area-context@~5.11.1
- SyncService
- syncFarm
- theme-choice.tsx
- mobile/package.json
- InlineWarning
- critical-delivery.ts
- view.test.ts
- Props
- FeedLoansController
- .record
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- phosphor-react-native
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- react-native-safe-area-context
- .invite
- compilerOptions
- expo-blur@~58.0.6
- .close
- expo-file-system
- domain/package.json
- peerDependencies
- expo-font@~58.0.12
- MemoryStore
- ref_node_assert
- pond-entry.tsx
- expo-haptics
- .summary
- advisor-fixture.cjs
- devDependencies
- advisor.controller.ts
- tasks
- rollback.test.ts
- CycleReportsController
- compilerOptions
- expo-secure-store
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- write
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- expo-symbols@~58.0.5
- @expo/ui@~58.0.28
- expo-web-browser@~58.0.8
- metro.config.js
- react@19.3.0
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- react-native-reanimated@4.7.1
- Run locally
- expo-notifications
- react-native-screens@~4.30.1
- @abziyar/sync@workspace:*
- @abziyar/tokens@workspace:*
- react-native
- @abziyar/ui@workspace:*
- owner-staff.tsx
- expo-crypto
- react-native-web.d.ts
- expo-image-picker
- phosphor-react-native@3.0.6
- deviceLabel
- react-native-svg@15.16.0
- RouteTransition
- SwitchProps
- @expo-google-fonts/vazirmatn@^0.4.1
- FeedSheetController
- model.ts
- @tanstack/react-query
- env.d.ts
- pnpm-workspace.yaml
- expo-splash-screen

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 310 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 250 edges
4. `Button()` - 186 edges
5. `ListGroup()` - 146 edges
6. `ListRow()` - 145 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
10. `MorningWorkspace()` - 115 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `useSync()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/sync-provider.tsx
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (158 total, 47 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (87): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+79 more)

### Community 1 - "AccessClaims"
Cohesion: 0.03
Nodes (16): Auth, AccessClaims, planTargets(), ConsultantController, mask(), ConsultantsController, consultantSql(), MeController (+8 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (54): AppModule, DevSmsSender, loadConfig(), schema, app, config, ClientErrorNotice, http() (+46 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (70): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+62 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (50): addMonths(), answerBy(), clock, Consultant, ConsultantsPage(), act(), cancel(), end() (+42 more)

### Community 5 - "workspace.tsx"
Cohesion: 0.05
Nodes (86): Admin(), More, MORE, Tab, tabs, AdvisorEntry(), farmRoleNames(), names (+78 more)

### Community 6 - "Card"
Cohesion: 0.06
Nodes (80): Consultant(), Tab, tabs, clock, daysLeft(), dm, dmClock(), Earnings (+72 more)

### Community 7 - ".report"
Cohesion: 0.25
Nodes (3): clientErrorFingerprint(), ClientErrorsController, tehranDay()

### Community 9 - "Sheet"
Cohesion: 0.05
Nodes (113): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+105 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (67): Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq(), pgConstraint() (+59 more)

### Community 11 - "alert-history.tsx"
Cohesion: 0.36
Nodes (8): AlertHistory(), again(), figures(), hours(), limit(), name(), title(), one()

### Community 12 - "ref_react_native"
Cohesion: 0.06
Nodes (93): Props, ColorName, colors, duration, easing, radius, shadows, size (+85 more)

### Community 13 - "AzText"
Cohesion: 0.08
Nodes (56): head(), head(), top(), header(), Tag(), and(), ClosedDay(), DayCloseScreen() (+48 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.10
Nodes (25): applyAnswers(), clean(), CyclesView(), count(), dm(), errorMessage(), fa(), FixView() (+17 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "Auth"
Cohesion: 0.11
Nodes (16): Account, AdminController, customer, decision, Farm, fmt, look, median() (+8 more)

### Community 18 - "owner-review.tsx"
Cohesion: 0.27
Nodes (12): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+4 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "faDigits"
Cohesion: 0.12
Nodes (25): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+17 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "faDigits"
Cohesion: 0.08
Nodes (51): left(), daysSince(), follow(), whole(), ConsultantCard(), money(), Rows(), names() (+43 more)

### Community 23 - "useAz"
Cohesion: 0.11
Nodes (18): InviteForm(), ReviewFrame(), FRAME, INSETS, MotionModal(), Frame(), SheetProps, hasSheetBarButton (+10 more)

### Community 24 - "ref_react_native"
Cohesion: 0.12
Nodes (11): TurboModuleRegistry, Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode() (+3 more)

### Community 26 - "session.tsx"
Cohesion: 0.07
Nodes (37): Verify(), Ctx, Session, SessionProvider(), State, Tokens, Aurora(), Blob (+29 more)

### Community 27 - "pond-directory.tsx"
Cohesion: 0.11
Nodes (22): Local, Props, nextRecheck(), harvestStale(), Queued, rejectionText(), StaleBanner(), useOpResult() (+14 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.12
Nodes (35): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+27 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (24): Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.12
Nodes (27): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+19 more)

### Community 33 - "protocol.ts"
Cohesion: 0.09
Nodes (24): Entry, LocalRecord, OutboxStatus, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS (+16 more)

### Community 35 - "feed-loans.tsx"
Cohesion: 0.09
Nodes (44): sign(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+36 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (29): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+21 more)

### Community 37 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 38 - "PondBiometry"
Cohesion: 0.19
Nodes (15): PondBiometry(), load(), save(), save(), save(), pondMeals(), sendExtras(), sendMeals() (+7 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (25): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+17 more)

### Community 41 - "history-parse.ts"
Cohesion: 0.07
Nodes (55): Counts, Cycle, span(), DupPicker(), mb(), Page, pickFile(), SelectCell() (+47 more)

### Community 42 - "signup.tsx"
Cohesion: 0.11
Nodes (25): ConsultantData, FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft (+17 more)

### Community 43 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 44 - "daily-records.tsx"
Cohesion: 0.10
Nodes (23): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+15 more)

### Community 45 - "queueItems"
Cohesion: 0.33
Nodes (6): queueItems(), clock(), name(), span(), reasonOf(), refused()

### Community 46 - "inventory.tsx"
Cohesion: 0.14
Nodes (24): asDate(), clock(), coverage(), Entry, grouped(), Inventory(), low(), submit() (+16 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.08
Nodes (24): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+16 more)

### Community 49 - "notes.tsx"
Cohesion: 0.09
Nodes (33): useUploads(), choose(), fromAny(), pick(), WaybillInput(), choose(), farmClock(), measuredAt() (+25 more)

### Community 50 - "Offline sync"
Cohesion: 0.22
Nodes (8): useSync(), Change numbers, Epoch: server restored from backup, Not done yet, Offline sync, Protocol versions, Pull: `GET /sync/pull`, Records

### Community 51 - "sync-provider.tsx"
Cohesion: 0.12
Nodes (13): expo-sqlite@~58.0.17, localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, localStore(), Sync (+5 more)

### Community 52 - "subscription.controller.ts"
Cohesion: 0.09
Nodes (24): ABZIYAR_ACCOUNT, BillPond, computeBills(), Cycle, iso(), key(), monthOf(), parts (+16 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.18
Nodes (29): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+21 more)

### Community 57 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, expo-glass-effect@~58.0.5, expo-image@~58.0.18, expo-linking@~58.0.17, expo-router@~58.0.31, expo-system-ui@~58.0.7, react-native@0.88.1, react-native-gesture-handler@~3.3.0 (+10 more)

### Community 58 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "client.test.ts"
Cohesion: 0.17
Nodes (9): apiTransport(), Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse (+1 more)

### Community 62 - "typed.test.ts"
Cohesion: 0.08
Nodes (24): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, here (+16 more)

### Community 63 - "MealRound"
Cohesion: 0.15
Nodes (24): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+16 more)

### Community 64 - "error-report.ts"
Cohesion: 0.07
Nodes (25): BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS, RejectionTracker, Report (+17 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "pond-charts.tsx"
Cohesion: 0.25
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.07
Nodes (36): Props, styles, openAlerts(), Feedback, signalFeedback(), nextPond(), receiptLabel(), PhoneCard() (+28 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncService"
Cohesion: 0.08
Nodes (10): SyncController, OpOutcome, SyncService, Tx, OpResult, parseOpData(), protocolSupported(), PushRequest (+2 more)

### Community 72 - "theme-choice.tsx"
Cohesion: 0.06
Nodes (29): RootLayout(), Routes(), webLayout(), WebRoute(), Ctx, Mini(), OPTIONS, Pal (+21 more)

### Community 73 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): @abziyar/domain@workspace:*, expo-constants@~58.0.16, expo-localization@~58.0.5, expo-status-bar@~58.0.5, react-dom@19.3.0, read-excel-file@^9.3.24, devDependencies, @types/react@~19.3.0 (+13 more)

### Community 74 - "InlineWarning"
Cohesion: 0.15
Nodes (33): Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond(), group() (+25 more)

### Community 75 - "critical-delivery.ts"
Cohesion: 0.52
Nodes (6): addRecheck(), CriticalNotice, latestNotice(), openNotice(), RECHECK_MINUTES, updateNotice()

### Community 76 - "view.test.ts"
Cohesion: 0.27
Nodes (7): Morning rounds, Push: `POST /sync/push`, applied(), create(), del(), opId(), update()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 81 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 82 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.15
Nodes (12): assert, { chromium, webkit }, fs, main(), { once }, path, run(), assert (+4 more)

### Community 85 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (15): feedRate(), div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), num() (+7 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 87 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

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

### Community 98 - "pond-entry.tsx"
Cohesion: 0.09
Nodes (21): Form, inspect(), reading(), Row, clockLabel(), FieldRow(), PondEntry(), commitRow() (+13 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (55): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+47 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "write"
Cohesion: 0.14
Nodes (24): cancel(), sendWaybills(), queuedAfter(), sendNotePhotos(), database(), keys(), open(), read() (+16 more)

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

### Community 133 - "expo-notifications"
Cohesion: 0.67
Nodes (3): expo-notifications@~58.1.11, usePermission(), expo-notifications

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "owner-staff.tsx"
Cohesion: 0.38
Nodes (12): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+4 more)

### Community 146 - "deviceLabel"
Cohesion: 0.40
Nodes (5): expo-device@~58.0.5, deviceLabel(), verify(), webDeviceLabel(), expo-device

### Community 158 - "model.ts"
Cohesion: 0.07
Nodes (36): InventoryData, Meal, reasons, Row, Send, applyNoticeReceipt(), pendingNotices(), needsReceipt() (+28 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1152 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **47 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `restore-drill.e2e.test.ts`, `.summary`, `SyncService`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `FeedLoansController`, `.record`, `Auth`, `subscription.controller.ts`, `history.controller.ts`, `.invite`, `.close`, `.set`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03631100082712986 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `ref_react_native` to `owner.tsx`, `consultants.tsx`, `workspace.tsx`, `Card`, `observation.tsx`, `Sheet`, `owner-staff.tsx`, `AzText`, `history-import.tsx`, `faDigits`, `faDigits`, `useAz`, `session.tsx`, `pond-directory.tsx`, `corrections.tsx`, `model.ts`, `feed-loans.tsx`, `thresholds.tsx`, `PondBiometry`, `history-parse.ts`, `signup.tsx`, `daily-records.tsx`, `inventory.tsx`, `notes.tsx`, `cycle-reports.tsx`, `MealRound`, `pond-charts.tsx`, `MorningWorkspace`, `theme-choice.tsx`, `InlineWarning`, `pond-entry.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.03351643977390335 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `workspace.tsx`, `Card`, `observation.tsx`, `Sheet`, `alert-history.tsx`, `owner-staff.tsx`, `AzText`, `history-import.tsx`, `ref_react_native`, `owner-review.tsx`, `faDigits`, `session.tsx`, `pond-directory.tsx`, `corrections.tsx`, `model.ts`, `feed-loans.tsx`, `thresholds.tsx`, `PondBiometry`, `owner-pond.tsx`, `history-parse.ts`, `signup.tsx`, `daily-records.tsx`, `queueItems`, `inventory.tsx`, `notes.tsx`, `cycle-reports.tsx`, `MealRound`, `pond-charts.tsx`, `MorningWorkspace`, `InlineWarning`, `pond-entry.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.034321653189577715 - nodes in this community are weakly interconnected._