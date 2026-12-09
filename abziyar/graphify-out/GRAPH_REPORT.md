# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 431 files · ~565,216 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3661 nodes · 12590 edges · 136 communities (105 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `39838e86`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- withUser
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- owner-home.tsx
- Card
- mobile.ts
- support.tsx
- Sheet
- schema.ts
- faDigits
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- AccessClaims
- sync.e2e.test.ts
- AuthService
- syncFarm
- history.controller.ts
- day-close.ts
- expo-glass-effect
- ref_react_native
- .add
- screens/verify.tsx
- Props
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- @expo-google-fonts/vazirmatn
- SqliteStore
- inventory.tsx
- thresholds.tsx
- react-native-svg
- expo-font@~58.0.12
- expo
- owner-pond.tsx
- @expo-google-fonts/vazirmatn@^0.4.1
- Signup
- TextField.tsx
- expo-image-picker
- expo-secure-store
- expo-web-browser@~58.0.8
- check
- playwright
- Props
- record.ts
- sync-provider.tsx
- admin.controller.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- KavenegarSmsSender
- mobile/package.json
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- MealRound
- error-queue.test.ts
- tokens/src/index.ts
- react@19.3.0
- MorningWorkspace
- tokens/package.json
- advisor.ts
- SyncService
- theme-choice.tsx
- _layout.tsx
- formatNumber
- session.tsx
- view.test.ts
- FeedLoansController
- .record
- main.tsx
- phosphor-react-native
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- react-native-safe-area-context
- .invite
- compilerOptions
- TabBar.tsx
- .close
- domain/package.json
- peerDependencies
- MemoryStore
- ref_node_assert
- Props
- .summary
- advisor-fixture.cjs
- devDependencies
- .farm
- tasks
- CycleReportsController
- compilerOptions
- corrections.controller.ts
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- workspace.tsx
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- metro.config.js
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- Run locally
- OxygenAlertsController
- react-native
- .push
- Button
- error-report.ts
- react-native-web.d.ts
- typed.test.ts
- ref_react_native
- AlertHistoryController
- .set
- Checkbox.tsx
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 310 edges
2. `faDigits()` - 279 edges
3. `useAz()` - 248 edges
4. `Button()` - 186 edges
5. `ListGroup()` - 146 edges
6. `ListRow()` - 145 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 121 edges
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

## Communities (136 total, 31 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (89): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, TokenPair (+81 more)

### Community 1 - "withUser"
Cohesion: 0.12
Nodes (6): planTargets(), ConsultantsController, consultantSql(), rank(), MeController, withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (51): DevSmsSender, loadConfig(), schema, ClientErrorNotice, http(), invite(), lastCode(), normal() (+43 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (72): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+64 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.05
Nodes (72): addMonths(), answerBy(), clock, Consultant, Consultants, ConsultantsPage(), act(), cancel() (+64 more)

### Community 5 - "owner-home.tsx"
Cohesion: 0.05
Nodes (87): AdvisorEntry(), farmRoleNames(), names, Me, useSession(), SignOutAction(), SignOutButton(), ThemeCard() (+79 more)

### Community 6 - "Card"
Cohesion: 0.05
Nodes (98): Overview, Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm (+90 more)

### Community 7 - "mobile.ts"
Cohesion: 0.36
Nodes (7): formatIranMobile(), toAsciiDigits(), toPersianDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText(), redactLine()

### Community 8 - "support.tsx"
Cohesion: 0.08
Nodes (44): ago(), Billing, BillRow, clock, ConsultantRow, Consultants, Customer, daysAgo() (+36 more)

### Community 9 - "Sheet"
Cohesion: 0.07
Nodes (65): Admin(), More, MORE, Tab, tabs, AdvisersPage(), Detail(), DOC (+57 more)

### Community 10 - "schema.ts"
Cohesion: 0.04
Nodes (78): AppModule, app, config, Model, reasonFor(), SyncTable, http(), push() (+70 more)

### Community 11 - "faDigits"
Cohesion: 0.08
Nodes (41): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+33 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.10
Nodes (34): radius, ActionTileItem, ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps, ShellPage() (+26 more)

### Community 13 - "AzText"
Cohesion: 0.08
Nodes (52): Authed, FarmNote, DropCard(), Section(), ConsultantCard(), Tag(), Tile(), NotePhoto() (+44 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (81): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+73 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (39): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+31 more)

### Community 17 - "AccessClaims"
Cohesion: 0.06
Nodes (8): Auth, AccessClaims, AdminController, ConsultantController, mask(), NotesController, NotificationsController, ReviewController

### Community 18 - "sync.e2e.test.ts"
Cohesion: 0.10
Nodes (6): B, http(), L, pull(), push(), signIn()

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 23 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 24 - "ref_react_native"
Cohesion: 0.13
Nodes (17): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+9 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.10
Nodes (25): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+17 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.07
Nodes (55): clockAt(), correctable(), CorrectionForm(), save(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+47 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, CycleFacts, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 34 - "SqliteStore"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 35 - "inventory.tsx"
Cohesion: 0.06
Nodes (72): sign(), useUploads(), choose(), addDays(), ArrivalForm(), between(), cache, clock() (+64 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (30): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+22 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (28): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+20 more)

### Community 42 - "Signup"
Cohesion: 0.29
Nodes (9): digits(), docState(), ibanOf(), ibanShow(), PhotoPicker(), Signup(), docRow(), next() (+1 more)

### Community 43 - "TextField.tsx"
Cohesion: 0.12
Nodes (22): ColorName, size, cleanNumberInput(), DECIMAL, THOUSANDS, useFullCap(), FieldBox(), FieldFrame() (+14 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 50 - "record.ts"
Cohesion: 0.17
Nodes (15): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+7 more)

### Community 51 - "sync-provider.tsx"
Cohesion: 0.13
Nodes (12): localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, Sync, SyncProblem, OutboxStatus (+4 more)

### Community 52 - "admin.controller.ts"
Cohesion: 0.10
Nodes (15): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+7 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.12
Nodes (39): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+31 more)

### Community 57 - "mobile/package.json"
Cohesion: 0.04
Nodes (72): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-device@~58.0.5, expo-file-system@~58.0.16 (+64 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.14
Nodes (25): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+17 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (37): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+29 more)

### Community 61 - "client.test.ts"
Cohesion: 0.11
Nodes (22): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+14 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.12
Nodes (12): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+4 more)

### Community 63 - "MealRound"
Cohesion: 0.17
Nodes (20): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+12 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.08
Nodes (47): useWarmRead(), addRecheck(), latestNotice(), openNotice(), updateNotice(), signalFeedback(), inspect(), nextPond() (+39 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "advisor.ts"
Cohesion: 0.13
Nodes (21): ADVISOR, avg(), clamp(), daysBetween(), feedRate(), ForecastPoint, Horizon, horizonDays() (+13 more)

### Community 70 - "SyncService"
Cohesion: 0.21
Nodes (6): OpOutcome, SyncService, Tx, OpResult, RejectReason, SyncOp

### Community 71 - "theme-choice.tsx"
Cohesion: 0.15
Nodes (15): Logo(), Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+7 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute(), RouteTransition() (+1 more)

### Community 74 - "formatNumber"
Cohesion: 0.08
Nodes (57): ConsultNote(), save(), nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal() (+49 more)

### Community 75 - "session.tsx"
Cohesion: 0.08
Nodes (34): Ctx, Session, SessionProvider(), State, Tokens, confirm(), save(), Day (+26 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 82 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "feed-sheet.ts"
Cohesion: 0.13
Nodes (22): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), div(), farmHarvest() (+14 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 87 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "TabBar.tsx"
Cohesion: 0.14
Nodes (18): FRAME, INSETS, EdgeFade(), hex(), homeIndicatorBand(), mix(), Screen(), statusBand() (+10 more)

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

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 103 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.20
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "corrections.controller.ts"
Cohesion: 0.06
Nodes (19): AuthModule, clientErrorFingerprint(), tehranDay(), correction, CorrectionsController, FIELDS, Kind, kinds (+11 more)

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "workspace.tsx"
Cohesion: 0.04
Nodes (110): cancel(), InventoryData, deliver(), Meal, prefix(), reasons, Row, Send (+102 more)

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

### Community 138 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 140 - "Button"
Cohesion: 0.08
Nodes (40): PageSkeleton(), and(), ClosedDay(), DayCloseScreen(), names(), OwnerDaySummary(), label(), shortTask() (+32 more)

### Community 141 - "error-report.ts"
Cohesion: 0.13
Nodes (15): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+7 more)

### Community 144 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 148 - "ref_react_native"
Cohesion: 0.08
Nodes (33): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+25 more)

### Community 158 - "Checkbox.tsx"
Cohesion: 0.50
Nodes (3): Checkbox(), CheckboxProps, usePop()

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1152 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `owner-home.tsx`, `Card`, `support.tsx`, `Sheet`, `Button`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `ref_react_native`, `corrections.tsx`, `inventory.tsx`, `thresholds.tsx`, `owner-pond.tsx`, `Signup`, `TextField.tsx`, `cycle-reports.tsx`, `MealRound`, `MorningWorkspace`, `theme-choice.tsx`, `formatNumber`, `session.tsx`, `TabBar.tsx`, `workspace.tsx`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.037969094922737305 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withUser` to `app.module.ts`, `restore-drill.e2e.test.ts`, `OxygenAlertsController`, `schema.ts`, `AccessClaims`, `history.controller.ts`, `AlertHistoryController`, `.set`, `.set`, `admin.controller.ts`, `advisor.controller.ts`, `SyncService`, `FeedLoansController`, `.record`, `.invite`, `.close`, `.summary`, `.farm`, `CycleReportsController`, `corrections.controller.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `withUser` be split into smaller, more focused modules?**
  _Cohesion score 0.12439024390243902 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `app.module.ts`, `withUser`, `OxygenAlertsController`, `schema.ts`, `.push`, `AuthService`, `history.controller.ts`, `AlertHistoryController`, `.add`, `.set`, `.set`, `admin.controller.ts`, `advisor.controller.ts`, `FeedLoansController`, `.record`, `.invite`, `.close`, `.summary`, `.farm`, `CycleReportsController`, `corrections.controller.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03758591065292096 - nodes in this community are weakly interconnected._