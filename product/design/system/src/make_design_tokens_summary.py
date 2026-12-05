"""Generate project/design-tokens.summary.md from project/tokens.json.

Why: graphify skips files whose name contains "token" (tokens.json, tokens.css)
as possible secrets, and it does not graph data JSON or CSS. This plain Markdown
copy carries the design-token knowledge (colour, type, spacing, radius, shadow,
size, motion, z-index; day and night themes) into the knowledge graph.

Run from the project root:  python3 product/design/system/src/make_design_tokens_summary.py
Do not edit the output by hand; edit tokens.json and re-run.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent / "project"
SRC = PROJECT / "tokens.json"
OUT = PROJECT / "design-tokens.summary.md"


def cell(v) -> str:
    return str(v).replace("|", "\\|").replace("\n", " ")


def themed(value, theme: str) -> str:
    if isinstance(value, dict):
        return cell(value.get(theme, ""))
    return cell(value)


def simple_table(lines: list[str], title: str, tokens: list[dict]) -> None:
    lines += [f"## {title}", "", "| Token | Value | Usage |", "|---|---|---|"]
    for t in tokens:
        v = t.get("value")
        if isinstance(v, dict):
            v = " / ".join(f"{k}: {x}" for k, x in v.items())
        lines.append(f"| `{t['name']}` | `{cell(v)}` | {cell(t.get('usage', ''))} |")
    lines.append("")


def main() -> None:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    lines: list[str] = [
        "# Abziyar design tokens (generated summary)",
        "",
        f"Generated from `product/design/system/project/tokens.json` (version {data.get('version')}) "
        f"by `product/design/system/src/make_design_tokens_summary.py` on {date.today().isoformat()}. "
        "Do not edit by hand. tokens.json and tokens.css are the source of truth; this file exists "
        "so the design tokens are in the graphify knowledge graph (graphify skips files named *token*).",
        "",
        f"Design system: {data.get('name')}. Source note: {data.get('meta', {}).get('source', '')}.",
        "",
    ]

    color = data.get("color", {})
    themes = [t["id"] for t in color.get("themes", [])] or ["day", "night"]
    names = {t["id"]: t.get("name", t["id"]) for t in color.get("themes", [])}
    lines += ["## Colour", "",
              "Themes: " + ", ".join(f"{t} ({names.get(t, t)})" for t in themes) + ".", "",
              "| Token | " + " | ".join(f"{t}" for t in themes) + " | Usage |",
              "|---|" + "---|" * len(themes) + "---|"]
    for t in color.get("tokens", []):
        vals = " | ".join(f"`{themed(t.get('value'), th)}`" for th in themes)
        lines.append(f"| `{t['name']}` | {vals} | {cell(t.get('usage', ''))} |")
    lines.append("")

    typ = data.get("type", {})
    lines += ["## Type", ""]
    for f in typ.get("fonts", []):
        lines.append(f"- Font: {f.get('family')} (`{f.get('file')}`), weight {f.get('weight')}, {f.get('style')}")
    for k, v in typ.get("families", {}).items():
        lines.append(f"- Family `{k}`: `{cell(v)}`")
    lines.append("")
    for g in typ.get("groups", []):
        lines += [f"### Type group: {g.get('name')} (family {g.get('family')})", "",
                  "| Style | Size | Line height | Weight | Usage |", "|---|---|---|---|---|"]
        for s in g.get("styles", []):
            lines.append(f"| `{s.get('name')}` | {s.get('fontSize')} | {s.get('lineHeight')} | "
                         f"{s.get('fontWeight')} | {cell(s.get('usage', ''))} |")
        lines.append("")

    for key, title in [("spacing", "Spacing"), ("radius", "Radius"), ("shadow", "Shadow"),
                       ("size", "Size"), ("duration", "Motion duration"), ("easing", "Motion easing"),
                       ("zIndex", "Z-index")]:
        if data.get(key, {}).get("tokens"):
            simple_table(lines, title, data[key]["tokens"])

    OUT.write_text("\n".join(lines).rstrip() + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(lines)} lines)")


if __name__ == "__main__":
    main()
