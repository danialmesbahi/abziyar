# Abziyar final UI: independent design review brief

You are reviewing the complete hi-fi UI of **Abziyar (آبزیار)**, a Persian (RTL) farm-management SaaS for shrimp farms in Iran. A company runs it as a subscription (price per active pond per month). We want a strict, independent second opinion before the product owner (Dani) reviews it. Be blunt and specific. Do not praise. Do not invent requirements that contradict the rules below.

## Files in this folder
- `img/` screenshots. File name = `<flow>_p<n>_<boards>.png` (up to 4 phone screens side by side, ordered RIGHT to LEFT because the UI is RTL: the rightmost phone is the first board in the name) or `<flow>_d_<board>.png` (one desktop screen, 1440x900 shown at 75%). `_night` folder = dark theme.
- `boards-text.md`: for every board, its id, title, device/state line, all visible screen text (`SCREEN:`) and the numbered design notes (`NOTE n:`) that explain behaviour. Use it to check logic, copy and numbers; screenshots for visual craft.
- `final-ui-all.html`: the full page (open in a browser if you can; optional).

## Product, users, platforms
- Roles: **farm expert (کارشناس مزرعه)** logs everything daily at the ponds, often offline, phone in one hand, often older users, low tech literacy; **farm owner (صاحب مزرعه)** looks from afar, mostly phone, desktop for detail; **storekeeper (انباردار)** optional, stock only; **consultant (مشاور)** independent verified expert hired per pond through an in-app directory, read-only on the farm; **Abziyar team** = platform admin panel.
- Every role can use Android, iOS, web and desktop. Phone 393x852 (iOS), desktop 1440x900. Android and tablet reuse these layouts.
- **Smart advisor (مشاور هوشمند)** is the core of the product: proprietary models recommend tomorrow's actions per pond (feed per meal, night oxygen target, aerator hours) and forecast each pond 5/10 days and to harvest, with suggested actions (scenarios) for bad or good forecasts. It only suggests; it never changes a record.
- **Edit rule:** the farm expert can NOT edit their own records after they are submitted (ثبت). Only the owner can correct a record, with a reason, within a time limit (proposed 48 hours). So entry flows must prevent mistakes at entry (impossible-value errors, «درست است؟» checks for unusual values, number repeated on the button, review screen before submit).
- Offline-first: every entry saves on the phone instantly; sending happens when internet returns; sync status is always visible.

## Canonical sample day (all boards should agree with it)
Tuesday 6 Aban 1405 (سه‌شنبه ۶ آبان ۱۴۰۵), «مزرعه نمونه», owner حسین کریمی, expert علی رضایی, storekeeper مریم احمدی. 8 ponds, 7 with an open cycle (pond 7 has no cycle until it is stocked on 7 Aban). Morning oxygen round 6:10 to 6:32: pond 1 5.6, pond 2 9.4 (unusual, confirmed) later corrected in review to 5.4, pond 3 **2.8 critical** at 6:15 (aerator switched on 6:18; meal 1 for pond 3 HELD by the alert instructions; meal 2 not fed, «اکسیژن پایین است»), pond 4 not measured (device broken), pond 5 5.0, pond 6 5.3, pond 8 5.7 (6:31). Pond 3: day 45, avg weight 12.4 g, survival 75 %, biomass 1,860 kg (estimated). Feed stock snapshot: grade 2 1,240 kg, grade 3 2,050 kg, starter −35 kg (negative stock warning). Different boards show different moments of the same day or a clearly different state on purpose (offline, error, night theme); they should still not contradict each other on facts.

## Design system rules (approved by Dani; do not suggest breaking them)
- Apple HIG / **iOS 26 Liquid Glass**: glass only on the navigation/control layer (nav buttons, floating tab bar, sheets, toasts, sidebar); content is solid (white cards on a light grey ground; dark navy in night theme). All buttons are flat capsules (no shadows, no gradients). Primary = aqua #09B7DC with ink text. Secondary = white with a 1px line. Danger = red.
- **No pastel fills** (Dani finds them ugly and unreadable): banners/alerts are white cards with colour only in a solid icon disc; urgent = white card with a 2px red ring; pastel only for a selected table row/cell. Status chips: neutral white outline, amber solid, red solid.
- Only the project palette (aqua, slate, green, amber, red). Font Vazirmatn. Persian digits everywhere. Never write «هٔ» or «ۀ» (plain «ه»).
- Type scale (phone): 34 large title, 28/22/19 titles, 17 body/headline, 15 subhead, 13 footnote, 12/11 captions; number entry 34 in a 72 px field. Touch targets 44 px or more (48 for field use).
- Full-screen critical alert = solid red screen with white text (only for critical oxygen).
- Labels tagged «پیشنهادی، منتظر تأیید» in notes are open decisions waiting for Dani; you may comment, but do not count them as defects.

## What to review (in this order of importance)
1. **Logic and safety**: could a user make an irreversible mistake? Missing states (empty, loading, error, offline, conflict, permission, partial)? Dead ends? Wrong default actions? Anything that breaks the edit rule or the advisor-only-suggests rule?
2. **Data consistency**: numbers, sums, percentages, dates, weekdays, times, counts that contradict each other within a board or across boards/roles/devices.
3. **Clarity for the real users** (older Iranian farmers, outdoors, gloves, sun): wording, hierarchy, one clear primary action, jargon, ambiguous labels, Persian copy quality and naturalness.
4. **Visual craft**: alignment, spacing rhythm, sizes, truncation/clipping, overlapping, crowding, inconsistent components between similar screens, RTL mistakes (icons, chevrons, number/unit order), phone vs desktop parity.
5. **HIG / iOS 26 fit** and accessibility (contrast, colour-only meaning, target size).

## Output format
Write in English, quote UI text in Persian exactly. Start with a 5-line verdict. Then a markdown table, most severe first:

| # | Sev | Board(s) | Problem | Why it matters | Concrete fix |

Severity: **P0** = wrong/unsafe/contradictory, must fix before showing; **P1** = clearly hurts UX or quality; **P2** = polish. Board ids are like «ک۲-۴» (use the id in boards-text.md). Group a repeated issue into one row listing all boards. Be precise; skip vague advice such as "improve consistency". Finally add up to 5 cross-cutting recommendations.
