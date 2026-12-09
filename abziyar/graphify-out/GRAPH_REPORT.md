# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 450 files · ~585,137 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3814 nodes · 13238 edges · 173 communities (120 shown, 53 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 127 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7623ab32`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Db
- AccessClaims
- restore-drill.e2e.test.ts
- owner.tsx
- consultants.tsx
- morning/profile.tsx
- farm.tsx
- feed-sheet.ts
- AlertHistory
- .farm
- schema.ts
- subscription.tsx
- ThemeProvider.tsx
- notes.tsx
- customers.tsx
- api/package.json
- design-reference.check.cjs
- meal-round.tsx
- corrections.controller.ts
- AuthService
- syncFarm
- history.controller.ts
- testing.ts
- admin.controller.ts
- TabBar.tsx
- .add
- screens/verify.tsx
- daily-records.tsx
- .set
- expo-notifications
- db/package.json
- population.ts
- morning-preview.cjs
- Sheet
- SqliteStore
- inventory.tsx
- thresholds.tsx
- notifications.tsx
- owner-staff.tsx
- expo
- owner-pond.tsx
- sync-status.tsx
- .report
- session.tsx
- advisor.ts
- dependencies
- DailyRecords
- check
- playwright
- rollback.test.ts
- SheetBarButton.ios.tsx
- FeedLoansController
- ui/src/index.ts
- motion.check.cjs
- sync.check.cjs
- cycle-reports.tsx
- expo-glass-effect
- mobile/package.json
- advisor.controller.ts
- entities.ts
- @expo-google-fonts/vazirmatn
- client.test.ts
- ref_node_fs
- owner-home.tsx
- error-queue.test.ts
- tokens/src/index.ts
- phosphor-react-native
- MorningWorkspace
- tokens/package.json
- NotesController
- Tx
- faDigits
- react-native-safe-area-context
- @abziyar/domain@workspace:*
- cycle-forms.tsx
- MealRound
- view.test.ts
- @abziyar/sync@workspace:*
- react-native-svg
- .record
- record.ts
- main.tsx
- AlertHistoryController
- sync/package.json
- morning-round.check.cjs
- named.ts
- devDependencies
- KavenegarSmsSender
- .invite
- compilerOptions
- Button
- .close
- ui/package.json
- domain/package.json
- peerDependencies
- .summary
- MemoryStore
- ref_node_assert
- Props
- @abziyar/tokens@workspace:*
- consultant/profile.tsx
- advisor-fixture.cjs
- history-import.tsx
- corrections.tsx
- tasks
- expo-file-system
- CycleReportsController
- compilerOptions
- @abziyar/ui@workspace:*
- token-store.web.ts
- mobile/tsconfig.json
- AzText
- PondEntry
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- material.check.cjs
- gallery/tsconfig.json
- scripts
- feed-loans.tsx
- expo-image
- sqlite-store.ts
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
- expo-crypto
- expo-secure-store
- _layout.tsx
- NotificationsController
- expo-splash-screen
- workspace.tsx
- react-native-web.d.ts
- expo-system-ui@~58.0.7
- OxygenAlertsController
- expo-symbols@~58.0.5
- phosphor-react-native@3.0.6
- ref_react
- pond-charts.tsx
- react@19.3.0
- typed.test.ts
- SectionHeader
- react-native-gesture-handler@~3.3.0
- Abziyar icon set — drawing spec (v2, filled)
- .set
- react-native-web@~0.21.4
- day-close.ts
- fontFamily.ts
- @tanstack/react-query
- gen.sh
- @expo-google-fonts/vazirmatn@^0.4.1
- env.d.ts
- pnpm-workspace.yaml
- expo-image-picker
- @expo/ui@~58.0.28
- expo-web-browser@~58.0.8
- react-native-reanimated@4.7.1
- react-native@0.88.1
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

## Communities (173 total, 53 thin omitted)

### Community 0 - "Db"
Cohesion: 0.04
Nodes (76): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+68 more)

### Community 1 - "AccessClaims"
Cohesion: 0.05
Nodes (12): Auth, AccessClaims, AdminController, planTargets(), ConsultantController, mask(), ConsultantsController, consultantSql() (+4 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.03
Nodes (74): AppModule, DevSmsSender, SMS, SupportAlert, loadConfig(), schema, app, config (+66 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (69): Accuracy, change(), CONFIDENCE, dayName(), dm(), fmt(), Horizon, horizonAt() (+61 more)

### Community 4 - "consultants.tsx"
Cohesion: 0.06
Nodes (58): addMonths(), answerBy(), clock, Consultant, ConsultantCard(), ConsultantsPage(), act(), cancel() (+50 more)

### Community 5 - "morning/profile.tsx"
Cohesion: 0.06
Nodes (66): Admin(), More, MORE, Tab, tabs, AdvisorEntry(), AdvisorRow(), farmRoleNames() (+58 more)

### Community 6 - "farm.tsx"
Cohesion: 0.06
Nodes (85): Consultant(), Tab, tabs(), clock, daysLeft(), dm, dmClock(), Earnings (+77 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.13
Nodes (22): FeedSheet, Input, loadFeedSheet(), removedOn(), weightOn(), sheetTargets(), div(), farmHarvest() (+14 more)

### Community 8 - "AlertHistory"
Cohesion: 0.23
Nodes (12): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+4 more)

### Community 9 - ".farm"
Cohesion: 0.17
Nodes (4): actionTitle(), AdvisorController, ConsultAdvisorController, Tx

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (58): Model, reasonFor(), SyncTable, pgConstraint(), pgErrorCode(), accounts, advisorForecasts, advisorPlans (+50 more)

### Community 11 - "subscription.tsx"
Cohesion: 0.15
Nodes (23): Authed, ConsultNote(), FarmNote, DropCard(), Section(), Rows(), Bill, BillPond (+15 more)

### Community 12 - "ThemeProvider.tsx"
Cohesion: 0.08
Nodes (43): ColorName, colors, radius, shadows, space, type, usage, zIndex (+35 more)

### Community 13 - "notes.tsx"
Cohesion: 0.09
Nodes (31): fromAny(), pick(), WaybillInput(), choose(), farmClock(), measuredAt(), capture(), fromFile() (+23 more)

### Community 14 - "customers.tsx"
Cohesion: 0.13
Nodes (22): area(), CustomerPhone(), CustomersPage(), depth(), digits(), Draft, e164(), EMPTY (+14 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.08
Nodes (36): assessAcceptance(), motionCases, assessBoards(), comparePixels(), readVisibleValues(), blocksBelow(), clip(), covered() (+28 more)

### Community 17 - "meal-round.tsx"
Cohesion: 0.06
Nodes (49): choose(), deliver(), Meal, prefix(), reasons, Row, Send, useMealReceipts() (+41 more)

### Community 18 - "corrections.controller.ts"
Cohesion: 0.13
Nodes (10): correction, CorrectionsController, FIELDS, Kind, kinds, numbers(), report, TABLES (+2 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 21 - "history.controller.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 22 - "testing.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 23 - "admin.controller.ts"
Cohesion: 0.06
Nodes (29): Account, customer, decision, Farm, fmt, look, median(), mobile (+21 more)

### Community 24 - "TabBar.tsx"
Cohesion: 0.08
Nodes (30): size, hex(), homeIndicatorBand(), mix(), PhoneBarShown, statusBand(), useFooterBottom(), hoverFade (+22 more)

### Community 26 - "screens/verify.tsx"
Cohesion: 0.09
Nodes (26): Verify(), Aurora(), Blob, Pool(), useDrift(), AuthFrame(), RememberBrowser(), Ripple() (+18 more)

### Community 27 - "daily-records.tsx"
Cohesion: 0.07
Nodes (25): Local, Props, Filter, labels, Local, names, RecordData, seenRows (+17 more)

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
Cohesion: 0.07
Nodes (83): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+75 more)

### Community 35 - "inventory.tsx"
Cohesion: 0.14
Nodes (24): asDate(), clock(), coverage(), Entry, grouped(), Inventory(), low(), submit() (+16 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (29): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+21 more)

### Community 37 - "notifications.tsx"
Cohesion: 0.12
Nodes (24): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+16 more)

### Community 38 - "owner-staff.tsx"
Cohesion: 0.26
Nodes (15): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+7 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "owner-pond.tsx"
Cohesion: 0.10
Nodes (27): Correctable, Target, ago(), between(), estimates(), methods, monthDay(), one() (+19 more)

### Community 41 - "sync-status.tsx"
Cohesion: 0.12
Nodes (20): receiptLabel(), PhoneCard(), QueueItem, queueItems(), clock(), name(), span(), reasonOf() (+12 more)

### Community 43 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

### Community 44 - "advisor.ts"
Cohesion: 0.13
Nodes (21): ADVISOR, avg(), clamp(), daysBetween(), feedRate(), ForecastPoint, Horizon, horizonDays() (+13 more)

### Community 45 - "dependencies"
Cohesion: 0.12
Nodes (17): dependencies, expo-blur@~58.0.6, expo-constants@~58.0.16, expo-font@~58.0.12, expo-glass-effect@~58.0.5, expo-localization@~58.0.5, expo-router@~58.0.31, react-dom@19.3.0 (+9 more)

### Community 46 - "DailyRecords"
Cohesion: 0.14
Nodes (13): correctable(), OwnerPill(), useHistory(), DailyRecords(), load(), reported(), reportOf(), setRows() (+5 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (22): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+14 more)

### Community 49 - "rollback.test.ts"
Cohesion: 0.48
Nodes (6): create(), current(), day, previous(), previousSurvival, uuid()

### Community 52 - "ui/src/index.ts"
Cohesion: 0.06
Nodes (51): ActionTile(), ActionTileItem, ActionTiles(), ButtonProps, Disclosure(), GlassButtonProps, DECIMAL, Glyph (+43 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "cycle-reports.tsx"
Cohesion: 0.18
Nodes (29): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+21 more)

### Community 56 - "expo-glass-effect"
Cohesion: 0.67
Nodes (3): expo-glass-effect@~58.0.5, expo-glass-effect, expo-glass-effect@*

### Community 57 - "mobile/package.json"
Cohesion: 0.11
Nodes (19): expo-device@~58.0.5, expo-haptics@~58.0.8, expo-status-bar@~58.0.5, react-native-safe-area-context@~5.11.1, react-native-screens@~4.30.1, devDependencies, @types/react@~19.3.0, typescript@~6.0.3 (+11 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.14
Nodes (25): horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf(), consultFarm(), ensurePlan(), FarmPonds (+17 more)

### Community 59 - "entities.ts"
Cohesion: 0.06
Nodes (33): biometryFields, createData, day, ENTITIES, entity, feedingFields, harvestFields, harvestKinds (+25 more)

### Community 60 - "@expo-google-fonts/vazirmatn"
Cohesion: 0.67
Nodes (3): @expo-google-fonts/vazirmatn@0.4.1, @expo-google-fonts/vazirmatn, @expo-google-fonts/vazirmatn@*

### Community 61 - "client.test.ts"
Cohesion: 0.15
Nodes (13): Entry, LocalRecord, SyncReport, FakeServer, op(), uuid(), Transport, Change (+5 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.07
Nodes (26): assert, { chromium, webkit }, fs, main(), measure(), path, { pathToFileURL }, from (+18 more)

### Community 63 - "owner-home.tsx"
Cohesion: 0.10
Nodes (28): useSession(), useWarmRead(), useWarmInventory(), Consultants, useReports(), and(), OwnerDaySummary(), label() (+20 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.10
Nodes (17): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+9 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 66 - "phosphor-react-native"
Cohesion: 0.67
Nodes (3): phosphor-react-native@3.0.6, phosphor-react-native, phosphor-react-native@^3.0.6

### Community 67 - "MorningWorkspace"
Cohesion: 0.09
Nodes (36): addRecheck(), CriticalNotice, latestNotice(), openAlerts(), openNotice(), RECHECK_MINUTES, updateNotice(), signalFeedback() (+28 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 70 - "Tx"
Cohesion: 0.08
Nodes (13): SyncController, OpOutcome, SyncService, Tx, OpResult, parseOpData(), protocolSupported(), pushRequest (+5 more)

### Community 71 - "faDigits"
Cohesion: 0.08
Nodes (35): ponds(), clockFa(), follow(), historyOf(), PondBiometry(), load(), ReportForm(), names() (+27 more)

### Community 72 - "react-native-safe-area-context"
Cohesion: 0.67
Nodes (3): react-native-safe-area-context@~5.11.1, react-native-safe-area-context, react-native-safe-area-context@*

### Community 74 - "cycle-forms.tsx"
Cohesion: 0.09
Nodes (52): nextRecheck(), Access, cell(), DateField(), dateLabel(), decimal(), EditRow(), EmptyPond() (+44 more)

### Community 75 - "MealRound"
Cohesion: 0.23
Nodes (17): MealRound(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready(), reviewItemName() (+9 more)

### Community 76 - "view.test.ts"
Cohesion: 0.27
Nodes (7): Morning rounds, Push: `POST /sync/push`, applied(), create(), del(), opId(), update()

### Community 78 - "react-native-svg"
Cohesion: 0.67
Nodes (3): react-native-svg@15.16.0, react-native-svg, react-native-svg@*

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "record.ts"
Cohesion: 0.16
Nodes (18): save(), save(), save(), checked(), createOp(), deleteOp(), InvalidRecord, newId() (+10 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.11
Nodes (19): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+11 more)

### Community 85 - "named.ts"
Cohesion: 0.07
Nodes (45): Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle(), Tile() (+37 more)

### Community 86 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5, @types/react@~19.3.0, typescript@~6.0.3, @vitejs/plugin-react@^6.3.0, vitest@^5.1.0 (+7 more)

### Community 89 - "compilerOptions"
Cohesion: 0.14
Nodes (14): compilerOptions, allowImportingTsExtensions, esModuleInterop, isolatedModules, jsx, lib, module, moduleResolution (+6 more)

### Community 90 - "Button"
Cohesion: 0.22
Nodes (20): head(), PhotoPicker(), Picker(), Phone(), Pond(), ReviewDialog(), Round(), RoundAsk() (+12 more)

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
Cohesion: 0.21
Nodes (9): assert, verifyAuthentication(), assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert (+1 more)

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (26): ConsultantData, wdm, digits(), DOCS, docState(), Draft, EMPTY, ibanOf() (+18 more)

### Community 101 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (83): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+75 more)

### Community 103 - "corrections.tsx"
Cohesion: 0.12
Nodes (36): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+28 more)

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

### Community 111 - "AzText"
Cohesion: 0.09
Nodes (31): Wheel(), FRAME, INSETS, Avatar(), CaretDownIcon, CaretUpDownIcon, MinusIcon, FieldFrame() (+23 more)

### Community 112 - "PondEntry"
Cohesion: 0.11
Nodes (32): importDraft(), object(), reasons, text(), BIOMETRY_DUE_DAYS, Confirmation, emptyForm(), Field (+24 more)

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

### Community 120 - "feed-loans.tsx"
Cohesion: 0.10
Nodes (38): sign(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+30 more)

### Community 122 - "sqlite-store.ts"
Cohesion: 0.29
Nodes (7): OutboxStatus, Entity, syncOp, QueuedOp, ServerRecord, ViewRecord, viewRecords()

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "sync-provider.tsx"
Cohesion: 0.11
Nodes (11): expo-sqlite@~58.0.17, localDb(), MIGRATIONS, Refused, Ctx, FarmSyncStatus, localStore(), Sync (+3 more)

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

### Community 138 - "_layout.tsx"
Cohesion: 0.18
Nodes (9): RootLayout(), Routes(), webLayout(), WebRoute(), ThemeChoiceProvider(), setErrorRoute(), FormPageModal(), RouteTransition() (+1 more)

### Community 141 - "workspace.tsx"
Cohesion: 0.09
Nodes (29): PageSkeleton(), ClosedDay(), DayCloseScreen(), Destination, Feedback, askNotifications(), Dots(), Illustration() (+21 more)

### Community 148 - "ref_react"
Cohesion: 0.10
Nodes (17): Props, RouteTransition(), duration, easing, AnimatedPressable, Lift(), AnimatedSwitchTrack, SwitchProps (+9 more)

### Community 149 - "pond-charts.tsx"
Cohesion: 0.27
Nodes (13): Band, Pt, ScenarioChart(), TrendChart(), axisDates(), ChartCard(), CycleChart(), Day (+5 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.16
Nodes (13): here, render(), SOURCE, TARGET, contrast(), luminance(), over(), parseColor() (+5 more)

### Community 152 - "SectionHeader"
Cohesion: 0.14
Nodes (15): { chromium }, [width, n], chunk(), Day, dm(), FeedSheetPanel(), fed(), open() (+7 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 159 - "day-close.ts"
Cohesion: 0.33
Nodes (4): DayPond, DayReport, DayRow, DayTask

### Community 160 - "fontFamily.ts"
Cohesion: 0.47
Nodes (4): FONT_FAMILY, fontFamily(), FontWeight, typeface()

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1184 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **53 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `faDigits()` connect `faDigits` to `owner.tsx`, `consultants.tsx`, `morning/profile.tsx`, `farm.tsx`, `owner-review.tsx`, `AlertHistory`, `subscription.tsx`, `workspace.tsx`, `customers.tsx`, `notes.tsx`, `meal-round.tsx`, `ref_react`, `pond-charts.tsx`, `SectionHeader`, `TabBar.tsx`, `daily-records.tsx`, `Sheet`, `inventory.tsx`, `thresholds.tsx`, `notifications.tsx`, `owner-staff.tsx`, `owner-pond.tsx`, `sync-status.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `MorningWorkspace`, `cycle-forms.tsx`, `MealRound`, `named.ts`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `AzText`, `PondEntry`, `feed-loans.tsx`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.040555389072020775 - nodes in this community are weakly interconnected._
- **Why does `useAz()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `morning/profile.tsx`, `farm.tsx`, `AlertHistory`, `_layout.tsx`, `subscription.tsx`, `ThemeProvider.tsx`, `workspace.tsx`, `customers.tsx`, `notes.tsx`, `meal-round.tsx`, `ref_react`, `pond-charts.tsx`, `TabBar.tsx`, `screens/verify.tsx`, `daily-records.tsx`, `Sheet`, `inventory.tsx`, `thresholds.tsx`, `notifications.tsx`, `owner-staff.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `MorningWorkspace`, `faDigits`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `named.ts`, `Button`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `PondEntry`, `feed-loans.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.04694989106753813 - nodes in this community are weakly interconnected._
- **Why does `AzText()` connect `AzText` to `owner.tsx`, `consultants.tsx`, `morning/profile.tsx`, `farm.tsx`, `owner-review.tsx`, `AlertHistory`, `subscription.tsx`, `ThemeProvider.tsx`, `workspace.tsx`, `customers.tsx`, `notes.tsx`, `meal-round.tsx`, `ref_react`, `pond-charts.tsx`, `SectionHeader`, `TabBar.tsx`, `screens/verify.tsx`, `daily-records.tsx`, `Sheet`, `inventory.tsx`, `thresholds.tsx`, `notifications.tsx`, `owner-staff.tsx`, `owner-pond.tsx`, `sync-status.tsx`, `DailyRecords`, `ui/src/index.ts`, `cycle-reports.tsx`, `owner-home.tsx`, `MorningWorkspace`, `faDigits`, `cycle-forms.tsx`, `MealRound`, `main.tsx`, `named.ts`, `Button`, `consultant/profile.tsx`, `history-import.tsx`, `corrections.tsx`, `PondEntry`, `feed-loans.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `restore-drill.e2e.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.031383588781149 - nodes in this community are weakly interconnected._