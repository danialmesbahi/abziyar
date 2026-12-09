# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 429 files · ~564,572 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3697 nodes · 12308 edges · 143 communities (110 shown, 33 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 125 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7a4a323f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListGroup
- Card
- .report
- workspace.tsx
- Sheet
- schema.ts
- DeskTable
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- OwnerHome
- AuthService
- faDigits
- history.controller.ts
- subscription.tsx
- ref_react
- ref_react_native
- .add
- screens/verify.tsx
- theme-choice.tsx
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- protocol.ts
- SqliteStore
- AzText
- thresholds.tsx
- testing.ts
- record.ts
- expo
- owner-pond.tsx
- scripts
- SyncOp
- fontFamily.ts
- MotionModal
- sync-provider.tsx
- syncFarm
- check
- playwright
- notes.tsx
- inventory.tsx
- expo-sqlite
- @expo-google-fonts/vazirmatn
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- @expo/ui
- expo-file-system
- react-native-svg
- entities.ts
- load-fonts.web.ts
- rollback.test.ts
- typed.test.ts
- MealRound
- error-report.ts
- tokens/src/index.ts
- expo-font@~58.0.12
- MorningWorkspace
- tokens/package.json
- react-native-safe-area-context@~5.11.1
- SyncOp
- expo-image
- _layout.tsx
- mobile/package.json
- formatNumber
- expo-web-browser@~58.0.8
- view.test.ts
- FeedLoansController
- .record
- NumberField.tsx
- Checkbox.tsx
- Props
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- NotesController
- .invite
- compilerOptions
- main.tsx
- .close
- domain/package.json
- peerDependencies
- MemoryStore
- ref_node_assert
- Props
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
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- Props
- AlertHistoryController
- error-report.ts
- metro.config.js
- view.test.ts
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- Run locally
- phosphor-react-native
- react-native
- DeskTable
- react-native-web.d.ts
- devDependencies
- expo-device
- DailyRecords
- @expo-google-fonts/vazirmatn@^0.4.1
- contrast.ts
- .set
- meal-round.tsx
- @tanstack/react-query
- env.d.ts
- pnpm-workspace.yaml
- expo-splash-screen

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 283 edges
2. `faDigits()` - 243 edges
3. `useAz()` - 236 edges
4. `Button()` - 165 edges
5. `AccessClaims` - 139 edges
6. `Auth` - 131 edges
7. `ListGroup()` - 124 edges
8. `ListRow()` - 124 edges
9. `withUser()` - 121 edges
10. `useSession()` - 108 edges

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

## Communities (143 total, 33 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (89): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+81 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (14): Auth, AccessClaims, ConsultantController, mask(), ConsultantsController, consultantSql(), rank(), MeController (+6 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (62): AppModule, DevSmsSender, loadConfig(), schema, app, config, POND_MONTH_PRICE, ClientErrorNotice (+54 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (73): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+65 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (56): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+48 more)

### Community 5 - "ListGroup"
Cohesion: 0.08
Nodes (58): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, useSession() (+50 more)

### Community 6 - "Card"
Cohesion: 0.05
Nodes (107): Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm, dmClock() (+99 more)

### Community 8 - "workspace.tsx"
Cohesion: 0.04
Nodes (45): AdvisorEntry(), Me, useReports(), Filter, labels, Local, names, RecordData (+37 more)

### Community 9 - "Sheet"
Cohesion: 0.05
Nodes (105): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+97 more)

### Community 10 - "schema.ts"
Cohesion: 0.04
Nodes (69): planTargets(), Model, correction, FIELDS, Kind, kinds, report, reasonFor() (+61 more)

### Community 11 - "DeskTable"
Cohesion: 0.11
Nodes (22): DeskTable(), Alert, AlertHistory(), again(), figures(), hours(), limit(), name() (+14 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (52): ColorName, colors, radius, shadows, size, space, type, usage (+44 more)

### Community 13 - "AzText"
Cohesion: 0.08
Nodes (48): and(), ClosedDay(), DayCloseScreen(), names(), OwnerDaySummary(), label(), shortTask(), askNotifications() (+40 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (81): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+73 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "admin.controller.ts"
Cohesion: 0.07
Nodes (29): Account, AdminController, customer, decision, Farm, fmt, look, median() (+21 more)

### Community 18 - "OwnerHome"
Cohesion: 0.11
Nodes (18): Consultants, fromRow(), ReportBanners(), targetFromReport(), useOwnerDay(), OwnerCriticalProtocol(), clock(), critical() (+10 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "faDigits"
Cohesion: 0.15
Nodes (20): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+12 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "subscription.tsx"
Cohesion: 0.25
Nodes (14): Bill, BillPond, days(), dm(), due(), money(), monthName(), MONTHS (+6 more)

### Community 23 - "ref_react"
Cohesion: 0.10
Nodes (22): RouteTransition(), Props, RouteTransition(), duration, easing, Disclosure(), AnimatedPressable, Lift() (+14 more)

### Community 24 - "ref_react_native"
Cohesion: 0.13
Nodes (16): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+8 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (26): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+18 more)

### Community 27 - "theme-choice.tsx"
Cohesion: 0.15
Nodes (15): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+7 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.14
Nodes (29): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+21 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.09
Nodes (32): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+24 more)

### Community 33 - "protocol.ts"
Cohesion: 0.10
Nodes (19): Entry, LocalRecord, SyncReport, createData, entity, updateData, CLOCK_GRACE_MS, createOp (+11 more)

### Community 34 - "SqliteStore"
Cohesion: 0.24
Nodes (3): SqliteStore, localStore(), SyncProvider()

### Community 35 - "AzText"
Cohesion: 0.09
Nodes (47): Pick(), head(), DeskMax(), MaxSheet(), nowLine(), addDays(), ArrivalForm(), between() (+39 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.17
Nodes (23): DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove(), text() (+15 more)

### Community 37 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 38 - "record.ts"
Cohesion: 0.13
Nodes (19): create(), checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), RFC-9562 (+11 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (26): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+18 more)

### Community 41 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, db:migrate, design:check, design:gate, dev:api, dev:mobile, lint, test (+1 more)

### Community 42 - "SyncOp"
Cohesion: 0.46
Nodes (3): OpOutcome, OpResult, SyncOp

### Community 43 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 44 - "MotionModal"
Cohesion: 0.15
Nodes (15): FRAME, INSETS, EdgeFade(), hex(), homeIndicatorBand(), mix(), statusBand(), useFooterBottom() (+7 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (7): localDb(), MIGRATIONS, Ctx, FarmSyncStatus, Sync, SyncProblem, apiTransport()

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.13
Nodes (15): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+7 more)

### Community 49 - "notes.tsx"
Cohesion: 0.06
Nodes (61): cancel(), choose(), useUploads(), choose(), fromAny(), pick(), sendWaybills(), WaybillInput() (+53 more)

### Community 50 - "inventory.tsx"
Cohesion: 0.12
Nodes (28): lift(), useLoans(), asDate(), clock(), coverage(), Entry, grouped(), Inventory() (+20 more)

### Community 51 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

### Community 52 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.12
Nodes (40): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+32 more)

### Community 56 - "@expo/ui"
Cohesion: 0.67
Nodes (3): @expo/ui@~58.0.28, @expo/ui, @expo/ui@*

### Community 57 - "expo-file-system"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

### Community 58 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.16
Nodes (14): Authed, FakeServer, op(), uuid(), Transport, Change, PullResponse, create() (+6 more)

### Community 62 - "typed.test.ts"
Cohesion: 0.09
Nodes (21): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, here (+13 more)

### Community 63 - "MealRound"
Cohesion: 0.14
Nodes (22): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+14 more)

### Community 64 - "error-report.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.07
Nodes (54): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), signalFeedback() (+46 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncOp"
Cohesion: 0.08
Nodes (7): SyncController, SyncService, Tx, protocolSupported(), PushRequest, PushResponse, RejectReason

### Community 72 - "_layout.tsx"
Cohesion: 0.22
Nodes (7): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), useAzFonts()

### Community 73 - "mobile/package.json"
Cohesion: 0.05
Nodes (61): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-glass-effect@~58.0.5, expo-haptics@~58.0.8 (+53 more)

### Community 74 - "formatNumber"
Cohesion: 0.08
Nodes (66): Local, PondBiometry(), save(), nextRecheck(), Access, cell(), DateField(), dateLabel() (+58 more)

### Community 76 - "view.test.ts"
Cohesion: 0.26
Nodes (8): Refused, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord, ViewRecord, viewRecords()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "NumberField.tsx"
Cohesion: 0.24
Nodes (11): useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus(), NumberFieldProps (+3 more)

### Community 81 - "Checkbox.tsx"
Cohesion: 0.50
Nodes (3): Checkbox(), CheckboxProps, usePop()

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), { once }, path, run()

### Community 85 - "feed-sheet.ts"
Cohesion: 0.16
Nodes (17): FeedSheet, div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg() (+9 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.12
Nodes (16): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font, expo-glass-effect (+8 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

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

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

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

### Community 122 - "error-report.ts"
Cohesion: 0.13
Nodes (15): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+7 more)

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "view.test.ts"
Cohesion: 0.27
Nodes (7): Morning rounds, Push: `POST /sync/push`, applied(), create(), del(), opId(), update()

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

### Community 137 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "DeskTable"
Cohesion: 0.09
Nodes (38): Ctx, Session, SessionProvider(), State, Tokens, PageSkeleton(), amount(), dated() (+30 more)

### Community 144 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @types/react@~19.3.0, typescript@~6.0.3, @types/react, typescript

### Community 149 - "DailyRecords"
Cohesion: 0.12
Nodes (14): correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load(), reported() (+6 more)

### Community 154 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 158 - "meal-round.tsx"
Cohesion: 0.06
Nodes (52): InventoryData, Meal, reasons, Row, Send, applyNoticeReceipt(), pendingNotices(), needsReceipt() (+44 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1169 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `restore-drill.e2e.test.ts`, `.summary`, `SyncOp`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `.set`, `FeedLoansController`, `.record`, `admin.controller.ts`, `history.controller.ts`, `.invite`, `.close`, `.set`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `faDigits()` (e.g. with `DayCloseScreen()` and `OwnerHome()`) actually correct?**
  _`faDigits()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03787018101946527 - nodes in this community are weakly interconnected._
- **Why does `Db` connect `app.module.ts` to `AccessClaims`, `.summary`, `SyncOp`, `advisor.controller.ts`, `CycleReportsController`, `schema.ts`, `.set`, `FeedLoansController`, `.record`, `admin.controller.ts`, `history.controller.ts`, `NotesController`, `AlertHistoryController`, `.close`, `.set`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.03788379782711384 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `consultants.tsx`, `ListGroup`, `Card`, `Sheet`, `DeskTable`, `DeskTable`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `OwnerHome`, `faDigits`, `subscription.tsx`, `ref_react`, `theme-choice.tsx`, `corrections.tsx`, `meal-round.tsx`, `AzText`, `MotionModal`, `notes.tsx`, `inventory.tsx`, `cycle-reports.tsx`, `MealRound`, `MorningWorkspace`, `formatNumber`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._