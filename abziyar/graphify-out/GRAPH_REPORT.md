# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 449 files · ~584,157 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3824 nodes · 13204 edges · 146 communities (104 shown, 42 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 124 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e6c9bda4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- ListRow
- farm.tsx
- feed-sheet.ts
- AlertHistory
- Button
- schema.ts
- subscription.tsx
- useAz
- inventory.tsx
- notifications.tsx
- api/package.json
- design-reference.check.cjs
- expo-sqlite
- NumberField.tsx
- AuthService
- client.test.ts
- InlineWarning
- testing.ts
- admin.controller.ts
- Sheet.tsx
- .add
- screens/verify.tsx
- error-report.ts
- .set
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- Props
- thresholds.tsx
- radius
- inventory.tsx
- expo
- ring
- HealthController
- .report
- expo-secure-store
- Sync
- devDependencies
- Props
- check
- playwright
- peerDependencies
- .push
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- advisor-fixture.cjs
- dependencies
- advisor.controller.ts
- entities.ts
- load-fonts.web.ts
- client.test.ts
- ref_node_fs
- morning/profile.tsx
- error-queue.test.ts
- tokens/src/index.ts
- NotesController
- MorningWorkspace
- tokens/package.json
- OxygenAlertsController
- Tx
- SheetBarButton.ios.tsx
- useReducedMotion
- Props
- cycle-forms.tsx
- MealRound
- view.test.ts
- expo-glass-effect
- @expo-google-fonts/vazirmatn
- .record
- record.ts
- main.tsx
- phosphor-react-native
- sync/package.json
- morning-round.check.cjs
- named.ts
- ui/package.json
- KavenegarSmsSender
- .invite
- compilerOptions
- react-native
- .close
- react-native-safe-area-context
- domain/package.json
- react-native-svg
- .summary
- MemoryStore
- ref_node_assert
- Props
- expo-blur@~58.0.6
- consultant/profile.tsx
- expo-file-system
- history-import.tsx
- corrections.tsx
- tasks
- expo-glass-effect@~58.0.5
- CycleReportsController
- compilerOptions
- expo-splash-screen
- token-store.web.ts
- mobile/tsconfig.json
- expo-symbols@~58.0.5
- workspace.tsx
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- react-native@0.88.1
- gallery/tsconfig.json
- scripts
- feed-loans.tsx
- react-native-safe-area-context@~5.11.1
- react-native-screens@~4.30.1
- metro.config.js
- react-native-svg@15.16.0
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- Run locally
- react-native-web.d.ts
- ref_react
- typed.test.ts
- Abziyar icon set — drawing spec (v2, filled)
- .set
- gen.sh
- env.d.ts
- pnpm-workspace.yaml
- mobile/package.json
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 303 edges
2. `faDigits()` - 275 edges
3. `useAz()` - 254 edges
4. `Button()` - 185 edges
5. `ListRow()` - 146 edges
6. `ListGroup()` - 144 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `withUser()` - 118 edges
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

## Communities (146 total, 42 thin omitted)

### Community 0 - "Db"
Cohesion: 0.03
Nodes (92): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+84 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (17): Auth, AccessClaims, ConsultantController, mask(), ConsultantsController, consultantSql(), HistoryController, parse() (+9 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (79): reflect-metadata@^0.2.2, @nestjs/testing@^12.5.0, supertest@^7.3.2, AppModule, TokenPair, DevSmsSender, SMS, SmsSender (+71 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (73): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+65 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (56): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+48 more)

### Community 5 - "ListRow"
Cohesion: 0.16
Nodes (21): Admin(), More, MORE, Tab, tabs, SignOutButton(), ThemeCard(), AccountPage() (+13 more)

### Community 6 - "farm.tsx"
Cohesion: 0.06
Nodes (94): Consultant(), Tab, tabs(), clock, daysLeft(), dm, dmClock(), Earnings (+86 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (15): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), num(), pondHarvest() (+7 more)

### Community 8 - "AlertHistory"
Cohesion: 0.24
Nodes (11): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+3 more)

### Community 9 - "Button"
Cohesion: 0.08
Nodes (60): top(), header(), nextRecheck(), harvestStale(), NoCycle(), rejectionText(), StaleBanner(), useOpResult() (+52 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (71): planTargets(), Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq() (+63 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.23
Nodes (17): Rows(), Bill, BillPond, days(), dm(), due(), money(), monthName() (+9 more)

### Community 12 - "useAz"
Cohesion: 0.18
Nodes (16): Wheel(), CaretUpDownIcon, FieldFrame(), Box, MenuAnchor(), MenuOption, MenuPopup(), useMenuAnchor() (+8 more)

### Community 13 - "inventory.tsx"
Cohesion: 0.04
Nodes (81): cancel(), choose(), submit(), InventoryData, Meal, prefix(), reasons, Row (+73 more)

### Community 14 - "notifications.tsx"
Cohesion: 0.12
Nodes (22): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+14 more)

### Community 15 - "api/package.json"
Cohesion: 0.06
Nodes (45): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+37 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (38): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+30 more)

### Community 17 - "expo-sqlite"
Cohesion: 0.50
Nodes (3): expo-sqlite@~58.0.17, readLegacy(), expo-sqlite

### Community 18 - "NumberField.tsx"
Cohesion: 0.17
Nodes (16): cleanNumberInput(), DECIMAL, rtlRun(), THOUSANDS, MagnifyingGlassIcon, XCircleIcon, useFullCap(), FieldBox() (+8 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "client.test.ts"
Cohesion: 0.19
Nodes (7): Entry, LocalRecord, LocalStore, syncFarm(), SyncReport, Change, PROTOCOL_VERSION

### Community 21 - "InlineWarning"
Cohesion: 0.08
Nodes (26): FixView(), HistoryImport(), PhoneHome(), farmClock(), measuredAt(), NotePhoto(), PhotoView(), PondNote() (+18 more)

### Community 22 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.06
Nodes (30): Account, AdminController, customer, decision, Farm, fmt, look, median() (+22 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.12
Nodes (18): size, Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe() (+10 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (26): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+18 more)

### Community 27 - "error-report.ts"
Cohesion: 0.13
Nodes (15): expo-constants@~58.0.16, expo-crypto@~58.0.8, BUILD, ErrorUtilsLike, flushErrorReports(), GlobalHandler, installErrorReporting(), PLATFORMS (+7 more)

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
Nodes (100): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+92 more)

### Community 34 - "SqliteStore"
Cohesion: 0.13
Nodes (9): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem, SyncProvider() (+1 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.14
Nodes (29): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+21 more)

### Community 37 - "radius"
Cohesion: 0.11
Nodes (20): radius, FRAME, INSETS, Avatar(), WarningIcon, EdgeFade(), hex(), homeIndicatorBand() (+12 more)

### Community 38 - "inventory.tsx"
Cohesion: 0.13
Nodes (26): sign(), useLoans(), asDate(), clock(), coverage(), Entry, grouped(), Inventory() (+18 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "ring"
Cohesion: 0.17
Nodes (13): CloudCheckIcon, CloudSlashIcon, WarningCircleIcon, hasNativeSegmented, NativeSegmented(), DrawnSegmented(), Segment, ring() (+5 more)

### Community 45 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "peerDependencies"
Cohesion: 0.15
Nodes (13): expo-blur@~58.0.6, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, expo-blur, expo-font, @expo/ui, react (+5 more)

### Community 52 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (55): ColorName, ActionTile(), ActionTileItem, ButtonKind, ButtonProps, ButtonSize, SIZES, Disclosure() (+47 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.06
Nodes (67): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+59 more)

### Community 56 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 57 - "dependencies"
Cohesion: 0.06
Nodes (31): dependencies, @abziyar/domain@workspace:*, @abziyar/tokens@workspace:*, @abziyar/ui@workspace:*, expo-font@~58.0.12, expo-haptics@~58.0.8, expo-linking@~58.0.17, expo-localization@~58.0.5 (+23 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (58): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+50 more)

### Community 59 - "entities.ts"
Cohesion: 0.06
Nodes (33): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+25 more)

### Community 61 - "client.test.ts"
Cohesion: 0.14
Nodes (16): Authed, FakeServer, op(), uuid(), Transport, MAX_OPS_PER_PUSH, PullResponse, PushRequest (+8 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.07
Nodes (26): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+18 more)

### Community 63 - "morning/profile.tsx"
Cohesion: 0.05
Nodes (64): farmRoleNames(), names, Ctx, Me, Session, SessionProvider(), State, Tokens (+56 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.16
Nodes (7): ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids(), MemoryStore, Report

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "MorningWorkspace"
Cohesion: 0.10
Nodes (32): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), nextPond() (+24 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.14
Nodes (10): OpOutcome, SyncService, OpResult, parseOpData(), protocolSupported(), pushRequest, RejectReason, SyncOp (+2 more)

### Community 72 - "useReducedMotion"
Cohesion: 0.08
Nodes (24): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+16 more)

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.08
Nodes (55): PondBiometry(), load(), save(), ReportForm(), Access, cell(), DateField(), dateLabel() (+47 more)

### Community 75 - "MealRound"
Cohesion: 0.21
Nodes (19): deliver(), MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow() (+11 more)

### Community 76 - "view.test.ts"
Cohesion: 0.14
Nodes (15): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord (+7 more)

### Community 77 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 78 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.19
Nodes (14): checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers, Epoch: server restored from backup (+6 more)

### Community 81 - "main.tsx"
Cohesion: 0.15
Nodes (9): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+1 more)

### Community 82 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 85 - "named.ts"
Cohesion: 0.05
Nodes (55): Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+47 more)

### Community 86 - "ui/package.json"
Cohesion: 0.15
Nodes (14): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, description, exports, ./fonts, @abziyar/tokens, main (+6 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "react-native"
Cohesion: 0.67
Nodes (3): react-native@0.88.1, react-native, react-native@*

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 92 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 97 - "ref_node_assert"
Cohesion: 0.18
Nodes (12): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound(), assert (+4 more)

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.09
Nodes (34): mark(), ConsultantData, FileKind, TOPICS, wdm, digits(), DOCS, docState() (+26 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (79): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+71 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.04
Nodes (91): AdvisorEntry(), useSession(), PageSkeleton(), useWarmRead(), useWarmInventory(), Consultants, clockAt(), correctable() (+83 more)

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

### Community 112 - "workspace.tsx"
Cohesion: 0.06
Nodes (56): destinationTitle, Feedback, signalFeedback(), importDraft(), object(), reasons, text(), BIOMETRY_DUE_DAYS (+48 more)

### Community 113 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, start, typecheck, web

### Community 114 - "tsconfig.base.json"
Cohesion: 0.29
Nodes (4): extends, include, extends, include

### Community 116 - "usePhoneCaret"
Cohesion: 0.47
Nodes (4): usePhoneCaret(), compositionEnd(), compositionStart(), update()

### Community 118 - "gallery/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, lib, types, extends, include

### Community 119 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, gallery, gallery:build, shots, test, typecheck

### Community 120 - "feed-loans.tsx"
Cohesion: 0.05
Nodes (52): addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE, IncomingCard() (+44 more)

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

### Community 148 - "ref_react"
Cohesion: 0.10
Nodes (23): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+15 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 171 - "mobile/package.json"
Cohesion: 0.07
Nodes (29): @abziyar/sync@workspace:*, expo-device@~58.0.5, @expo-google-fonts/vazirmatn@^0.4.1, expo-image@~58.0.18, expo-image-picker@~58.0.10, @expo/ui@~58.0.28, expo-web-browser@~58.0.8, phosphor-react-native@3.0.6 (+21 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1193 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAz()` connect `useAz` to `owner.tsx`, `consultants.tsx`, `ListRow`, `farm.tsx`, `Button`, `subscription.tsx`, `inventory.tsx`, `notifications.tsx`, `NumberField.tsx`, `ref_react`, `InlineWarning`, `Sheet.tsx`, `screens/verify.tsx`, `Sheet`, `thresholds.tsx`, `radius`, `inventory.tsx`, `ring`, `ui/src/index.ts`, `cycle-reports.tsx`, `morning/profile.tsx`, `MorningWorkspace`, `useReducedMotion`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `named.ts`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `workspace.tsx`, `feed-loans.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.031209263093321064 - nodes in this community are weakly interconnected._
- **Why does `AzText()` connect `farm.tsx` to `owner.tsx`, `consultants.tsx`, `ListRow`, `AlertHistory`, `Button`, `subscription.tsx`, `useAz`, `inventory.tsx`, `notifications.tsx`, `NumberField.tsx`, `ref_react`, `InlineWarning`, `screens/verify.tsx`, `Sheet`, `thresholds.tsx`, `radius`, `inventory.tsx`, `ring`, `ui/src/index.ts`, `cycle-reports.tsx`, `morning/profile.tsx`, `MorningWorkspace`, `useReducedMotion`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `named.ts`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `workspace.tsx`, `feed-loans.tsx`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.03929618768328446 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `Tx`, `CycleReportsController`, `schema.ts`, `.record`, `FeedLoansController`, `admin.controller.ts`, `.invite`, `advisor.controller.ts`, `.close`, `.set`, `.summary`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.02766189007799746 - nodes in this community are weakly interconnected._