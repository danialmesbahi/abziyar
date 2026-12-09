# Graph Report - abziyar  (2026-12-09)

## Corpus Check
- 464 files · ~592,471 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .woff2 1, .tsv 1)

## Summary
- 3959 nodes · 13400 edges · 159 communities (117 shown, 42 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 129 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb05638e`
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
- Button
- named.ts
- consultants.tsx
- createOp
- api/package.json
- design-reference.check.cjs
- MorningWorkspace
- NumberField.tsx
- AuthService
- client.test.ts
- subscription.tsx
- restore-drill.e2e.test.ts
- checkStorage
- MenuRow.tsx
- .add
- screens/verify.tsx
- RequestPage
- .set
- pond-entry.tsx
- db/package.json
- population.ts
- morning-preview.cjs
- NewCustomer
- entities.ts
- AzText
- thresholds.tsx
- TabBar.tsx
- cycle-reports.tsx
- expo
- corrections.tsx
- OxygenAlertsController
- client-errors.controller.ts
- consultant/profile.tsx
- Button
- notes.tsx
- Props
- check
- playwright
- ui/package.json
- ref_expo_ui
- FeedLoansController
- AzText
- motion.check.cjs
- sync.check.cjs
- owner-pond.tsx
- advisor-fixture.cjs
- dependencies
- advisor.controller.ts
- notifications.tsx
- subscription.controller.ts
- sync/src/index.ts
- ref_node_fs
- workspace.tsx
- error-queue.test.ts
- tokens/src/index.ts
- NotesController
- meal-round.tsx
- tokens/package.json
- RequestForm
- Tx
- Sheet.tsx
- _layout.tsx
- useSession
- @abziyar/sync@workspace:*
- ListRow
- view.test.ts
- peerDependencies
- sync-status.tsx
- .record
- MealRound
- main.tsx
- owner-staff.tsx
- sync/package.json
- morning-round.check.cjs
- session.tsx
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
- alert-history.tsx
- ref_node_assert
- Props
- contrast.ts
- consultant/profile.tsx
- feed-sheet.tsx
- history-import.tsx
- owner-review.tsx
- tasks
- normalizeIranMobile
- CycleReportsController
- compilerOptions
- Icon.tsx
- token-store.web.ts
- mobile/tsconfig.json
- expo-symbols@~58.0.5
- auth-frame.tsx
- scripts
- tsconfig.base.json
- DbModule
- usePhoneCaret
- NativeBarButton.ios.tsx
- gallery/tsconfig.json
- scripts
- feed-loans.tsx
- otp-input.tsx
- react-native-screens@~4.30.1
- metro.config.js
- material.check.cjs
- db/tsconfig.json
- tokens/tsconfig.json
- peerDependenciesMeta
- @abziyar/ui
- ui/tsconfig.json
- Sync
- Run locally
- @abziyar/tokens@workspace:*
- @expo-google-fonts/vazirmatn@^0.4.1
- expo-linking@~58.0.17
- expo-localization@~58.0.5
- @expo/ui@~58.0.28
- react-native@0.88.1
- react-native-svg@15.16.0
- react-native-web@~0.21.4
- react-native-web.d.ts
- react-native-reanimated@4.7.1
- expo-image
- ref_react
- typed.test.ts
- Abziyar icon set — drawing spec (v2, filled)
- .set
- useAz
- gen.sh
- url.ts
- env.d.ts
- pnpm-workspace.yaml
- mobile/package.json
- options.md

## God Nodes (most connected - your core abstractions)
1. `AzText()` - 272 edges
2. `faDigits()` - 251 edges
3. `useAz()` - 242 edges
4. `Button()` - 179 edges
5. `AccessClaims` - 139 edges
6. `ListRow()` - 131 edges
7. `Auth` - 131 edges
8. `ListGroup()` - 127 edges
9. `withUser()` - 125 edges
10. `InlineWarning()` - 115 edges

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

## Communities (159 total, 42 thin omitted)

### Community 0 - "Db"
Cohesion: 0.03
Nodes (100): MobileChange, MobileConfirm, Refresh, RequestCode, VerifyCode, AuthedRequest, AuthGuard, AuthModule (+92 more)

### Community 1 - "AccessClaims"
Cohesion: 0.04
Nodes (13): Auth, AccessClaims, AdminController, ConsultantController, mask(), ConsultantsController, consultantSql(), rank() (+5 more)

### Community 2 - "restore-drill.e2e.test.ts"
Cohesion: 0.04
Nodes (64): AppModule, DevSmsSender, loadConfig(), app, config, POND_MONTH_PRICE, ClientErrorNotice, http() (+56 more)

### Community 3 - "owner.tsx"
Cohesion: 0.07
Nodes (75): ponds(), Band, Pt, ScenarioChart(), TrendChart(), Accuracy, change(), clockFa() (+67 more)

### Community 4 - "ConsultantsPage"
Cohesion: 0.12
Nodes (14): Consultants, ConsultantsPage(), act(), cancel(), end(), openRequest(), pay(), push() (+6 more)

### Community 5 - "Blur.web.tsx"
Cohesion: 0.15
Nodes (11): Blur(), useGlassMode(), BlurProps, GlassMode, subscribe(), supported(), useGlassMode(), Target (+3 more)

### Community 6 - "farm.tsx"
Cohesion: 0.08
Nodes (63): clock, ConsultantData, daysLeft(), dm, dmClock(), Earnings, errorText(), isToday() (+55 more)

### Community 7 - "feed-sheet.ts"
Cohesion: 0.17
Nodes (16): div(), farmHarvest(), FEEDING_TABLE, feedingPercent(), feedSheet(), harvestedCount(), nextSuggestedKg(), num() (+8 more)

### Community 9 - "Sheet"
Cohesion: 0.06
Nodes (94): AdvisersPage(), Detail(), DOC, docs(), kind(), proposed(), sent(), Tab (+86 more)

### Community 10 - "schema.ts"
Cohesion: 0.05
Nodes (73): planTargets(), Model, population(), reasonFor(), SyncTable, createDb(), createFarmWithOwner(), mobileCanSignIn() (+65 more)

### Community 11 - "Button"
Cohesion: 0.08
Nodes (32): ChangeForm(), FeeSheet(), MaxSheet(), Decline(), ReportForm(), NotificationSettings(), on(), save() (+24 more)

### Community 12 - "named.ts"
Cohesion: 0.05
Nodes (59): Logo(), Ctx, Form, Mini(), OPTIONS, Pal, pop, ThemeToggle() (+51 more)

### Community 13 - "consultants.tsx"
Cohesion: 0.06
Nodes (15): addMonths(), Consultant, DEFAULT_SECTIONS, Draft, OPEN, ORDINAL, Page, Payment (+7 more)

### Community 14 - "createOp"
Cohesion: 0.15
Nodes (16): expo-crypto@~58.0.8, checked(), deleteOp(), InvalidRecord, newId(), updateOp(), useSync(), Change numbers (+8 more)

### Community 15 - "api/package.json"
Cohesion: 0.05
Nodes (47): dependencies, @abziyar/db@workspace:*, @abziyar/domain@workspace:*, @abziyar/sync@workspace:*, drizzle-orm@^0.45.4, jose@^6.2.17, @nestjs/common@^12.5.0, @nestjs/core@^12.5.0 (+39 more)

### Community 16 - "design-reference.check.cjs"
Cohesion: 0.08
Nodes (36): assessAcceptance(), motionCases, assessBoards(), comparePixels(), readVisibleValues(), blocksBelow(), clip(), covered() (+28 more)

### Community 17 - "MorningWorkspace"
Cohesion: 0.11
Nodes (29): useWarmRead(), addRecheck(), latestNotice(), openNotice(), updateNotice(), nextPond(), operation(), useOnboarding() (+21 more)

### Community 18 - "NumberField.tsx"
Cohesion: 0.16
Nodes (19): size, DECIMAL, THOUSANDS, CaretDownIcon, MagnifyingGlassIcon, XCircleIcon, useFullCap(), FieldBox() (+11 more)

### Community 19 - "AuthService"
Cohesion: 0.11
Nodes (6): AuthController, AuthService, fail(), newRefreshToken(), sha256(), AUTH

### Community 20 - "client.test.ts"
Cohesion: 0.12
Nodes (15): Counts, create, day, extra, fix, HistoryController, kg, parse() (+7 more)

### Community 21 - "subscription.tsx"
Cohesion: 0.16
Nodes (22): Authed, ConsultNote(), FarmNote, Rows(), Bill, BillPond, days(), dm() (+14 more)

### Community 22 - "restore-drill.e2e.test.ts"
Cohesion: 0.16
Nodes (10): setup(), vitest, ProvidedContext, bootstrap(), migrationsFolder, runMigrations(), createTestDatabase(), setup() (+2 more)

### Community 24 - "MenuRow.tsx"
Cohesion: 0.32
Nodes (8): CaretUpDownIcon, Box, MenuAnchor(), MenuOption, MenuPopup(), useMenuAnchor(), MenuField(), MenuRow()

### Community 26 - "screens/verify.tsx"
Cohesion: 0.14
Nodes (17): Verify(), AuthFrame(), OtpInput(), usePhoneCaret(), MobileChange(), request(), verify(), SignInScreen() (+9 more)

### Community 27 - "RequestPage"
Cohesion: 0.20
Nodes (14): answerBy(), clock, dm, dmy, hoursLeft(), labels(), pondLine(), Renewal() (+6 more)

### Community 29 - "pond-entry.tsx"
Cohesion: 0.11
Nodes (28): Feedback, signalFeedback(), inspect(), reading(), clockLabel(), FieldRow(), mealDrafts, mealKey() (+20 more)

### Community 30 - "db/package.json"
Cohesion: 0.07
Nodes (31): dependencies, drizzle-orm@^0.45.4, pg@^8.23.1, devDependencies, drizzle-kit@^0.31.11, tsx@^4.23.15, @types/node@^22.20.5, @types/pg@^8.23.1 (+23 more)

### Community 31 - "population.ts"
Cohesion: 0.14
Nodes (22): estimates(), Checking a screen against the final design, Working in this repo, baseCount(), Biometry, deadCount(), fcr(), Harvest (+14 more)

### Community 32 - "morning-preview.cjs"
Cohesion: 0.14
Nodes (23): adminFixture(), at(), ids(), seedAdmin(), tehranDay(), consultantFixture(), ids(), iso() (+15 more)

### Community 33 - "NewCustomer"
Cohesion: 0.24
Nodes (9): area(), depth(), digits(), e164(), ManySheet(), NewCustomer(), cancel(), create() (+1 more)

### Community 34 - "entities.ts"
Cohesion: 0.05
Nodes (39): localDb(), MIGRATIONS, Refused, SqliteStore, Ctx, FarmSyncStatus, localStore(), SyncProblem (+31 more)

### Community 35 - "AzText"
Cohesion: 0.05
Nodes (65): choose(), asDate(), clock(), coverage(), Entry, Inventory(), low(), submit() (+57 more)

### Community 36 - "thresholds.tsx"
Cohesion: 0.12
Nodes (27): Data, DeskThresholds(), commit(), current(), input(), key(), lastOf(), remove() (+19 more)

### Community 37 - "TabBar.tsx"
Cohesion: 0.14
Nodes (17): WarningIcon, hex(), homeIndicatorBand(), mix(), statusBand(), useFooterBottom(), hoverFade, lastAt (+9 more)

### Community 38 - "cycle-reports.tsx"
Cohesion: 0.19
Nodes (27): Authed, compare(), CycleReport(), CycleReports(), dm(), esc(), ExportSheet(), make() (+19 more)

### Community 39 - "expo"
Cohesion: 0.07
Nodes (29): backgroundColor, foregroundImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler, typedRoutes, expo (+21 more)

### Community 40 - "corrections.tsx"
Cohesion: 0.08
Nodes (45): clockAt(), CorrectionForm(), save(), start(), dayMonth(), dayWord(), deadline(), DeadlineRow() (+37 more)

### Community 43 - "consultant/profile.tsx"
Cohesion: 0.06
Nodes (35): Admin(), More, MORE, MORE_PAGES, Tab, tabs, mark(), SignOutAction() (+27 more)

### Community 44 - "Button"
Cohesion: 0.08
Nodes (57): Local, PondBiometry(), save(), Access, cell(), DateField(), dateLabel(), decimal() (+49 more)

### Community 45 - "notes.tsx"
Cohesion: 0.12
Nodes (27): useUploads(), choose(), save(), fromAny(), pick(), WaybillInput(), choose(), capture() (+19 more)

### Community 47 - "check"
Cohesion: 0.07
Nodes (27): env, runs-on, services, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 48 - "playwright"
Cohesion: 0.09
Nodes (23): devDependencies, playwright@1.58.2, turbo@^2.11.11, typescript@~6.0.3, engines, node, typescript, name (+15 more)

### Community 49 - "ui/package.json"
Cohesion: 0.08
Nodes (33): description, devDependencies, expo-font@~58.0.12, phosphor-react-native@3.0.6, react@19.3.0, react-dom@19.3.0, react-native-web@~0.21.4, @types/node@^22.20.5 (+25 more)

### Community 50 - "ref_expo_ui"
Cohesion: 0.20
Nodes (3): hasNativeSegmented, hasNativeStepper, hasNativeProgressBar

### Community 52 - "AzText"
Cohesion: 0.07
Nodes (56): ColorName, radius, ActionTile(), ActionTileItem, ActionTiles(), ButtonKind, ButtonProps, ButtonSize (+48 more)

### Community 53 - "motion.check.cjs"
Cohesion: 0.15
Nodes (21): at(), daysBefore(), useDesignFixtures(), additionalFlows(), opening(), assert, assertDuration(), bezierAt() (+13 more)

### Community 54 - "sync.check.cjs"
Cohesion: 0.09
Nodes (17): dist, { execSync }, fs, http, out, path, server, types (+9 more)

### Community 55 - "owner-pond.tsx"
Cohesion: 0.09
Nodes (36): axisDates(), ChartCard(), CycleChart(), Day, FeedChart(), NICE, OxygenChart(), runs() (+28 more)

### Community 56 - "advisor-fixture.cjs"
Cohesion: 0.36
Nodes (9): advisorFixture(), forecastOf(), ids(), iso(), over, pid(), plan, solutionsOf() (+1 more)

### Community 57 - "dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @abziyar/domain@workspace:*, @abziyar/ui@workspace:*, expo-constants@~58.0.16, expo-device@~58.0.5, expo-font@~58.0.12, expo-glass-effect@~58.0.5, expo-haptics@~58.0.8 (+21 more)

### Community 58 - "advisor.controller.ts"
Cohesion: 0.06
Nodes (55): actionTitle(), AdvisorController, ConsultAdvisorController, horizon(), LEVER_KEYS, LIMITS, overviewOf(), pondOf() (+47 more)

### Community 59 - "notifications.tsx"
Cohesion: 0.12
Nodes (24): changed(), clock(), dayHeader(), dayKey(), describe(), entityName, Group, groups (+16 more)

### Community 60 - "subscription.controller.ts"
Cohesion: 0.10
Nodes (14): ABZIYAR_ACCOUNT, Bill, BillPond, computeBills(), Cycle, iso(), key(), monthOf() (+6 more)

### Community 61 - "sync/src/index.ts"
Cohesion: 0.05
Nodes (45): clonePhone(), Authed, Entry, LocalRecord, LocalStore, MemoryStore, syncFarm(), SyncReport (+37 more)

### Community 62 - "ref_node_fs"
Cohesion: 0.09
Nodes (18): breaches, files, fs, path, root, rules, from, here (+10 more)

### Community 63 - "workspace.tsx"
Cohesion: 0.05
Nodes (32): Me, StockItem, tabs, AccountMenu(), Device, pendingCounts(), Support(), OwnerDetail (+24 more)

### Community 64 - "error-queue.test.ts"
Cohesion: 0.14
Nodes (10): flushErrorReports(), installErrorReporting(), reportError(), ERROR_QUEUE_LIMIT, ErrorQueueStore, ErrorReportQueue, ErrorSendResult, ids() (+2 more)

### Community 65 - "tokens/src/index.ts"
Cohesion: 0.12
Nodes (16): color(), colorMaps, colors, DESIGN_SYSTEM_VERSION, duration, fontFamily, Plain, radius (+8 more)

### Community 67 - "meal-round.tsx"
Cohesion: 0.06
Nodes (51): InventoryData, Meal, reasons, Row, Send, applyNoticeReceipt(), CriticalNotice, nextRecheck() (+43 more)

### Community 68 - "tokens/package.json"
Cohesion: 0.11
Nodes (19): description, devDependencies, @types/node@^22.20.5, vitest@^5.1.0, exports, ./typed, @types/node, vitest (+11 more)

### Community 69 - "RequestForm"
Cohesion: 0.22
Nodes (11): ConsultantCard(), Directory(), errorMessage(), Footer(), money(), pondChip(), Profile(), watch() (+3 more)

### Community 70 - "Tx"
Cohesion: 0.07
Nodes (7): ReviewController, SyncController, OpOutcome, SyncService, Tx, parseOpData(), RejectReason

### Community 71 - "Sheet.tsx"
Cohesion: 0.16
Nodes (15): hasNativeBarButton, NativeBarButton(), Frame(), SheetAction(), SheetPanel(), SheetProps, hasSheetBarButton, SheetBarButton() (+7 more)

### Community 72 - "_layout.tsx"
Cohesion: 0.14
Nodes (14): RootLayout(), Routes(), webLayout(), WebRoute(), Aurora(), Blob, Pool(), useDrift() (+6 more)

### Community 73 - "useSession"
Cohesion: 0.09
Nodes (26): useSession(), PageSkeleton(), correctable(), outboxKey(), useHistory(), useReportOutbox(), useReports(), DailyRecords() (+18 more)

### Community 75 - "ListRow"
Cohesion: 0.10
Nodes (44): AdvisorEntry(), AdvisorRow(), and(), ClosedDay(), DayCloseScreen(), names(), OwnerDaySummary(), label() (+36 more)

### Community 76 - "view.test.ts"
Cohesion: 0.24
Nodes (8): Morning rounds, Push: `POST /sync/push`, QueuedOp, applied(), create(), del(), opId(), update()

### Community 77 - "peerDependencies"
Cohesion: 0.09
Nodes (22): expo-blur@~58.0.6, expo-glass-effect@~58.0.5, @expo-google-fonts/vazirmatn@0.4.1, @expo/ui@~58.0.28, react-native@0.88.1, react-native-safe-area-context@~5.11.1, react-native-svg@15.16.0, expo-blur (+14 more)

### Community 78 - "sync-status.tsx"
Cohesion: 0.15
Nodes (16): receiptLabel(), PhoneCard(), QueueItem, queueItems(), clock(), name(), span(), reasonOf() (+8 more)

### Community 79 - ".record"
Cohesion: 0.17
Nodes (3): access(), InventoryController, stock()

### Community 80 - "MealRound"
Cohesion: 0.22
Nodes (17): MealRound(), historyOf(), itemName(), openFeed(), previous(), put(), readOnlyRow(), ready() (+9 more)

### Community 81 - "main.tsx"
Cohesion: 0.14
Nodes (10): App(), only, q, Fixture(), TurboModuleRegistry, SCREENS, Skeleton(), Toast() (+2 more)

### Community 82 - "owner-staff.tsx"
Cohesion: 0.25
Nodes (18): FarmTeam(), act(), refresh(), roles(), row(), subtitle(), waitingFor(), waitingText() (+10 more)

### Community 83 - "sync/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, vitest@^5.1.0, vitest, zod, main, name (+7 more)

### Community 84 - "morning-round.check.cjs"
Cohesion: 0.08
Nodes (26): assert, { chromium, webkit }, { once }, run(), { chromium }, pinClock(), assert, { chromium, webkit } (+18 more)

### Community 85 - "session.tsx"
Cohesion: 0.27
Nodes (11): Ctx, Session, SessionProvider(), State, Tokens, createServerReads(), clearSession(), loadProfile() (+3 more)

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

### Community 96 - "alert-history.tsx"
Cohesion: 0.24
Nodes (11): Alert, AlertHistory(), again(), figures(), hours(), limit(), name(), title() (+3 more)

### Community 97 - "ref_node_assert"
Cohesion: 0.21
Nodes (9): assert, verifyAuthentication(), assert, captureDayAndMeasurements(), captureQueuedLogout(), assert, captureRole(), assert (+1 more)

### Community 99 - "contrast.ts"
Cohesion: 0.53
Nodes (4): contrast(), luminance(), over(), parseColor()

### Community 100 - "consultant/profile.tsx"
Cohesion: 0.10
Nodes (28): FileKind, TOPICS, wdm, digits(), DOCS, docState(), Draft, DropCard() (+20 more)

### Community 101 - "feed-sheet.tsx"
Cohesion: 0.23
Nodes (12): chunk(), Day, dm(), FeedSheetPanel(), fed(), open(), variance(), FIELDS (+4 more)

### Community 102 - "history-import.tsx"
Cohesion: 0.05
Nodes (81): applyAnswers(), clean(), Counts, Cycle, CyclesView(), count(), span(), dm() (+73 more)

### Community 103 - "owner-review.tsx"
Cohesion: 0.27
Nodes (12): amount(), dated(), Held, kind(), one(), people(), pondName(), reasons (+4 more)

### Community 104 - "tasks"
Cohesion: 0.22
Nodes (8): $schema, tasks, lint, test, typecheck, cache, dependsOn, dependsOn

### Community 105 - "normalizeIranMobile"
Cohesion: 0.36
Nodes (7): schema, normalizeIranMobile(), toAsciiDigits(), typeIranMobile(), CLIENT_ERROR_LIMITS, redactErrorText(), redactLine()

### Community 106 - "CycleReportsController"
Cohesion: 0.25
Nodes (3): CycleReportsController, dayNo(), yearOf()

### Community 107 - "compilerOptions"
Cohesion: 0.25
Nodes (7): compilerOptions, emitDecoratorMetadata, experimentalDecorators, types, useDefineForClassFields, extends, include

### Community 108 - "Icon.tsx"
Cohesion: 0.24
Nodes (9): Glyph, glyphs, IconName, glyphIcon(), C(), Icon(), IconProps, NamedIcon (+1 more)

### Community 110 - "mobile/tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, paths, strict, extends, include, @/assets/*, expo/tsconfig.base

### Community 112 - "auth-frame.tsx"
Cohesion: 0.24
Nodes (4): RememberBrowser(), Ripple(), browserRemembered(), rememberBrowser()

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
Cohesion: 0.09
Nodes (52): sign(), addDays(), ArrivalForm(), between(), cache, clock(), dateLabel(), DUE (+44 more)

### Community 121 - "otp-input.tsx"
Cohesion: 0.40
Nodes (3): Props, styles, noBrowserOutline

### Community 123 - "metro.config.js"
Cohesion: 0.40
Nodes (4): config, { getDefaultConfig }, expo@~58.0.25, expo

### Community 125 - "material.check.cjs"
Cohesion: 0.53
Nodes (5): assert, { chromium, webkit }, run(), surfaceStyles(), verifyOpaque()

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
Cohesion: 0.07
Nodes (31): Props, RouteTransition(), colors, duration, easing, shadows, space, type (+23 more)

### Community 151 - "typed.test.ts"
Cohesion: 0.24
Nodes (9): here, render(), SOURCE, TARGET, version, EDGE, json, TEXT (+1 more)

### Community 154 - "Abziyar icon set — drawing spec (v2, filled)"
Cohesion: 0.40
Nodes (4): Abziyar icon set — drawing spec (v2, filled), Character, Grid and format (strict), Style direction (from the best apps)

### Community 160 - "useAz"
Cohesion: 0.11
Nodes (23): PhotoPicker(), InputCell(), Wheel(), FRAME, INSETS, Avatar(), CheckIcon, TaskMark() (+15 more)

### Community 163 - "url.ts"
Cohesion: 0.07
Nodes (53): Anywhere(), farmRoleNames(), names, Consultant(), Storekeeper(), Destination, equal(), initialView (+45 more)

### Community 171 - "mobile/package.json"
Cohesion: 0.08
Nodes (25): expo-blur@~58.0.6, expo-secure-store@~58.0.3, expo-status-bar@~58.0.5, phosphor-react-native@3.0.6, react@19.3.0, react-dom@19.3.0, react-native-safe-area-context@~5.11.1, react-native-worklets@0.13.0 (+17 more)

## Knowledge Gaps
- **2 isolated node(s):** `expo/tsconfig.base`, `RFC-9562`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1239 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **42 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `withUser()` connect `AccessClaims` to `Db`, `restore-drill.e2e.test.ts`, `Tx`, `CycleReportsController`, `schema.ts`, `.set`, `.set`, `.record`, `FeedLoansController`, `client.test.ts`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `faDigits()` (e.g. with `DayCloseScreen()` and `OwnerHome()`) actually correct?**
  _`faDigits()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `RFC-9562` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Db` be split into smaller, more focused modules?**
  _Cohesion score 0.033047735618115054 - nodes in this community are weakly interconnected._
- **Why does `faDigits()` connect `owner.tsx` to `farm.tsx`, `Sheet`, `Button`, `named.ts`, `NumberField.tsx`, `ref_react`, `subscription.tsx`, `pond-entry.tsx`, `useAz`, `NewCustomer`, `AzText`, `thresholds.tsx`, `url.ts`, `cycle-reports.tsx`, `TabBar.tsx`, `corrections.tsx`, `consultant/profile.tsx`, `Button`, `notes.tsx`, `AzText`, `owner-pond.tsx`, `notifications.tsx`, `meal-round.tsx`, `useSession`, `ListRow`, `sync-status.tsx`, `MealRound`, `owner-staff.tsx`, `alert-history.tsx`, `consultant/profile.tsx`, `feed-sheet.tsx`, `history-import.tsx`, `owner-review.tsx`, `feed-loans.tsx`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `AccessClaims` be split into smaller, more focused modules?**
  _Cohesion score 0.042103327817613535 - nodes in this community are weakly interconnected._
- **Why does `AccessClaims` connect `AccessClaims` to `Db`, `Tx`, `schema.ts`, `.set`, `.set`, `.record`, `AuthService`, `FeedLoansController`, `client.test.ts`, `.invite`, `.add`, `advisor.controller.ts`, `.close`, `subscription.controller.ts`, `.summary`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._