# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 457 files · ~590,657 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3856 nodes · 13590 edges · 159 communities (106 shown, 53 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 127 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `447c57b3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- Blur.web.tsx
- farm.tsx
- feed-sheet.ts
- owner-home.tsx
- onboarding.tsx
- schema.ts
- sync/src/index.ts
- named.ts
- newId
- notifications.tsx
- api/package.json
- design-reference.check.cjs
- meal-round.tsx
- AzText.tsx
- AuthService
- client.test.ts
- DeskTable
- restore-drill.e2e.test.ts
- AdminController
- Sheet.tsx
- .add
- session.tsx
- ErrorUtilsLike
- ThresholdsController
- material.check.cjs
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- write
- thresholds.tsx
- radius
- cycle-reports.tsx
- expo
- corrections.tsx
- OxygenAlertsController
- client-errors.controller.ts
- faDigits
- pond-directory.tsx
- devDependencies
- Props
- check
- playwright
- peerDependencies
- SheetBarButton.ios.tsx
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- owner-pond.tsx
- advisor-fixture.cjs
- dependencies
- advisor.controller.ts
- entities.ts
- subscription.controller.ts
- client.test.ts
- ref_node_fs
- consultant/profile.tsx
- error-queue.test.ts
- tokens/src/index.ts
- .upload
- workspace.tsx
- tokens/package.json
- @expo/ui
- Tx
- ref_expo_ui
- _layout.tsx
- owner-staff.tsx
- @abziyar/sync@workspace:*
- MealRound
- view.test.ts
- @abziyar/tokens@workspace:*
- @expo-google-fonts/vazirmatn
- .record
- expo-crypto
- main.tsx
- phosphor-react-native
- sync/package.json
- morning-round.check.cjs
- theme-choice.tsx
- ui/package.json
- KavenegarSmsSender
- .invite
- compilerOptions
- react-native
- .close
- expo-image-picker
- domain/package.json
- react-native-svg
- .summary
- expo-splash-screen
- ref_node_assert
- Props
- expo-blur@~58.0.6
- consultant/profile.tsx
- expo-status-bar@~58.0.5
- history-import.tsx
- react-native-gesture-handler@~3.3.0
- tasks
- expo-glass-effect@~58.0.5
- CycleReportsController
- compilerOptions
- react-native-safe-area-context@~5.11.1
- token-store.web.ts
- mobile/tsconfig.json
- expo-symbols@~58.0.5
- pond-entry.tsx
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- react-native-svg@15.16.0
- gallery/tsconfig.json
- scripts
- inventory.tsx
- react-native-worklets@0.13.0
- react-native-screens@~4.30.1
- metro.config.js
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- Run locally
- @abziyar/ui@workspace:*
- @expo-google-fonts/vazirmatn@^0.4.1
- react-native-web.d.ts
- expo-haptics
- expo-image
- expo-linking@~58.0.17
- expo-localization@~58.0.5
- ref_react
- expo-system-ui@~58.0.7
- typed.test.ts
- phosphor-react-native@3.0.6
- react-dom@19.3.0
- Abziyar icon set — drawing spec (v2, filled)
- .set
- react-native-web@~0.21.4
- read-excel-file
- ui/src/index.ts
- gen.sh
- url.ts
- load-fonts.web.ts
- env.d.ts
- pnpm-workspace.yaml
- mobile/package.json
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 302 edges
2. `faDigits()` - 280 edges
3. `useAz()` - 259 edges
4. `Button()` - 190 edges
5. `ListRow()` - 150 edges
6. `ListGroup()` - 146 edges
7. `AccessClaims` - 139 edges
8. `InlineWarning()` - 133 edges
9. `Auth` - 131 edges
10. `withUser()` - 125 edges

## Surprising Connections (you probably didn't know these)
- `Records` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `LocalStore`  [INFERRED]
  docs/sync.md → packages/sync/src/client.ts
- `The phone` --references--> `viewRecords()`  [INFERRED]
  docs/sync.md → packages/sync/src/view.ts
- `The phone` --references--> `InvalidRecord`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts
- `The phone` --references--> `createOp()`  [INFERRED]
  docs/sync.md → apps/mobile/src/sync/record.ts

## Import Cycles
- 2-file cycle: `apps/mobile/src/morning/account.tsx -> apps/mobile/src/morning/profile.tsx -> apps/mobile/src/morning/account.tsx`

## Communities (159 total, 53 thin omitted)

### Community 0 - "Db"
Cohesion: 0.03
Nodes (92): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+84 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (14): Auth, AccessClaims, AdminController, ConsultantController, mask(), ConsultantsController, consultantSql(), rank() (+6 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (73): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), app, config, ClientErrorNotice (+65 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (75): Accuracy, change(), clockFa(), CONFIDENCE, dayName(), dm(), fmt(), Horizon (+67 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (55): addMonths(), answerBy(), clock, Consultant, ConsultantsPage(), act(), cancel(), end() (+47 more)

### Community 5 - "Blur.web.tsx"
Cohesion: 0.15
Nodes (11): Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode(), Target (+3 more)

### Community 6 - "farm.tsx"
Cohesion: 0.06
Nodes (72): Consultant(), Tab, tabs(), clock, ConsultantData, daysLeft(), dm, dmClock() (+64 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (16): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+8 more)

### Community 8 - "owner-home.tsx"
Cohesion: 0.07
Nodes (34): useWarmInventory(), Consultants, fromRow(), OwnerDetail, Report, targetFromReport(), and(), OwnerDaySummary() (+26 more)

### Community 9 - "onboarding.tsx"
Cohesion: 0.11
Nodes (18): Aurora(), Blob, Pool(), useDrift(), askNotifications(), Dots(), Illustration(), Intro() (+10 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (64): planTargets(), Model, correction, FIELDS, Kind, kinds, report, SyncTable (+56 more)

### Community 11 - "sync/src/index.ts"
Cohesion: 0.18
Nodes (7): Props, Authed, DayPond, DayReport, DayRow, DayTask, expo-constants

### Community 12 - "named.ts"
Cohesion: 0.07
Nodes (52): Authed, ConsultNote(), FarmNote, destinationTitle, Phone(), Pond(), ReviewDialog(), Round() (+44 more)

### Community 13 - "newId"
Cohesion: 0.20
Nodes (16): save(), fromAny(), pick(), WaybillInput(), choose(), farmClock(), measuredAt(), capture() (+8 more)

### Community 14 - "notifications.tsx"
Cohesion: 0.12
Nodes (22): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+14 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.07
Nodes (38): assessAcceptance(), motionCases, assert, verifyAuthentication(), assessBoards(), comparePixels(), readVisibleValues(), blocksBelow() (+30 more)

### Community 17 - "meal-round.tsx"
Cohesion: 0.07
Nodes (40): InventoryData, Meal, prefix(), reasons, Row, Send, applyNoticeReceipt(), pendingNotices() (+32 more)

### Community 18 - "AzText.tsx"
Cohesion: 0.13
Nodes (25): ColorName, radius, size, CaretDownIcon, CaretUpDownIcon, MagnifyingGlassIcon, XCircleIcon, useFullCap() (+17 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "client.test.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 21 - "DeskTable"
Cohesion: 0.11
Nodes (29): DeskTable(), Alert, AlertHistory(), again(), figures(), hours(), limit(), name() (+21 more)

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "AdminController"
Cohesion: 0.19
Nodes (12): QueueItem, queueItems(), clock(), name(), span(), reasonOf(), reasons, refused() (+4 more)

### Community 24 - "Sheet.tsx"
Cohesion: 0.13
Nodes (20): Wheel(), MenuRow(), Stepper(), Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton (+12 more)

### Community 26 - "session.tsx"
Cohesion: 0.06
Nodes (50): schema, Verify(), Ctx, Session, SessionProvider(), State, Tokens, AuthFrame() (+42 more)

### Community 29 - "material.check.cjs"
Cohesion: 0.53
Nodes (5): assert, { chromium, webkit }, run(), surfaceStyles(), verifyOpaque()

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.13
Nodes (25): population(), estimates(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr() (+17 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.15
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "Sheet"
Cohesion: 0.05
Nodes (93): AdvisersPage(), docs(), area(), CustomerPhone(), CustomersPage(), ponds(), depth(), digits() (+85 more)

### Community 34 - "SqliteStore"
Cohesion: 0.08
Nodes (21): expo-sqlite@~58.0.17, localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore() (+13 more)

### Community 35 - "write"
Cohesion: 0.06
Nodes (57): choose(), submit(), deliver(), useMealReceipts(), check(), queueWaybill(), sendWaybills(), Waybill (+49 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.13
Nodes (26): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+18 more)

### Community 37 - "radius"
Cohesion: 0.15
Nodes (20): WarningIcon, DESKTOP_MIN, RAIL_MIN, EdgeFade(), hex(), homeIndicatorBand(), mix(), PhoneBarShown (+12 more)

### Community 38 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (29): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+21 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "corrections.tsx"
Cohesion: 0.07
Nodes (52): clockAt(), Correctable, correctable(), CorrectionForm(), save(), start(), dayMonth(), dayWord() (+44 more)

### Community 43 - "faDigits"
Cohesion: 0.08
Nodes (48): follow(), num(), head(), MaxSheet(), ArrivalForm(), Local, PondBiometry(), chunk() (+40 more)

### Community 44 - "pond-directory.tsx"
Cohesion: 0.06
Nodes (74): save(), addRecheck(), CriticalNotice, latestNotice(), nextRecheck(), openNotice(), RECHECK_MINUTES, updateNotice() (+66 more)

### Community 45 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.07
Nodes (27): { chromium }, { chromium }, [width, n], devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines (+19 more)

### Community 49 - "peerDependencies"
Cohesion: 0.12
Nodes (16): expo-blur@~58.0.6, expo-font@~58.0.12, expo-glass-effect@~58.0.5, react@19.3.0, react-native-safe-area-context@~5.11.1, expo-blur, expo-font, expo-glass-effect (+8 more)

### Community 52 - "ui/src/index.ts"
Cohesion: 0.09
Nodes (30): shadows, Palette, ThemeName, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps (+22 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "owner-pond.tsx"
Cohesion: 0.08
Nodes (40): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+32 more)

### Community 56 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 57 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, expo-constants@~58.0.16, expo-device@~58.0.5, expo-file-system@~58.0.16, expo-notifications@~58.1.11, expo-router@~58.0.31, expo-secure-store@~58.0.3, expo-web-browser@~58.0.8 (+9 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (57): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+49 more)

### Community 59 - "entities.ts"
Cohesion: 0.05
Nodes (36): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+28 more)

### Community 60 - "subscription.controller.ts"
Cohesion: 0.10
Nodes (15): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+7 more)

### Community 61 - "client.test.ts"
Cohesion: 0.08
Nodes (23): clonePhone(), Entry, LocalRecord, LocalStore, MemoryStore, syncFarm(), SyncReport, FakeServer (+15 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.06
Nodes (32): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, breaches (+24 more)

### Community 63 - "consultant/profile.tsx"
Cohesion: 0.06
Nodes (68): Admin(), More, MORE, MORE_PAGES, Tab, tabs, Anywhere(), farmRoleNames() (+60 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.14
Nodes (10): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+2 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "workspace.tsx"
Cohesion: 0.06
Nodes (54): AdvisorEntry(), AdvisorRow(), useWarmRead(), top(), header(), openAlerts(), ClosedDay(), DayCloseScreen() (+46 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "@expo/ui"
Cohesion: 0.67
Nodes (3): @expo/ui@~58.0.28, @expo/ui, @expo/ui@*

### Community 70 - "Tx"
Cohesion: 0.09
Nodes (7): SyncController, OpOutcome, reasonFor(), SyncService, Tx, parseOpData(), RejectReason

### Community 72 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 73 - "owner-staff.tsx"
Cohesion: 0.14
Nodes (28): PageSkeleton(), amount(), dated(), Held, kind(), one(), people(), pondName() (+20 more)

### Community 75 - "MealRound"
Cohesion: 0.22
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+9 more)

### Community 76 - "view.test.ts"
Cohesion: 0.27
Nodes (7): Morning rounds, Push: `POST /sync/push`, applied(), create(), del(), opId(), update()

### Community 78 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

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
Nodes (22): assert, { chromium, webkit }, { once }, run(), pinClock(), assert, { chromium, webkit }, fs (+14 more)

### Community 85 - "theme-choice.tsx"
Cohesion: 0.10
Nodes (22): Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+14 more)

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

### Community 93 - "domain/package.json"
Cohesion: 0.17
Nodes (12): devDependencies, vitest@^5.1.0, vitest, main, name, private, scripts, test (+4 more)

### Community 94 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 97 - "ref_node_assert"
Cohesion: 0.29
Nodes (7): assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert, captureSubmittedRound()

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (31): mark(), FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft (+23 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (81): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+73 more)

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

### Community 112 - "pond-entry.tsx"
Cohesion: 0.12
Nodes (25): signalFeedback(), Form, inspect(), reading(), Row, clockLabel(), FieldRow(), mealDrafts (+17 more)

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

### Community 120 - "inventory.tsx"
Cohesion: 0.06
Nodes (74): Detail(), DOC, kind(), proposed(), sent(), Tab, topics(), UserMenu() (+66 more)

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
Cohesion: 0.09
Nodes (27): Props, styles, Feedback, noBrowserOutline, Props, RouteTransition(), duration, easing (+19 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 160 - "ui/src/index.ts"
Cohesion: 0.07
Nodes (41): Disclosure(), cleanNumberInput(), DECIMAL, THOUSANDS, Glyph, glyphs, IconName, glyphIcon() (+33 more)

### Community 163 - "url.ts"
Cohesion: 0.13
Nodes (37): equal(), initialView, Marker, placeOf(), useWorkspaceNavigation(), View, viewOf(), adminPages (+29 more)

### Community 171 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): @abziyar/domain@workspace:*, expo-font@~58.0.12, @expo/ui@~58.0.28, react@19.3.0, react-native@0.88.1, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1188 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `Db`, `.upload`, `restore-drill.e2e.test.ts`, `Tx`, `CycleReportsController`, `schema.ts`, `.set`, `.record`, `FeedLoansController`, `client.test.ts`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.03486024844720497 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `farm.tsx`, `owner-home.tsx`, `sync/src/index.ts`, `named.ts`, `newId`, `notifications.tsx`, `meal-round.tsx`, `AzText.tsx`, `ref_react`, `DeskTable`, `AdminController`, `Sheet.tsx`, `ui/src/index.ts`, `Sheet`, `write`, `thresholds.tsx`, `cycle-reports.tsx`, `corrections.tsx`, `pond-directory.tsx`, `owner-pond.tsx`, `consultant/profile.tsx`, `workspace.tsx`, `owner-staff.tsx`, `MealRound`, `consultant/profile.tsx`, `history-import.tsx`, `pond-entry.tsx`, `inventory.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.03928866832092639 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `.upload`, `Tx`, `schema.ts`, `.set`, `.record`, `AuthService`, `FeedLoansController`, `client.test.ts`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.03750327825858904 - nodes in this community are weakly interconnected._