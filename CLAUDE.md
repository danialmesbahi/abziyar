## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships. It covers ALL project knowledge, not only code: brand, logo, colour, design system, UX, final UI, product specs and decisions, research, and tools.

Rules (they apply to every task in every area: brand, design, UX, product, research, code):
- Before starting any task, read the graph first instead of browsing folders. When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search, folder listing or file read. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output. Read raw files only for lines the graph or an earlier read already located. Put this rule in every subagent prompt that explores the project.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw folder browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture or project review, or when query/path/explain do not surface enough context.
- After any change that adds or changes files, notes, reports, decisions or code, run `/graphify . --update` (incremental semantic update: picks up docs, markdown, HTML and code). `graphify update .` alone is AST-only (code files, no API cost) and does NOT pick up docs or notes, so use it only after code-only changes.
- Keep graph scope in .graphifyignore (heavy renders, images, archives and nested graphify-out folders stay out). graphify skips any file whose name contains "token" as a possible secret, so design tokens enter the graph through product/design/system/project/design-tokens.summary.md; after changing tokens.json re-run `python3 product/design/system/src/make_design_tokens_summary.py` before updating the graph.
- Log each graph refresh in graphify-out/UPDATE-LOG.md (date, what changed, node/edge/community/source-file counts).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

قانون فارسی: قبل از هر کاری در هر بخش (برند، طراحی، UX، محصول، کد) اول گراف گرافیفای را بخوان، و بعد از هر تغییر در فایل، نوت، گزارش، تصمیم یا کد، دستور /graphify . --update را اجرا کن تا گراف همیشه به‌روز بماند.
