# Graphify update log

## 2026-11-13 - full semantic --update and setup fix

**What was wrong**
- graph.json was last built 2026-11-08. 114 new or changed files were not in it: final UI v19 builder (all-flows/src), final-UI review (BRIEF, boards-text, gpt/, out/, batches/, prompts/), presentation/src, brand/identity/brand-sheet, brand/logo/logotype/approved/*, and the final-UI and design-system READMEs.
- Design tokens (tokens.json, tokens.css) are skipped by graphify as "sensitive" because of the word "token". graphify has no supported allowlist (.graphifyinclude was removed upstream, and ! negation cannot override the sensitive check).
- A nested graph (brand/logo/reference/round-07/graphify-out) and .claude/ settings were inside the scan scope.
- CLAUDE.md only told agents to use the graph for code questions and to run the AST-only `graphify update .`, which does not pick up docs.

**What was fixed**
- `/graphify . --update` ran with 4 semantic extraction agents (49 docs, all read to the last line) plus AST on 65 code files. Re-extraction replaced 18 old nodes from final-ui/README.fa.md and design/system/README.fa.md. The forced save was approved by Dani and run by Dani.
- Added product/design/system/src/make_design_tokens_summary.py, which generates product/design/system/project/design-tokens.summary.md from tokens.json (colour for both themes, type, spacing, radius, shadow, size, motion, z-index). Noted in product/design/system/README.fa.md. Re-run it after any change to tokens.json.
- .graphifyignore: added nested graphify-out folders, .claude/, final-ui-all*.html, review/final-ui-all.html, review/img/, *.pptx, *.zip, *.tgz. Existing rules were kept.
- CLAUDE.md: graph-first rule for every area (brand, design, UX, product, research, code), and `/graphify . --update` after any change, plus one Persian line.
- Communities relabelled: 191 kept their old names by node overlap, 55 new ones were named by hand.

**Counts**

| | Before (2026-11-08) | After (2026-11-13) |
|---|---|---|
| Nodes | 3165 | 4249 |
| Edges | 6275 | 8943 |
| Communities | 200 | 246 (all named) |
| Source files in graph | 394 | 505 |
| Hyperedges | 59 | 68 |

**Still outside the graph on purpose**
- 62 data JSON files (research screens, RDAP and search logs, prompt lists, asset manifests). graphify only graphs config JSON. Their findings are in the sibling .md reports.
- CSS files: graphify has no CSS extractor. Design tokens are covered by design-tokens.summary.md.
- output/brand-colors/color-tokens.css and dark-color-tokens.css: skipped as "token" files. These are older colour exports under output/.
- Semantic extraction this run: about 714k subagent tokens.

## 2026-11-16 - design system v3.1 --update

**What changed**
- DS v3.1 synced to final UI v19. tokens.json is the single source of truth (tokens.css, components/bundle.css and design-tokens.summary.md are generated from it by the new src/sync_v31.py and src/tokens_css.py).
- The React Native component library now lives in the GitHub repo danialmesbahi/abziyar, packages/ui (PR #2).
- `/graphify . --update` picked up 46 changed files: 40 docs (component READMEs and previews, guide/01-05, 07, 13, project/README.md, README.fa.md, design-tokens.summary.md, CLAUDE.md), all read to the last line. AST ran on 6 code files (sync_v31.py, tokens_css.py, design-system.json, heights.json, f_k2.py, f_samples.py). tokens.json and tokens.css are still skipped as "token" files and the .tgz is ignored, as planned.
- Replace-on-re-extract swapped 259 old nodes from those files for 206 new ones. 196 old node ids are gone; I checked that every one of them came from a re-extracted file.
- Communities: 226 kept their old names by node overlap and 16 were named by hand.

**Save**
- The shrink guard refused the normal save (4249 -> 4195 nodes, and old semantic node ids are missing). Not forced. Until Dani runs the forced save (`graphify-out/.graphify_force_save.py`), graph.json still holds the 2026-11-13 graph. The manifest is already stamped for these 46 files, so a plain `--update` will not re-queue them.

**Counts**

| | Before (2026-11-13) | After (2026-11-16, pending forced save) |
|---|---|---|
| Nodes | 4249 | 4195 |
| Edges | 8943 | 8891 |
| Communities | 246 | 242 (all named) |
| Source files in graph | 505 | 509 |
| Hyperedges | 68 | 69 |

**Noticed during extraction (not fixed here)**
- guide/02-typography.md still gives v3.0 type sizes (large-title 32/44, body 17/28, subhead 15/24, d-title-1 28/40). tokens.json v3.1 says 34/41, 17/26, 15/22 and 28/36.
- guide/04-shape.md and guide/01-color.md still say glass blur 24 with saturate 180% and glass white 58%. Tokens say 14, 190% and 0.62. 04-shape also gives a hero number of 48, but num-hero is 34.
- Semantic extraction this run: about 321k subagent tokens.

## 2026-11-16 (later): save confirmed + 5 docs changed after the build
- Dani ran the forced save: graph.json now 4195 nodes, 8891 edges (checked).
- After that build, five design-system docs were corrected to match tokens.json v3.1 (guide/01-color.md, 02-typography.md, 04-shape.md, components/Card/README.md, components/MetricTile/README.md; large-title 34/41, body 17/26, glass blur 14 / saturate 190%, num-hero 34, card radius 22). They are not in the graph yet; the next `/graphify . --update` picks them up.

## 2026-12-05 — independent application rebuild and implementation handoff

- Incremental semantic refresh of 210 changed sources (194 code/configuration files and 16 documents). The application in `abziyar/` starts from `0d3f0ff`. The graph connects its farm-context API, morning entry and review, local drafts, submission receipts, database migrations and tests to the project documentation. The refresh also includes the design-system corrections pending from November, the new implementation handoff, and Graphify project instructions.
- 5,567 nodes, 11,971 edges, 311 named communities, 693 source files represented by nodes and 71 hyperedges. The scanned corpus contains 776 files. All 4,195 previous node IDs remain, and all edge endpoints resolve. The graph includes 64 self-referential edges. Twenty-three code/configuration inputs produced no AST symbols.
- All 16 semantic sources were checked to their final line. Local host agents performed semantic extraction, with no external API requests. Exact host token usage was unavailable. A temporary SQL parser covered all seven migration files. Sensitive-name exclusions include `abziyar/.npmrc`, both copies of `tokens.json`, the design-system token CSS, and two legacy colour-token CSS files. Design-token knowledge is covered by the maintained summary.
- The HTML overview groups nodes into 311 communities, with 684 cross-community connections. The raw graph retains its node-level detail. A second incremental detection returned zero changed and zero deleted files. A query for the morning-round handoff returned the implementation handoff, the application round model, the farm-context endpoint and the delivery module.

### 2026-12-05 — final morning-round source verification

- Re-extracted the three final TypeScript sources, `workspace.tsx`, `use-round.ts` and `pond-entry.tsx`. The manifest identified no changed documents. This AST-only pass used zero semantic tokens.
- Final published graph: 5,587 nodes, 11,939 edges, 309 communities, 693 represented source files and 71 hyperedges. The previous 5,567 node IDs remain, all edge endpoints resolve, and the query for the workspace, pond entry and round hook returns all three current files. A follow-up scan found zero changed or deleted files.

### 2026-12-05 — application and final design reference alignment

- Refreshed 22 code inputs and two complete documents, `abziyar/CONTRIBUTING.md` and `product/implementation-handoff.fa.md`. The two documents contributed 29 nodes and 45 attributed relationships. The code pass includes sign-in and verification, pond entry, desktop navigation, time selection, round review, farm context, shared controls and the browser reference comparison. Reference screenshots in `tmp/` stay outside the graph.
- Published 5,656 nodes, 12,019 edges and 301 named communities from 697 represented source files. The scan covers 779 files. Every previous semantic node ID and every previous source remains represented. Seven obsolete AST identities disappeared from changed inputs, including two sign-in handlers now keyed under CodeStep and four source-less references. All current edge endpoints resolve. The HTML overview contains 717 cross-community connections.
- Final file hashes matched the extracted documents after formatting. A fresh incremental scan found zero changed or deleted files. A graph query located the reference comparison code, application conventions and v19 boards together. Semantic extraction ran locally with no external API requests; exact host usage was unavailable.

### 2026-12-05 — native keyboard and morning entry action

- Refreshed `Screen.tsx`, `pond-entry.tsx` and `workspace.tsx` after the native keyboard correction. The code-only pass updated the source locations for 19 extracted nodes and 172 structural relationships. The final graph retains 5,656 nodes, 12,019 edges, 301 communities, 697 represented source files and 71 hyperedges. All preceding node IDs remain and every edge endpoint resolves.
- The next incremental scan returned zero changed and zero deleted files. No semantic tokens were used.

### 2026-12-05 — TanStack Query for authenticated web reads

- Updated the AST graph for the mobile package manifest, authenticated session and two platform-specific server-read modules. The generated pnpm lockfile stays outside the extractor's source scope. Original package-scoped import identities were retained when the smaller incremental AST batch returned generic dependency identifiers.
- Published 5,662 nodes, 12,027 edges, 315 communities, 699 represented source files and 71 hyperedges. A query for `createServerReads` and TanStack Query returned both the web implementation and the architecture decision. Every previous node ID remains, all edge endpoints resolve and the follow-up scan found zero changed or deleted files. No semantic tokens were used.

### 2026-12-05 — expert home on desktop and compact morning entry

- Refreshed five application and browser-check sources after matching the expert desktop navigation and Today panels to the final board and adding viewport regression checks at 520 and 1728 pixels.
- The incremental graph contains 5,667 nodes, 12,032 edges, 306 communities and 699 represented source files. Every earlier node ID remains, all edge endpoints resolve, and the next scan reported zero changed or deleted inputs.

### 2026-12-05 — sign-in before requesting a code and resuming a morning draft

- Updated the code graph for the number-entry state, the expert Today screen with an unfinished pond, the remembered measurement field, and the associated browser checks. The web focus stylesheet is outside the configured graph scope.
- Seven changed sources yielded 5,668 nodes, 12,029 edges, 312 communities and 699 represented source files. All existing node IDs remained, every edge endpoint resolved, and the follow-up scan found zero changed or deleted inputs.

### 2026-12-05 — independent design supervision and platform verification

- Incrementally refreshed 43 code/configuration inputs and the full 60-line implementation audit. The audit yielded 27 concept/document nodes and 31 attributed edges, covering the v19 design authority, tested round and navigation states, accessibility and device evidence limits, motion and glass measurements, corrected browser Back, Alt+N and pinned header behavior, and outstanding functionality. Screenshots remain under the excluded temporary tree.
- Published 5,770 nodes, 12,411 edges, 299 named communities, 712 represented source files and 71 hyperedges. Every previous semantic node and source file remains represented. Fourteen obsolete structural node IDs from the revised code or unresolved references were retired. Every current edge endpoint resolves.
- Verified the final audit digest before publication. A graph query returns the independent audit and its source location, and a fresh incremental scan reports zero changed or deleted inputs. Local host semantic extraction did not supply exact token usage or call an external API.

### 2026-12-05 — owner and staff screens, farm records and design verification

- Refreshed 90 code and configuration inputs and the complete contributor guide, implementation handoff and bundled Vazirmatn license. The three documents contributed 58 semantic nodes, 64 relationships and four hyperedges across 151 source lines. The code covers sign-in, owner and storekeeper navigation, inventory, meal rounds, critical oxygen notices, farm staff, daily records and day closure, plus their API, database and browser checks.
- The merged graph contains 6,077 nodes, 13,590 edges, 320 named communities, 746 represented source files and 75 hyperedges. Every previous semantic node ID and represented source file survived. Twenty-four old structural or unresolved IDs retired during re-extraction. Every current edge resolves to two existing nodes.
- Compared SHA-256 digests of all 93 extraction inputs at publication. Verified the owner, staff, day-closure, role-flow, license and handoff sources in the saved graph. The follow-up scan found zero new, changed or deleted inputs. Browser captures remained outside graph scope. Host semantic extraction supplied no token-usage telemetry and used no external API.

### 2026-12-05 — final source check for local application commit 309b0dc

- Refreshed the sign-in browser test data for the farm-day endpoint and the bundled font license after the commit formatting pass. Compared all 93 license lines with the previously extracted upstream copy. Only trailing whitespace differed. Reused the corresponding 16 license nodes, 15 edges and one hyperedge with the new file digest.
- Verified 6,077 nodes, 13,590 edges, 320 named communities, 746 represented source files and 75 hyperedges. All prior IDs and edge endpoints resolved. A fresh incremental scan reported zero changed or deleted files.

### 2026-12-05 — meal review, phone caret and browser runner

- Refreshed nine code/configuration sources for the K3 meal review, browser-native text editing and caret feedback, role captures, and the pinned Playwright runner in the application package manifest. The configured extractor omits stylesheets and the generated pnpm lockfile. No document required semantic re-extraction.
- Verified 6,107 nodes, 13,530 edges, 324 named communities, 748 represented source files and 75 hyperedges. Both platform caret modules, the role-flow check and the Playwright package dependency are represented. All edges resolve and a fresh incremental scan found zero changed or deleted inputs.

### 2026-12-05 — compact feed labels and stock subtotal

- Re-extracted the meal-round component after its compact feed label changes. The component keeps the stock subtotal visible. Verified the source digest and retained all prior node IDs.
- The graph contains 6,107 nodes, 13,530 edges, 324 named communities, 748 represented source files and 75 hyperedges. Every edge endpoint resolves, and the follow-up scan found zero changed or deleted files.

### 2026-12-05 — account roles, daily farm work and design verification

- Refreshed 69 code and configuration inputs and the full contributor guide and component-motion gallery page. Their 25 lines contributed 24 semantic nodes, 22 relationships and one hyperedge. The structural update covers farm-scoped dual roles, authentication, inventory, meal rounds, pond observations, dated survival estimates, durable day closure, tablet navigation, accessible transitions and the browser and database tests. It includes migrations 0012 through 0014.
- The merged graph contains 6,204 nodes, 13,981 edges, 340 named communities, 769 represented source files and 75 hyperedges. All 748 previously represented sources and all previous semantic node IDs survived. Eighteen superseded structural or unresolved IDs retired. Each edge resolves to two current nodes.
- Verified all 71 extraction input hashes against the final workspace, loaded the saved graph, and confirmed the migration, outbox, survival, motion and acceptance test sources. The follow-up incremental scan found zero new, changed or deleted inputs among 859 detected files. The HTML view groups the graph into 340 communities. Host semantic extraction supplied no token-usage telemetry.

### 2026-12-05 — offline farm-day rollover

- Re-extracted the morning model and round loader after the Tehran farm-day rollover fix. A disconnected device keeps yesterday’s published feed target in its saved history and excludes that target from the next farm day. All previously staged browser-harness inputs matched the final workspace.
- The saved graph contains 6,205 nodes, 13,985 edges, 329 named communities, 769 represented source files and 75 hyperedges. Verified both final input hashes, source continuity and edge endpoints. The follow-up scan found zero new, changed or deleted inputs among 859 detected files.

### 2026-12-05 — native reduced-motion sheets, compact authentication and navigation

- Re-extracted the final native sheet presenter and panel, shared screen header, desktop navigation and browser sync smoke fixture. The update captures reduced-motion presentation and dismissal, the native 44-point drag target, the compact header’s rendering fix, accessible current navigation state and the authenticated day-report fixture.
- The saved graph contains 6,206 nodes, 13,985 edges, 320 named communities, 769 represented source files and 75 hyperedges. Verified all five source hashes against the final disk versions, both endpoints of every edge and all previous semantic IDs. The follow-up scan after logging found zero new, changed or deleted inputs among 859 detected files.

### 2026-12-05 — shared repository and project handoff

- Indexed the repository and handoff guides, root CI workflow, pull-request template, five historical Claude notes and seven historical Codex notes. Two semantic readings covered all 219 lines of these 16 documents, extracting 77 nodes, 86 relationships and one hyperedge. Five README references connect directly to existing application, product and agent guidance. Parsed the two pre-tool command mappings in the Codex hooks configuration as three structural nodes and two edges.
- The saved graph contains 6,286 nodes, 14,077 edges, 342 named communities, 786 represented source files and 76 hyperedges. Verified all 6,206 previous node IDs, every edge endpoint and all 17 changed input hashes. The active graph uses repository-relative sources and manifest keys. Historical repository observations retain their original uncertainty.
- The manifest contains 875 inputs. Archived transcripts, captured verification output and archived machine configuration remain outside the graph. The final incremental scan after the log found zero changed, new or deleted inputs. Host extraction did not report token usage.

### 2026-12-09 — farm feeding workbook formulas

- Added the farm workbook's formulas (feed-sheet.ts and its replay test against the Excel values, the feed-sheet API and the 0036 migration for the Abziyar team's inputs) and the extraction note product/calculations/excel-feed-sheet-formulas.fa.md. The advisor's feeding table now comes from the workbook.
- Ran the AST update (`graphify update .`); it also caught the code changes on the branch since 2026-12-05. The saved graph contains 8,112 nodes, 21,135 edges, 359 communities, 879 represented source files and 76 hyperedges. The new note entered structurally; its semantic extraction waits for the next `/graphify . --update` run, as the graphify skill was not installed in this session.

### 2026-12-09 — farm workbook panels

- Added the owner's «جدول غذادهی (اکسل)» panel on the pond page (feed-sheet.tsx), the farm harvest totals in the cycle reports and the who-enters-what map in the extraction note. AST update: 8,158 nodes, 21,118 edges, 366 communities, 880 represented source files and 76 hyperedges. The note's semantic extraction still waits for `/graphify . --update`.

### 2026-12-09 — page addresses and the 404 page

- Every page of the five roles got its own web address (src/navigation/url.ts, use-place.ts, app/[...path].tsx), the farm roles' navigation hook writes it, and the new «این صفحه پیدا نشد» page (screens/not-found.tsx) plus the e2e/page-urls.check.cjs test entered. Code-only change, AST update (`graphify update .`): 8,397 nodes, 22,106 edges, 372 communities, 906 represented source files and 76 hyperedges.

### 2026-12-09 — page addresses merged with the unified panels

- Merged the latest dan-26 (shared panel layouts, the consultant's «بیشتر» tab) into the page-address work; admin.tsx and consultant.tsx keep the new layouts with the address logic, and `/more` became a consultant page. AST update (`graphify update .`): 8,477 nodes, 21,818 edges, 376 communities, 906 represented source files and 76 hyperedges.

### 2026-12-09 — 404 inside the app, Codex art, clean page addresses

- «صفحه‌ای که دنبالش بودید پیدا نشد!» now draws inside each role's own page (shell, menu and tab bar stay) with the Codex shrimp-by-the-empty-pond picture (assets/images/not-found.png; the three candidates are in output/not-found-art/), no logo. Addresses lost `?farm=` and database ids: ponds by name (`/ponds/2`), consultant requests by their place in the list. AST update (`graphify update .`): 8,504 nodes, 21,800 edges, 380 communities, 906 represented source files and 76 hyperedges.

### 2026-12-09 — page addresses merged with tonight's dan-26

- Merged dan-26 (22f9f58, with 4e206bb: shared error banner and headers) into the page-address branch; it merged without hand edits and the address and 404 code stayed in place. AST update (`graphify update .`): 8,546 nodes, 21,349 edges, 377 communities, 906 represented source files and 76 hyperedges.

### 2026-12-10 — page addresses merged with the shared InlineWarning work

- Merged dan-26 at 33d6597 (shared InlineWarning in five roles) into the page-address branch; storekeeper.tsx needed its import line joined (InlineWarning plus the 404 page). AST update (`graphify update .`): 8,387 nodes, 22,329 edges, 372 communities, 907 represented source files and 76 hyperedges.

### 2026-12-10 — CI restore drill uses Postgres 16 client tools

- CI now runs pg_dump and pg_restore from the postgres:16 image (PG_BIN wrappers, passed through turbo via `passThroughEnv`), because the ubuntu-26.04 runner's newer client wrote `SET transaction_timeout` that the 16 server refused; that one mismatch failed restore-drill steps 4 to 8 (the missing farm_sync and the 500s followed from it). Workflow-only change; AST refresh (`graphify update .`): 8,414 nodes, 22,325 edges, 385 communities, 908 represented source files and 76 hyperedges.
