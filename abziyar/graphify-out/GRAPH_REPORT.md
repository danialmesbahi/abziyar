# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 431 files · ~565,270 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .woff2 1)

## Summary
- 3691 nodes · 12550 edges · 156 communities (110 shown, 46 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 123 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `53add721`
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
- notes.tsx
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
- ref_react_native
- screens/verify.tsx
- Props
- .set
- corrections.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- daily-records.tsx
- SqliteStore
- inventory.tsx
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
- expo-web-browser@~58.0.8
- check
- playwright
- MotionModal
- record.ts
- Sync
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
- ThemeProvider.tsx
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
- rollback.test.ts
- sync/package.json
- morning-round.check.cjs
- feed-sheet.ts
- ui/package.json
- contrast.ts
- .invite
- compilerOptions
- TabBar.tsx
- .close
- FeedSheetController
- domain/package.json
- peerDependencies
- PondSummaryController
- MemoryStore
- ref_node_assert
- Props
- PondsController
- .summary
- advisor-fixture.cjs
- devDependencies
- owner-critical-alerts.tsx
- tasks
- protocol.test.ts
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
- expo-file-system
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
- expo-linking@~58.0.17
- expo-splash-screen
- expo-sqlite
- react-native
- .push
- owner-home.tsx
- error-report.ts
- react-native-web.d.ts
- typed.test.ts
- expo-status-bar@~58.0.5
- react-native@0.88.1
- react-native-reanimated@4.7.1
- ref_react_native
- react-native-safe-area-context@~5.11.1
- react-native-svg@15.16.0
- AlertHistoryController
- useAz
- env.d.ts
- pnpm-workspace.yaml

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 307 edges
2. `faDigits()` - 274 edges
3. `useAz()` - 246 edges
4. `Button()` - 183 edges
5. `ListGroup()` - 143 edges
6. `ListRow()` - 142 edges
7. `AccessClaims` - 139 edges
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

## Communities (156 total, 46 thin omitted)

### Community 0 - "Db"
Cohesion: 0.06
Nodes (62): AuthedRequest, AuthGuard, DB, POOL, HistoryAlert, CONSULT_SHARE, fee, KINDS (+54 more)

### Community 1 - "withUser"
Cohesion: 0.17
Nodes (4): ConsultantsController, consultantSql(), rank(), withUser()

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (48): AppModule, AuthModule, DevSmsSender, SMS, SupportAlert, CONFIG, loadConfig(), app (+40 more)

### Community 3 - "owner.tsx"
Cohesion: 0.06
Nodes (81): Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa(), CONFIDENCE (+73 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (59): DropCard(), Section(), addMonths(), answerBy(), clock, Consultant, ConsultantCard(), Consultants (+51 more)

### Community 5 - "ListGroup"
Cohesion: 0.07
Nodes (66): Admin(), More, MORE, Tab, tabs, AdvisorEntry(), AdvisorRow(), farmRoleNames() (+58 more)

### Community 6 - "Card"
Cohesion: 0.05
Nodes (119): when(), AccessPage(), ended(), Filter, FILTERS, role(), state(), UserMenu() (+111 more)

### Community 7 - "mobile.ts"
Cohesion: 0.31
Nodes (9): schema, formatIranMobile(), normalizeIranMobile(), toAsciiDigits(), toPersianDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText() (+1 more)

### Community 8 - "notes.tsx"
Cohesion: 0.07
Nodes (47): cancel(), useUploads(), choose(), submit(), save(), deliver(), useMealReceipts(), check() (+39 more)

### Community 9 - "Sheet"
Cohesion: 0.06
Nodes (85): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+77 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (69): Model, correction, FIELDS, Kind, kinds, report, reasonFor(), SyncTable (+61 more)

### Community 11 - "workspace.tsx"
Cohesion: 0.04
Nodes (20): useWarmRead(), Feedback, useOnboarding(), SystemBanners(), one(), Pond, PondList(), pondMeals() (+12 more)

### Community 12 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (37): ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize, SIZES, GlassButtonProps (+29 more)

### Community 13 - "AzText"
Cohesion: 0.08
Nodes (60): Logo(), head(), PhotoPicker(), PreviewSheet(), InventoryData, Meal, reasons, Row (+52 more)

### Community 14 - "history-import.tsx"
Cohesion: 0.05
Nodes (79): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+71 more)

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
Nodes (17): AuthController, AuthService, fail(), TokenPair, hashOtp(), newOtpCode(), newRefreshToken(), safeEqualHex() (+9 more)

### Community 21 - "history.controller.ts"
Cohesion: 0.22
Nodes (4): HistoryController, parse(), summarySql(), tidy()

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.05
Nodes (26): setup(), vitest, ProvidedContext, Api, appUrlOf(), Counts, dayOps(), dbUrl() (+18 more)

### Community 23 - "AccessClaims"
Cohesion: 0.22
Nodes (4): AccessClaims, AdminController, median(), monthKey()

### Community 24 - "ref_react_native"
Cohesion: 0.13
Nodes (10): TurboModuleRegistry, Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode() (+2 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.08
Nodes (36): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+28 more)

### Community 29 - "corrections.tsx"
Cohesion: 0.12
Nodes (35): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+27 more)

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
Cohesion: 0.10
Nodes (23): Correctable, correctable(), outboxKey(), OwnerPill(), useHistory(), useReportOutbox(), DailyRecords(), load() (+15 more)

### Community 34 - "SqliteStore"
Cohesion: 0.13
Nodes (9): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem, SyncProvider() (+1 more)

### Community 35 - "inventory.tsx"
Cohesion: 0.07
Nodes (60): Pick(), ChangeForm(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel() (+52 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.13
Nodes (26): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+18 more)

### Community 37 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 38 - "notifications.tsx"
Cohesion: 0.11
Nodes (25): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+17 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.11
Nodes (25): Target, ago(), between(), estimates(), methods, monthDay(), one(), OwnerPond() (+17 more)

### Community 41 - "mobile/package.json"
Cohesion: 0.08
Nodes (27): @abziyar/sync@workspace:*, expo-blur@~58.0.6, @expo-google-fonts/vazirmatn@^0.4.1, expo-secure-store@~58.0.3, @expo/ui@~58.0.28, phosphor-react-native@3.0.6, react@19.3.0, react-native-gesture-handler@~3.3.0 (+19 more)

### Community 42 - "pond-entry.tsx"
Cohesion: 0.16
Nodes (21): inspect(), reading(), clockLabel(), FieldRow(), PondEntry(), commitRow(), criticalNeedsResponse(), now() (+13 more)

### Community 43 - "TextField.tsx"
Cohesion: 0.14
Nodes (20): ColorName, radius, size, DECIMAL, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps (+12 more)

### Community 44 - "subscription.tsx"
Cohesion: 0.23
Nodes (17): Rows(), Bill, BillPond, days(), dm(), due(), money(), monthName() (+9 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "MotionModal"
Cohesion: 0.12
Nodes (11): measuredAt(), PondObservation(), kg(), now(), save(), Props, RecheckForm(), save() (+3 more)

### Community 50 - "record.ts"
Cohesion: 0.16
Nodes (19): save(), save(), save(), checked(), createOp(), deleteOp(), InvalidRecord, newId() (+11 more)

### Community 52 - "admin.controller.ts"
Cohesion: 0.10
Nodes (26): Account, customer, decision, Farm, fmt, look, mobile, older() (+18 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.20
Nodes (26): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+18 more)

### Community 56 - "support.module.ts"
Cohesion: 0.07
Nodes (10): KavenegarSmsSender, SmsSender, Config, HealthController, CLIENT_ERROR_NOTIFIER, ClientErrorNotice, createClientErrorNotifier(), errorShortName() (+2 more)

### Community 57 - "dependencies"
Cohesion: 0.06
Nodes (32): dependencies, @abziyar/domain@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-device@~58.0.5, expo-font@~58.0.12, expo-haptics@~58.0.8, expo-image-picker@~58.0.10 (+24 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (49): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+41 more)

### Community 59 - "entities.ts"
Cohesion: 0.07
Nodes (25): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+17 more)

### Community 61 - "client.test.ts"
Cohesion: 0.10
Nodes (25): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+17 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.18
Nodes (7): from, here, ext, vite@^8.3.8, @vitejs/plugin-react@^6.3.0, vite, @vitejs/plugin-react

### Community 63 - "MealRound"
Cohesion: 0.19
Nodes (19): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+11 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.09
Nodes (36): addRecheck(), applyNoticeReceipt(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), pendingNotices(), RECHECK_MINUTES (+28 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "SyncService"
Cohesion: 0.17
Nodes (6): OpOutcome, SyncService, Tx, OpResult, RejectReason, SyncOp

### Community 71 - "ThemeProvider.tsx"
Cohesion: 0.14
Nodes (14): colors, shadows, space, type, usage, zIndex, Palette, ThemeName (+6 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.17
Nodes (10): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), choose(), setErrorRoute(), FormPageModal() (+2 more)

### Community 74 - "formatNumber"
Cohesion: 0.08
Nodes (65): DeskMax(), nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow() (+57 more)

### Community 75 - "session.tsx"
Cohesion: 0.18
Nodes (15): Ctx, Session, SessionProvider(), State, Tokens, noteResponse(), api(), API_URL (+7 more)

### Community 76 - "view.test.ts"
Cohesion: 0.15
Nodes (14): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, QueuedOp, ServerRecord, applied() (+6 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 81 - "main.tsx"
Cohesion: 0.22
Nodes (9): App(), only, q, Fixture(), SCREENS, Skeleton(), Toast(), MotionPreference() (+1 more)

### Community 82 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (18): assert, { chromium, webkit }, { once }, run(), { chromium }, assert, { chromium, webkit }, fs (+10 more)

### Community 85 - "feed-sheet.ts"
Cohesion: 0.13
Nodes (23): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), feedRate(), div() (+15 more)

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
Cohesion: 0.12
Nodes (20): FRAME, INSETS, DESKTOP_MIN, RAIL_MIN, EdgeFade(), hex(), homeIndicatorBand(), mix() (+12 more)

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "peerDependencies"
Cohesion: 0.11
Nodes (19): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, phosphor-react-native@3.0.6, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font (+11 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.33
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "devDependencies"
Cohesion: 0.12
Nodes (16): devDependencies, @expo-google-fonts/vazirmatn@0.4.1, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, vitest@^5.1.0 (+8 more)

### Community 103 - "owner-critical-alerts.tsx"
Cohesion: 0.50
Nodes (3): Alert, OwnerCriticalProtocol(), ProtocolForm()

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "protocol.test.ts"
Cohesion: 0.40
Nodes (3): protocolSupported(), day, ids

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
Cohesion: 0.06
Nodes (41): needsReceipt(), sendPending(), withReceipts(), importDraft(), object(), reasons, text(), readSqliteDraft() (+33 more)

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

### Community 140 - "owner-home.tsx"
Cohesion: 0.04
Nodes (78): useSession(), DeskTable(), PageSkeleton(), useWarmInventory(), Alert, AlertHistory(), again(), figures() (+70 more)

### Community 141 - "error-report.ts"
Cohesion: 0.12
Nodes (16): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+8 more)

### Community 144 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 148 - "ref_react_native"
Cohesion: 0.12
Nodes (16): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), hasNativeSegmented, NativeSegmented() (+8 more)

### Community 158 - "useAz"
Cohesion: 0.13
Nodes (19): Illustration(), Checkbox(), CheckboxProps, Stepper(), Frame(), SheetAction(), SheetPanel(), SheetProps (+11 more)

## Knowledge Gaps
- **2 isolated node(s):** `RFC-9562`, `expo/tsconfig.base`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1183 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **46 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `Sheet` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `notes.tsx`, `workspace.tsx`, `owner-home.tsx`, `AzText`, `history-import.tsx`, `ui/src/index.ts`, `ref_react_native`, `corrections.tsx`, `useAz`, `daily-records.tsx`, `inventory.tsx`, `thresholds.tsx`, `notifications.tsx`, `owner-pond.tsx`, `pond-entry.tsx`, `TextField.tsx`, `subscription.tsx`, `MotionModal`, `cycle-reports.tsx`, `MealRound`, `formatNumber`, `TabBar.tsx`, `owner-critical-alerts.tsx`, `model.ts`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `RFC-9562`, `expo/tsconfig.base` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.05800671892497201 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `withUser` to `Db`, `restore-drill.e2e.test.ts`, `OxygenAlertsController`, `schema.ts`, `Auth`, `history.controller.ts`, `restore-drill.e2e.test.ts`, `AccessClaims`, `.set`, `.set`, `MeController`, `admin.controller.ts`, `advisor.controller.ts`, `NotificationsController`, `.upload`, `SyncService`, `.report`, `ReviewController`, `FeedLoansController`, `.record`, `.invite`, `.close`, `.summary`, `CycleReportsController`, `.correct`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.045351473922902494 - nodes in this community are weakly interconnected._
- **Why does `AzText()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `ListGroup`, `Card`, `notes.tsx`, `Sheet`, `workspace.tsx`, `owner-home.tsx`, `ui/src/index.ts`, `history-import.tsx`, `ref_react_native`, `screens/verify.tsx`, `corrections.tsx`, `useAz`, `daily-records.tsx`, `inventory.tsx`, `thresholds.tsx`, `notifications.tsx`, `owner-pond.tsx`, `pond-entry.tsx`, `TextField.tsx`, `subscription.tsx`, `MotionModal`, `cycle-reports.tsx`, `MealRound`, `ThemeProvider.tsx`, `formatNumber`, `main.tsx`, `TabBar.tsx`, `owner-critical-alerts.tsx`, `model.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `owner.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05616605616605617 - nodes in this community are weakly interconnected._