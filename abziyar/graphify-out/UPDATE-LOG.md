
- 2026-12-09: AST update after adding the technician «امروز» board (apps/mobile/src/morning/today-board.tsx, wired in workspace.tsx). 3588 nodes, 12453 edges.
- 2026-12-09: AST update after the per-pond page (pond list first, meals on the pond form, confirm and lock after send).
- 2026-12-09: AST update: per-pond page on desktop too, reason sheet closes before the confirm, e2e for expert edit lock.
- 2026-12-09: AST update: technician home drops the next-task card and «بقیه کارهای امروز»; pond page gets a morning/evening switch.
- 2026-12-09: AST update: switching the round slot keeps the page (no skeleton flash when opening a pond).
- 2026-12-09: AST update: pond page two-card layout on desktop and tablet.
- 2026-12-09: AST update: pond page rebuilt in the pond-page style (section labels, grouped rows with inline fields, desktop header actions).
- 2026-12-09: AST update: pond page header and full width on tablet too.
- 2026-12-09: AST update: pond page columns follow measured width; helper parts wrap whole.

- 2026-12-09: slot switch no longer remounts the expert workspace (home.tsx key without slot; workspace resets slot state on loaded slot; PondEntry keeps last measured width). «برنامه غذای فردا آماده است» moved above the pond list. AST update: 3690 nodes, 12356 edges, 178 communities

- 2026-12-09: no loading page between screens. Shared useRead starts from the session's last read (peek) and new useWarmRead fetches ahead; owner pond pages are warmed from the pond list (useWarmPonds) and open from peek; «ثبت‌های امروز» opens from the warmed records. Checked by a click-every-button crawl (owner and expert, desktop and phone). AST update.

- 2026-12-09: RouteTransition no longer fades a page in again when going back (to the page before, or from a pushed page to a tab). AST update.

- 2026-12-09: page changes are instant app-wide (RouteTransition only eases a route or form page in when it first comes into view). «انتخاب مزرعه» opens as a Sheet over the current page (screens/home.tsx withFarms) instead of swapping to a chooser page. Loading lines in owner pond, records, day close and meal round now use the shared PageSkeleton. AST update.

- 2026-12-09: opening a pond in the evening keeps the home page until the evening round has loaded (workspace slotPending), so the morning form no longer flashes before the evening one. AST update.

- 2026-12-09: root cause of "every tap lags then jumps": the round waited for the server on each slot switch/pond open. useRound now draws today's kept plan from storage at once, refreshes it in place, and fetches the other slot's plan ahead. Checked with 700 ms added latency. AST update.

- 2026-12-09: back to «امروز» no longer reloads the morning round (home keeps the slot) and the slot hold only applies when opening a pond, so the pond-1 form no longer flashes on the way back. AST update.

- 2026-12-09: «امروز» no longer draws the old «کار بعدی / شروع» card before the day report arrives: workspace treats today as open unless the report says closed (openToday), and useDayReport shows the kept report at once. AST update.

- 2026-12-09: pond page on a phone stacks each field under its title (FieldRow column when not desk); «اندازه‌گیری نشد» moved from the header into the readings group as its last row (PondEntry openSkip). Kept round no longer reports a storage fault for a keystroke queued across a slot switch. PondList shows «استخری با دوره فعال وجود ندارد.» when empty. e2e: morning-round and workspace-navigation rewritten for the per-pond flow; motion check drops the old round table/review cases and asserts the pond page opens without an entrance. AST update.

- 2026-12-09: «درست است؟» on oxygen/temperature stays inside the pond page's row (FieldRow `after`, shared InlineWarning + Button) instead of falling back to the full field; inventory-meal e2e check follows the per-pond meals. AST update.

- 2026-12-09: owner's «پیدا کردن مشاور» and «سابقه از اکسل» open drawn: owner home warms both lists (useWarmRead) and HistoryImport starts from peek. Crawler (owner + expert desktop, 300 ms latency, back buttons included) finds no page drawn twice. AST update.

## 2026-12-09 — «امروز» lists the round the clock is in
- workspace: `slotNow(context)` in model.ts; home list settles view.slot to the clock slot in place (`settle` in use-workspace-navigation, no new back step); first view guesses evening after 15:00; list waits (skeleton) while the other slot loads.
- e2e: `pinClock(page, hm)` in morning-preview.cjs; morning-round/inventory-meal pin 16:00, workspace-navigation pins 18:00.

## 2026-12-09 — phone biometry/harvest as bottom sheets; web sheets slide on the compositor
- biometry.tsx and cycle-forms.tsx `Shell` (harvest, transfer, start cycle): phone uses the shared `Sheet` instead of a full form page.
- MotionModal (web): scrim and panel animate with Web Animations (`translate`/`opacity`) instead of JS-driven Animated.
- Sheet `Frame` (web): plain solid panel with the same radius and lift, no live-glass layer under a solid fill.
- e2e motion check reads the sheet's `translate`; biometry case renamed biometry-sheet.

## 2026-12-09 — tomorrow's feed shown as a forecast
- «برنامه غذای فردا آماده است» → «پیش‌بینی غذای فردا» (entry card, plan page titles and back labels, desktop nav, owner home, notifications, consultant farm). Plan page note moved under the summary: «این فقط پیش‌بینی است، نه دستور…».

## 2026-12-09 — sheets slide down when their form is removed
- MotionModal (web): a form closed by unmounting (`{open && <Form/>}`) plays its exit on an inert still copy of the window, so «انصراف» takes every sheet down instead of dropping it at once.

## 2026-12-09 — desktop table rows no longer shrink when pressed
- components/desk-table.tsx: row PressFeedback scale 0.99 → 1 (tint only).

## 2026-12-09 — meals are the day's, not the morning's or evening's
- pond-entry: the morning/evening switch («صبح | عصر») sits inside «اکسیژن و دما» (prop `slotSwitch`); meals are «وعده‌های امروز». Chip gets aria-pressed. e2e checks wait on the chip and `loaded-<slot>`.

## 2026-12-09 — feed sheet tiles and today's row
- feed-sheet.tsx: stat tiles in rows of 2 (phone) / 3 (wide); today's row before any feed shows «—» for feed and variance instead of 0 / 0٪.

## 2026-12-09 — DeskTable cells never overlap
- components/desk-table.tsx: below 560 wide the table uses smaller numbers and tighter gaps; every cell keeps to one line and clips (ellipsis) instead of drawing into the next column.

## 2026-12-09 — team inputs of the feed sheet have ranges
- domain `TEAM_INPUT_LIMITS` (FCR 0.3–5, feeding % 0.1–50, forecast weight 0.01–80 g, growth 0.01–50 g, days 1–120): API zod uses it; «عددهای تیم» sheet shows Persian range errors and blocks saving. Workbook formulas unchanged.

## 2026-12-09 — pond page columns aligned
- pond-entry `Section`: own title row, chip-tall (36), with the صبح/عصر switch at its end; desktop columns start titles and cards at the same height. e2e empty-farm text follows EmptyState («استخری با دورهٔ فعال نیست»).

## 2026-12-09 — meals separate from oxygen and temperature
- pond-entry: meal drafts are day-level (`meal-draft:day:pond`, shared across صبح/عصر, not in the slot scratch); own «ثبت وعده‌ها» button with its own confirm. workspace `sendExtras` no longer sends meals; the pond button is hidden once the reading is locked. e2e inventory-meal sends meals on their own; morning-round uses the reason sheet's «ثبت».

## 2026-12-09 — no squeezed or cut text
- packages/ui Stats: new `StatGrid` (tiles at least 136 pt, 156 desk; extra tiles wrap to the next row, same width). Used by advisor plan, consultant earnings/farm, cycle reports, pond survival, subscription.
- List `ListRow`: a long value wraps in its half of the row instead of «…». desk-table: a column is never narrower than its longest word, number or button (min-content on web) and string cells and heads wrap instead of one line with «…»; the narrow sizes and the clip guard from the feed-sheet work stay. Consultants and staff tables drop one-line truncation; staff mobile numbers stay on one line.
- e2e/text-fit.check.cjs: crawls every page, sheet and form of a role and reports mid-word breaks, clipped text and thin stacks.
- `graphify update .` (code only, after merging dan-26): 3856 nodes, 13590 edges, 159 communities, 376 source files.
- consultants table «کار» links wrap (`flexWrap`) so «پایان همکاری» is not cut at 1024; `graphify update .`: 3895 nodes, 13488 edges, 162 communities, 376 source files.
- after merging dan-26 again, `graphify update .`: 3959 nodes, 13400 edges, 159 communities, 383 source files.
