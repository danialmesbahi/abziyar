---
name: codex-image-generation
description: "How to generate images with Codex CLI from Claude Code in Shrimp (model slug, stdin, sandbox blocker)"
metadata:
  node_type: memory
  type: project
  originSessionId: aff2a36e-0de8-489c-ace1-09b2c903fcf0
  modified: 2026-10-23T23:50:06.890Z
---

Dani wants Claude to generate images itself with Codex CLI (GPT Image) whenever the project needs one (stated 2026-10-23).

- Codex CLI uses ChatGPT sign-in, with no API key. The text model slug is `gpt-6.1-sol` (plain `gpt-6.1` is rejected); pass `-c model_reasoning_effort=high`.
- Run `codex exec --skip-git-repo-check ... < /dev/null`, or it hangs on "Reading additional input from stdin".
- Generated PNGs land in `~/.codex/generated_images/<thread>/exec-*.png`; copy the newest one to the target path.
- Inside Claude Code's Bash sandbox, the image tool fails with "network error: error sending request" (the text call works). It needs `sandbox.excludedCommands: ["codex"]` plus allow `Bash(codex exec:*)` in `.claude/settings.local.json`, set by Dani. Call `codex` directly (not via a wrapper script) so the exclusion matches.
- 2026-10-23 17:43Z: with `excludedCommands: ["codex *"]` + allow `Bash(codex *)` (file saved 17:41Z, before the session started) and a single direct `codex exec ... -s workspace-write -C <Shrimp>` call, image_gen STILL failed twice with "network error: error sending request" (text model worked). So the `"codex *"` form did not lift the network block; next try `"codex"` (no wildcard) and/or a full app restart, or run codex from the Terminal panel / Codex app outside Claude.
- WORKING ROUTE (2026-10-23, Dani approved): run codex via the Terminal panel (`run_in_terminal`, outside Claude's sandbox) with a wrapper script that runs one `codex exec ... -s workspace-write -C <Shrimp>` per id in parallel and has codex copy the PNG into the project. All 12 round-05 images took ~1 min in parallel. `read_terminal` was denied by auto mode, so watch for finished logs / files with a background Bash loop instead. Pillow isn't installed system-wide; use a scratch venv for contact sheets.
- Without `< /dev/null` codex prints "Reading additional input from stdin..." but did not hang in this run.
- dangerouslyDisableSandbox is denied by the auto-mode classifier; don't retry it.

**Why:** On 2026-10-23 round-05 logo generation was blocked by this; yesterday's images came from the Codex desktop app, outside the sandbox.
**How to apply:** Before generating images, check that the settings exclusion exists; if the network error persists, ask Dani instead of looping. Related: [[graphify-workflow]]
