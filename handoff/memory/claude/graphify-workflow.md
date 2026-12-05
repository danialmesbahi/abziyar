---
name: graphify-workflow
description: Read before any Shrimp task — Graphify knowledge graph is mandatory for finding files/decisions and must be updated after every change.
metadata:
  node_type: memory
  type: feedback
  originSessionId: 5943f417-e4e2-43ca-854b-5f64e04a4aa8
  modified: 2026-11-08T10:09:25.328Z
---

Dani (2026-10-18) requires Graphify across the whole Shrimp project (brand, design, UX, product, code) to save tokens and keep the project map current.

- Graph lives in `/Users/danial/Documents/Project/Shrimp/graphify-out/` (graph.json, GRAPH_REPORT.md, graph.html). First built 2026-10-18: 157 files, 568 nodes, 25 communities.
- Before work: `graphify query "<question>"` / `path` / `explain` from the Shrimp folder instead of reading folders. GRAPH_REPORT.md only for broad overview.
- After any change: code → `graphify update .`; docs/notes/reports/decisions (most of this project) → `/graphify . --update` (semantic, uses subagents).
- Scope is set in `Shrimp\.graphifyignore`: images, PDFs, tmp/, and 20MB+ standalone HTML exports excluded (they were ~6M words, too costly). New heavy renders go there too.
- If an update is refused by the shrink guard, do not force it from a thread: a forced save needs Dani to press Allow at the Mac. Stop and report it.
- Binary outputs (PNG, SVG, PDF, PPTX) never become nodes on their own. Record what they are and why in `product/decision-log.fa.md`, so the graph reaches them through decision nodes.
- `graphify claude install` wrote the rules into `Shrimp\CLAUDE.md` and PreToolUse hooks into `Shrimp\.claude\settings.json`. Folder is not a git repo, so no commit hook.

**Why:** Dani wants agents to reach project context fast with fewer tokens and the map always up to date.
**How to apply:** every thread working in Shrimp queries the graph first and updates it as its last step.
