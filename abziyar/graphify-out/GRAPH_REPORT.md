# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 426 files · ~548,600 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3638 nodes · 12402 edges · 140 communities (109 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6b9aebb8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.module.ts
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- use-round.ts
- Card
- MorningWorkspace
- formatNumber
- consultant/profile.tsx
- schema.ts
- AzText
- ui/src/index.ts
- AzText
- history-import.tsx
- api/package.json
- design-reference.check.cjs
- admin.controller.ts
- workspace.tsx
- AuthService
- Button
- history.controller.ts
- faDigits
- ref_react
- ref_react_native
- .add
- errorMessage
- domain/src/index.ts
- owner-home.tsx
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- AdminController
- Signup
- inventory.tsx
- thresholds.tsx
- ref_phosphor_react_native
- PondEntry
- expo
- useReducedMotion
- .set
- owner-pond.tsx
- feed-sheet.ts
- ref_react_native
- sync-provider.tsx
- sync/src/client.ts
- check
- playwright
- notes.tsx
- daily-records.tsx
- Banner
- protocol.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- component-motion.check.cjs
- day-close.tsx
- notifications.tsx
- entities.ts
- customers.tsx
- rollback.test.ts
- component-motion.check.cjs
- MealRound
- api.ts
- tokens/src/index.ts
- devDependencies
- error-queue.test.ts
- tokens/package.json
- CriticalScreen.tsx
- SyncOp
- testing.ts
- _layout.tsx
- mobile/package.json
- HealthController
- theme-choice.tsx
- record.ts
- contrast.ts
- FeedLoansController
- .record
- sync/src/index.ts
- session.tsx
- StatusPill
- sync/package.json
- morning-round.check.cjs
- FeedSheetController
- ui/package.json
- NotesController
- .invite
- compilerOptions
- Props
- .close
- Props
- domain/package.json
- peerDependencies
- .push
- MemoryStore
- ref_node_assert
- Props
- view.test.ts
- .summary
- advisor-fixture.cjs
- Working in this repo
- tasks
- KavenegarSmsSender
- CycleReportsController
- compilerOptions
- otp-input.tsx
- token-store.web.ts
- mobile/tsconfig.json
- SheetBarButton.ios.tsx
- .report
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- load-fonts.web.ts
- AlertHistoryController
- OxygenAlertsController
- metro.config.js
- Sync
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- @tanstack/react-query
- Run locally
- Props
- react-native-svg
- react-native-web.d.ts
- sync-status.tsx
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 298 edges
2. `faDigits()` - 263 edges
3. `useAz()` - 241 edges
4. `Button()` - 180 edges
5. `AccessClaims` - 138 edges
6. `ListGroup()` - 136 edges
7. `ListRow()` - 136 edges
8. `Auth` - 130 edges
9. `withUser()` - 124 edges
10. `useSession()` - 104 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (140 total, 31 thin omitted)

### Community 0 - "app.module.ts"
Cohesion: 0.04
Nodes (107): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+99 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (13): Auth, AccessClaims, planTargets(), ConsultantController, mask(), ConsultantsController, consultantSql(), MeController (+5 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (70): AppModule, DevSmsSender, loadConfig(), schema, app, config, POND_MONTH_PRICE, ClientErrorNotice (+62 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (71): Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa(), CONFIDENCE (+63 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (59): addMonths(), answerBy(), Bar(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act() (+51 more)

### Community 5 - "use-round.ts"
Cohesion: 0.11
Nodes (21): applyNoticeReceipt(), CriticalNotice, nextRecheck(), openAlerts(), pendingNotices(), RECHECK_MINUTES, needsReceipt(), sendPending() (+13 more)

### Community 6 - "Card"
Cohesion: 0.06
Nodes (80): Consultant(), Tab, tabs, clock, ConsultantData, daysLeft(), dm, dmClock() (+72 more)

### Community 7 - "MorningWorkspace"
Cohesion: 0.10
Nodes (35): save(), addRecheck(), latestNotice(), openNotice(), updateNotice(), save(), save(), signalFeedback() (+27 more)

### Community 8 - "formatNumber"
Cohesion: 0.10
Nodes (46): Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), group(), Harvest() (+38 more)

### Community 9 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (43): Admin(), More, MORE, Tab, tabs, farmRoleNames(), names, Me (+35 more)

### Community 10 - "schema.ts"
Cohesion: 0.06
Nodes (35): accounts, advisorForecasts, advisorPlans, advisorScenarios, bytea, clientErrorAlerts, clientErrors, consultantFiles (+27 more)

### Community 11 - "AzText"
Cohesion: 0.07
Nodes (77): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+69 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.08
Nodes (38): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, Disclosure() (+30 more)

### Community 13 - "AzText"
Cohesion: 0.06
Nodes (71): UserMenu(), Pick(), axisDates(), ChartCard(), CycleChart(), Day, FeedChart(), NICE (+63 more)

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

### Community 18 - "workspace.tsx"
Cohesion: 0.05
Nodes (22): Field, Form, Pond, reasonLabel, Row, useOnboarding(), clockLabel(), cellStyles (+14 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "Button"
Cohesion: 0.11
Nodes (38): DeskMax(), MaxSheet(), PreviewSheet(), save(), Local, PondBiometry(), ReportForm(), DupPicker() (+30 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (16): Counts, create, day, extra, fix, HistoryController, kg, parse() (+8 more)

### Community 22 - "faDigits"
Cohesion: 0.13
Nodes (29): ORDINAL, Day, dm(), FeedSheetPanel(), open(), save(), FIELDS, Input (+21 more)

### Community 23 - "ref_react"
Cohesion: 0.09
Nodes (28): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+20 more)

### Community 24 - "ref_react_native"
Cohesion: 0.11
Nodes (12): TurboModuleRegistry, Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode() (+4 more)

### Community 26 - "errorMessage"
Cohesion: 0.11
Nodes (33): Verify(), AuthFrame(), RememberBrowser(), OtpInput(), usePhoneCaret(), confirm(), save(), NotificationSettings() (+25 more)

### Community 27 - "domain/src/index.ts"
Cohesion: 0.06
Nodes (55): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+47 more)

### Community 28 - "owner-home.tsx"
Cohesion: 0.06
Nodes (47): AdvisorEntry(), AdvisorRow(), useSession(), Logo(), useWarmInventory(), Consultants, useReports(), useOwnerDay() (+39 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.13
Nodes (34): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+26 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.15
Nodes (24): population(), estimates(), baseCount(), Biometry, CycleFacts, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 34 - "Signup"
Cohesion: 0.17
Nodes (13): digits(), docState(), ibanOf(), ibanShow(), Signup(), docRow(), next(), submit() (+5 more)

### Community 35 - "inventory.tsx"
Cohesion: 0.07
Nodes (58): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+50 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.16
Nodes (25): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), text() (+17 more)

### Community 37 - "ref_phosphor_react_native"
Cohesion: 0.16
Nodes (16): ColorName, useFullCap(), FieldBox(), FieldFrameProps, Input, INPUT_RESET, useFieldFocus(), NumberFieldProps (+8 more)

### Community 38 - "PondEntry"
Cohesion: 0.19
Nodes (21): importDraft(), object(), reasons, text(), emptyForm(), inspect(), reading(), SkipReason (+13 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "useReducedMotion"
Cohesion: 0.11
Nodes (18): Aurora(), Blob, Pool(), useDrift(), Ripple(), FRAME, INSETS, Frame() (+10 more)

### Community 42 - "owner-pond.tsx"
Cohesion: 0.13
Nodes (23): Target, ago(), between(), methods, monthDay(), one(), OwnerPond(), biomassValue() (+15 more)

### Community 43 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (15): feedRate(), div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), num() (+7 more)

### Community 44 - "ref_react_native"
Cohesion: 0.17
Nodes (15): radius, size, Stepper(), statusBand(), hoverFade, lastAt, TabBar(), tabBarBottom() (+7 more)

### Community 45 - "sync-provider.tsx"
Cohesion: 0.19
Nodes (4): SqliteStore, localStore(), SyncProvider(), apiTransport()

### Community 46 - "sync/src/client.ts"
Cohesion: 0.12
Nodes (12): Entry, LocalRecord, LocalStore, syncFarm(), SyncReport, FakeServer, op(), uuid() (+4 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "notes.tsx"
Cohesion: 0.09
Nodes (40): submit(), deliver(), useMealReceipts(), check(), queueWaybill(), sendWaybills(), queuedAfter(), load() (+32 more)

### Community 50 - "daily-records.tsx"
Cohesion: 0.11
Nodes (21): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), reported() (+13 more)

### Community 51 - "Banner"
Cohesion: 0.21
Nodes (10): App(), only, q, Fixture(), SCREENS, Banner(), Skeleton(), Toast() (+2 more)

### Community 52 - "protocol.ts"
Cohesion: 0.12
Nodes (15): createData, entity, updateData, CLOCK_GRACE_MS, createOp, deleteOp, opBase, PROTOCOLS (+7 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.18
Nodes (28): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+20 more)

### Community 56 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 57 - "day-close.tsx"
Cohesion: 0.21
Nodes (12): and(), ClosedDay(), DayCloseScreen(), names(), OwnerDaySummary(), label(), shortTask(), DayPond (+4 more)

### Community 58 - "notifications.tsx"
Cohesion: 0.15
Nodes (20): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+12 more)

### Community 59 - "entities.ts"
Cohesion: 0.08
Nodes (22): biometryFields, day, ENTITIES, feedingFields, harvestFields, harvestKinds, id, legacy (+14 more)

### Community 60 - "customers.tsx"
Cohesion: 0.12
Nodes (23): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+15 more)

### Community 61 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 62 - "component-motion.check.cjs"
Cohesion: 0.12
Nodes (14): here, render(), SOURCE, TARGET, from, here, version, EDGE (+6 more)

### Community 63 - "MealRound"
Cohesion: 0.22
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+9 more)

### Community 64 - "api.ts"
Cohesion: 0.11
Nodes (17): expo-constants@~58.0.16, expo-crypto@~58.0.8, noteResponse(), api(), BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler (+9 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @types/react@~19.3.0, typescript@~6.0.3, @types/react, typescript

### Community 67 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "CriticalScreen.tsx"
Cohesion: 0.29
Nodes (8): EdgeFade(), hex(), homeIndicatorBand(), mix(), useFooterBottom(), CriticalScreen(), CriticalScreenProps, stepText

### Community 70 - "SyncOp"
Cohesion: 0.19
Nodes (6): OpOutcome, SyncService, OpResult, parseOpData(), RejectReason, SyncOp

### Community 71 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.16
Nodes (11): expo-splash-screen@~58.0.14, RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute() (+3 more)

### Community 73 - "mobile/package.json"
Cohesion: 0.04
Nodes (73): dependencies, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-blur@~58.0.6, expo-device@~58.0.5, expo-font@~58.0.12 (+65 more)

### Community 75 - "theme-choice.tsx"
Cohesion: 0.21
Nodes (9): Ctx, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile(), useTween() (+1 more)

### Community 76 - "record.ts"
Cohesion: 0.18
Nodes (14): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+6 more)

### Community 77 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "sync/src/index.ts"
Cohesion: 0.17
Nodes (12): localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, SyncProblem, OutboxStatus, Entity (+4 more)

### Community 81 - "session.tsx"
Cohesion: 0.17
Nodes (16): expo-secure-store@~58.0.3, Ctx, Session, SessionProvider(), State, Tokens, ApiError, createServerReads() (+8 more)

### Community 82 - "StatusPill"
Cohesion: 0.09
Nodes (40): PageSkeleton(), Alert, AlertHistory(), again(), figures(), hours(), limit(), name() (+32 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 86 - "ui/package.json"
Cohesion: 0.07
Nodes (38): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, devDependencies, @expo-google-fonts/vazirmatn@0.4.1, phosphor-react-native@3.0.6, react-dom@19.3.0 (+30 more)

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
Cohesion: 0.11
Nodes (19): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, @expo/ui@~58.0.28, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font (+11 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 99 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, ServerRecord, applied(), create(), del(), opId(), update()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "otp-input.tsx"
Cohesion: 0.22
Nodes (5): Props, styles, Feedback, noBrowserOutline, useShake()

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - ".report"
Cohesion: 0.20
Nodes (3): clientErrorFingerprint(), ClientErrorsController, tehranDay()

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

### Community 141 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 149 - "sync-status.tsx"
Cohesion: 0.12
Nodes (19): expo-file-system@~58.0.16, entityName, QueueItem, queueItems(), clock(), name(), span(), reasonOf() (+11 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1155 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `app.module.ts`, `AdminController`, `restore-drill.e2e.test.ts`, `.summary`, `SyncOp`, `.set`, `CycleReportsController`, `.close`, `FeedLoansController`, `.record`, `admin.controller.ts`, `history.controller.ts`, `.invite`, `.add`, `domain/src/index.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.module.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.039729501267962805 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `Card`, `MorningWorkspace`, `formatNumber`, `consultant/profile.tsx`, `AzText`, `ui/src/index.ts`, `AzText`, `history-import.tsx`, `workspace.tsx`, `Button`, `sync-status.tsx`, `ref_react`, `errorMessage`, `owner-home.tsx`, `corrections.tsx`, `Signup`, `inventory.tsx`, `thresholds.tsx`, `owner-pond.tsx`, `ref_react_native`, `notes.tsx`, `daily-records.tsx`, `cycle-reports.tsx`, `day-close.tsx`, `notifications.tsx`, `customers.tsx`, `MealRound`, `StatusPill`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.03836441336441337 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `Card`, `formatNumber`, `consultant/profile.tsx`, `AzText`, `ui/src/index.ts`, `history-import.tsx`, `workspace.tsx`, `Button`, `faDigits`, `ref_react`, `errorMessage`, `owner-home.tsx`, `corrections.tsx`, `Signup`, `inventory.tsx`, `thresholds.tsx`, `ref_phosphor_react_native`, `useReducedMotion`, `ref_react_native`, `notes.tsx`, `daily-records.tsx`, `Banner`, `cycle-reports.tsx`, `day-close.tsx`, `notifications.tsx`, `customers.tsx`, `MealRound`, `CriticalScreen.tsx`, `_layout.tsx`, `theme-choice.tsx`, `StatusPill`, `otp-input.tsx`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03298350824587706 - nodes in this community are weakly interconnected._