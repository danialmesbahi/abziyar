# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 457 files · ~590,659 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3895 nodes · 13488 edges · 162 communities (106 shown, 56 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 127 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bcbc5c1f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- ConsultantsPage
- Blur.web.tsx
- farm.tsx
- feed-sheet.ts
- @tanstack/react-query
- Sheet
- schema.ts
- Props
- named.ts
- consultants.tsx
- createOp
- api/package.json
- design-reference.check.cjs
- expo-sqlite
- NumberField.tsx
- AuthService
- client.test.ts
- subscription.tsx
- restore-drill.e2e.test.ts
- checkStorage
- useAz
- .add
- screens/verify.tsx
- RequestPage
- .set
- pond-charts.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- customers.tsx
- SqliteStore
- AzText
- thresholds.tsx
- radius
- cycle-reports.tsx
- expo
- corrections.tsx
- OxygenAlertsController
- client-errors.controller.ts
- consultant/profile.tsx
- Button
- .approveHeld
- Props
- check
- playwright
- ui/package.json
- SheetBarButton.ios.tsx
- FeedLoansController
- ref_react_native
- motion.check.cjs
- sync.check.cjs
- owner-pond.tsx
- advisor-fixture.cjs
- dependencies
- advisor.controller.ts
- entities.ts
- subscription.controller.ts
- sync/src/client.ts
- ref_node_fs
- consultant/profile.tsx
- session.tsx
- tokens/src/index.ts
- NotesController
- workspace.tsx
- tokens/package.json
- RequestForm
- SyncOp
- .push
- _layout.tsx
- faDigits
- @abziyar/sync@workspace:*
- meal-round.tsx
- view.test.ts
- MemoryStore
- admin.tsx
- .record
- expo-crypto
- main.tsx
- scripts
- sync/package.json
- morning-round.check.cjs
- syncFarm
- dependencies
- KavenegarSmsSender
- .invite
- compilerOptions
- preview.mjs
- .close
- expo-image-picker
- domain/package.json
- component-motion.check.cjs
- .summary
- rollback.test.ts
- ref_node_assert
- Props
- contrast.ts
- consultant/profile.tsx
- fontFamily.ts
- history-import.tsx
- AlertHistoryController
- tasks
- expo-glass-effect@~58.0.5
- CycleReportsController
- compilerOptions
- react-native-safe-area-context@~5.11.1
- token-store.web.ts
- mobile/tsconfig.json
- expo-symbols@~58.0.5
- correctable
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- Props
- gallery/tsconfig.json
- scripts
- feed-loans.tsx
- react-native-worklets@0.13.0
- react-native-screens@~4.30.1
- metro.config.js
- Working in this repo
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- @abziyar/domain@workspace:*
- Run locally
- expo-constants
- expo-device
- expo-font@~58.0.12
- expo-notifications
- @expo/ui@~58.0.28
- @abziyar/ui@workspace:*
- expo-web-browser@~58.0.8
- react@19.3.0
- react-native-web.d.ts
- react-native-reanimated@4.7.1
- expo-image
- ref_react
- expo-system-ui@~58.0.7
- typed.test.ts
- phosphor-react-native@3.0.6
- Abziyar icon set — drawing spec (v2, filled)
- .set
- ui/src/index.ts
- gen.sh
- url.ts
- load-fonts.web.ts
- env.d.ts
- pnpm-workspace.yaml
- mobile/package.json
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 292 edges
2. `faDigits()` - 264 edges
3. `useAz()` - 249 edges
4. `Button()` - 184 edges
5. `ListRow()` - 144 edges
6. `ListGroup()` - 140 edges
7. `AccessClaims` - 139 edges
8. `Auth` - 131 edges
9. `InlineWarning()` - 128 edges
10. `withUser()` - 125 edges

## Surprising Connections (you probably didn't know these)
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `Working in this repo` --references--> `notComputable()`  [INFERRED]
  CONTRIBUTING.md → packages/domain/src/result.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (162 total, 56 thin omitted)

### Community 0 - "Db"
Cohesion: 0.03
Nodes (102): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+94 more)

### Community 1 - "AccessClaims"
Cohesion: 0.05
Nodes (12): Auth, AccessClaims, AdminController, ConsultantController, mask(), ConsultantsController, consultantSql(), rank() (+4 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (63): AppModule, DevSmsSender, loadConfig(), schema, app, config, POND_MONTH_PRICE, http() (+55 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (70): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+62 more)

### Community 4 - "ConsultantsPage"
Cohesion: 0.12
Nodes (14): Consultants, ConsultantsPage(), act(), cancel(), end(), openRequest(), pay(), push() (+6 more)

### Community 5 - "Blur.web.tsx"
Cohesion: 0.13
Nodes (16): Blur(), useGlassMode(), Blur(), BlurProps, GlassMode, useGlassMode(), subscribe(), supported() (+8 more)

### Community 6 - "farm.tsx"
Cohesion: 0.09
Nodes (53): Consultant(), Tab, tabs(), clock, ConsultantData, daysLeft(), dm, dmClock() (+45 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.08
Nodes (25): planTargets(), FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), MeController (+17 more)

### Community 9 - "Sheet"
Cohesion: 0.08
Nodes (58): Admin(), AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent() (+50 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (68): Model, reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn(), nextSyncSeq(), pgConstraint() (+60 more)

### Community 12 - "named.ts"
Cohesion: 0.06
Nodes (50): Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+42 more)

### Community 13 - "consultants.tsx"
Cohesion: 0.04
Nodes (13): Consultant, DEFAULT_SECTIONS, Draft, OPEN, ORDINAL, Page, Payment, Req (+5 more)

### Community 14 - "createOp"
Cohesion: 0.14
Nodes (21): save(), save(), save(), check(), save(), checked(), createOp(), deleteOp() (+13 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (38): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+30 more)

### Community 17 - "expo-sqlite"
Cohesion: 0.38
Nodes (4): expo-sqlite@~58.0.17, readSqliteDraft(), readLegacy(), expo-sqlite

### Community 18 - "NumberField.tsx"
Cohesion: 0.22
Nodes (13): MagnifyingGlassIcon, XCircleIcon, useFullCap(), FieldBox(), FieldFrame(), FieldFrameProps, Input, INPUT_RESET (+5 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "client.test.ts"
Cohesion: 0.12
Nodes (16): Counts, create, day, extra, fix, HistoryController, kg, parse() (+8 more)

### Community 21 - "subscription.tsx"
Cohesion: 0.23
Nodes (17): Rows(), Bill, BillPond, days(), dm(), due(), money(), monthName() (+9 more)

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "checkStorage"
Cohesion: 0.67
Nodes (3): expo-file-system@~58.0.16, checkStorage(), expo-file-system

### Community 24 - "useAz"
Cohesion: 0.11
Nodes (22): Illustration(), ActionTile(), CaretUpDownIcon, Box, MenuAnchor(), MenuOption, MenuPopup(), useMenuAnchor() (+14 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (28): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+20 more)

### Community 27 - "RequestPage"
Cohesion: 0.17
Nodes (16): addMonths(), answerBy(), clock, dm, dmy, hoursLeft(), labels(), period() (+8 more)

### Community 29 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.15
Nodes (24): population(), estimates(), baseCount(), Biometry, CycleFacts, deadCount(), fcr(), Harvest (+16 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.15
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "customers.tsx"
Cohesion: 0.08
Nodes (45): area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits(), Draft, e164() (+37 more)

### Community 34 - "SqliteStore"
Cohesion: 0.10
Nodes (10): localDb(), MIGRATIONS, SqliteStore, Ctx, FarmSyncStatus, localStore(), Sync, SyncProblem (+2 more)

### Community 35 - "AzText"
Cohesion: 0.05
Nodes (75): cancel(), choose(), head(), PhotoPicker(), asDate(), clock(), coverage(), Entry (+67 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.13
Nodes (31): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+23 more)

### Community 37 - "radius"
Cohesion: 0.11
Nodes (21): FRAME, INSETS, Avatar(), DESKTOP_MIN, RAIL_MIN, EdgeFade(), hex(), homeIndicatorBand() (+13 more)

### Community 38 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (28): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+20 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "corrections.tsx"
Cohesion: 0.11
Nodes (39): mark(), clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline() (+31 more)

### Community 43 - "consultant/profile.tsx"
Cohesion: 0.14
Nodes (26): errorText(), money(), net(), percent(), year, consultantRole(), DeskMax(), FeeSheet() (+18 more)

### Community 44 - "Button"
Cohesion: 0.05
Nodes (90): Authed, ConsultNote(), FarmNote, Local, PondBiometry(), load(), ReportForm(), Access (+82 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.13
Nodes (15): { chromium }, devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript (+7 more)

### Community 49 - "ui/package.json"
Cohesion: 0.05
Nodes (55): description, devDependencies, expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@0.4.1, @expo/ui@~58.0.28, phosphor-react-native@3.0.6 (+47 more)

### Community 52 - "ref_react_native"
Cohesion: 0.10
Nodes (34): ColorName, colors, radius, shadows, size, space, type, usage (+26 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "owner-pond.tsx"
Cohesion: 0.12
Nodes (26): Correctable, Target, ago(), between(), methods, monthDay(), one(), OwnerPond() (+18 more)

### Community 56 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 57 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, @abziyar/tokens@workspace:*, expo-blur@~58.0.6, @expo-google-fonts/vazirmatn@^0.4.1, expo-haptics@~58.0.8, expo-linking@~58.0.17, expo-router@~58.0.31, expo-splash-screen@~58.0.14 (+12 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.07
Nodes (48): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+40 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (37): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+29 more)

### Community 60 - "subscription.controller.ts"
Cohesion: 0.10
Nodes (14): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+6 more)

### Community 61 - "sync/src/client.ts"
Cohesion: 0.14
Nodes (15): Authed, Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport (+7 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.09
Nodes (18): breaches, files, fs, path, root, rules, from, here (+10 more)

### Community 63 - "consultant/profile.tsx"
Cohesion: 0.05
Nodes (86): AdvisorEntry(), AdvisorRow(), farmRoleNames(), names, Me, useSession(), SignOutAction(), SignOutButton() (+78 more)

### Community 64 - "session.tsx"
Cohesion: 0.05
Nodes (37): Ctx, Session, SessionProvider(), State, Tokens, noteResponse(), api(), BUILD (+29 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "workspace.tsx"
Cohesion: 0.04
Nodes (115): addRecheck(), applyNoticeReceipt(), CriticalNotice, latestNotice(), nextRecheck(), openAlerts(), openNotice(), pendingNotices() (+107 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "RequestForm"
Cohesion: 0.22
Nodes (11): ConsultantCard(), Directory(), errorMessage(), Footer(), money(), pondChip(), Profile(), watch() (+3 more)

### Community 70 - "SyncOp"
Cohesion: 0.22
Nodes (4): OpOutcome, SyncService, OpResult, SyncOp

### Community 72 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 73 - "faDigits"
Cohesion: 0.04
Nodes (87): PageSkeleton(), EarningsPage(), Item, monthName(), period(), status(), tracking(), Alert (+79 more)

### Community 75 - "meal-round.tsx"
Cohesion: 0.06
Nodes (72): OpenLoans(), InventoryData, deliver(), Meal, MealRound(), historyOf(), itemName(), openFeed() (+64 more)

### Community 76 - "view.test.ts"
Cohesion: 0.14
Nodes (15): Refused, Morning rounds, Push: `POST /sync/push`, OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord (+7 more)

### Community 78 - "admin.tsx"
Cohesion: 0.24
Nodes (8): More, MORE, MORE_PAGES, Tab, tabs, Frame, InfoLine(), InfoIcon

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 82 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, db:migrate, design:check, design:gate, dev:api, dev:mobile, lint, test (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.10
Nodes (22): assert, { chromium, webkit }, { once }, run(), pinClock(), assert, { chromium, webkit }, fs (+14 more)

### Community 86 - "dependencies"
Cohesion: 0.40
Nodes (5): dependencies, @abziyar/tokens@workspace:*, @samasante/liquid-glass@0.1.1, @abziyar/tokens, @samasante/liquid-glass

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "preview.mjs"
Cohesion: 0.28
Nodes (7): acct, acctCard(), here, inner(), list, sym, use()

### Community 91 - ".close"
Cohesion: 0.19
Nodes (3): DayCloseController, report(), scope()

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "component-motion.check.cjs"
Cohesion: 0.29
Nodes (7): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }

### Community 96 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 97 - "ref_node_assert"
Cohesion: 0.18
Nodes (12): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound(), assert (+4 more)

### Community 99 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (30): FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft, DropCard() (+22 more)

### Community 101 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (79): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+71 more)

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

### Community 112 - "correctable"
Cohesion: 0.67
Nodes (3): correctable(), useHistory(), target()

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
Cohesion: 0.07
Nodes (52): { chromium }, [width, n], addDays(), ArrivalForm(), between(), cache, clock(), dateLabel() (+44 more)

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
Nodes (21): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), hasNativeSegmented, NativeSegmented() (+13 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 160 - "ui/src/index.ts"
Cohesion: 0.07
Nodes (49): InputCell(), ActionTileItem, ButtonKind, ButtonProps, ButtonSize, Disclosure(), GlassButtonProps, cleanNumberInput() (+41 more)

### Community 163 - "url.ts"
Cohesion: 0.11
Nodes (39): Anywhere(), Destination, equal(), initialView, Marker, placeOf(), useWorkspaceNavigation(), View (+31 more)

### Community 171 - "mobile/package.json"
Cohesion: 0.10
Nodes (21): expo-localization@~58.0.5, expo-secure-store@~58.0.3, expo-status-bar@~58.0.5, react-native-gesture-handler@~3.3.0, react-native-svg@15.16.0, read-excel-file@^9.3.24, devDependencies, @types/react@~19.3.0 (+13 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1232 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **56 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `farm.tsx`, `Sheet`, `named.ts`, `ref_react`, `subscription.tsx`, `useAz`, `pond-charts.tsx`, `ui/src/index.ts`, `customers.tsx`, `AzText`, `thresholds.tsx`, `radius`, `cycle-reports.tsx`, `corrections.tsx`, `consultant/profile.tsx`, `Button`, `ref_react_native`, `owner-pond.tsx`, `consultant/profile.tsx`, `workspace.tsx`, `meal-round.tsx`, `consultant/profile.tsx`, `history-import.tsx`, `feed-loans.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.033047735618115054 - nodes in this community are weakly interconnected._
- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `SyncOp`, `feed-sheet.ts`, `CycleReportsController`, `schema.ts`, `.set`, `.set`, `.approveHeld`, `.record`, `FeedLoansController`, `client.test.ts`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.04559399132550513 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `useAz` to `owner.tsx`, `Blur.web.tsx`, `farm.tsx`, `Sheet`, `named.ts`, `NumberField.tsx`, `ref_react`, `subscription.tsx`, `screens/verify.tsx`, `pond-charts.tsx`, `ui/src/index.ts`, `customers.tsx`, `AzText`, `thresholds.tsx`, `radius`, `cycle-reports.tsx`, `corrections.tsx`, `consultant/profile.tsx`, `Button`, `ref_react_native`, `consultant/profile.tsx`, `workspace.tsx`, `_layout.tsx`, `faDigits`, `meal-round.tsx`, `admin.tsx`, `main.tsx`, `consultant/profile.tsx`, `history-import.tsx`, `feed-loans.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0357212191807416 - nodes in this community are weakly interconnected._