#!/bin/bash
# Runs the independent GPT review of the Abziyar final UI, one batch of screenshots at a time,
# then one synthesis pass. Safe to re-run: finished batches are skipped.
# Usage: bash run_codex.sh            (from this folder)
set -u
cd "$(dirname "$0")"
MODEL="${MODEL:-gpt-6.1-sol}"
mkdir -p out
for list in batches/*.txt; do
  name="$(basename "$list" .txt)"
  if [ -s "out/$name.md" ]; then echo "skip $name"; continue; fi
  args=()
  while IFS= read -r f; do [ -n "$f" ] && args+=("--image=$f"); done < "$list"
  echo "== $name (${#args[@]} images)"
  codex exec -m "$MODEL" -c model_reasoning_effort=high --skip-git-repo-check --sandbox read-only \
    --output-last-message "out/$name.md" "${args[@]}" "$(cat "prompts/$name.md")" > "out/$name.log" 2>&1 \
    || echo "!! $name failed, see out/$name.log"
done
if [ ! -s out/REVIEW.md ]; then
  echo "== synthesis"
  codex exec -m "$MODEL" -c model_reasoning_effort=high --skip-git-repo-check --sandbox read-only \
    --output-last-message out/REVIEW.md \
    "Read BRIEF.md and every out/b*.md file (batch reviews of the Abziyar final UI). Merge them into ONE final review: a 6-line verdict, then one markdown table of all findings (dedupe, keep the most severe wording, keep board ids, sort P0 then P1 then P2), then the 5 most important cross-cutting recommendations. Do not add new findings that are not in the batch files." \
    > out/REVIEW.log 2>&1 || echo "!! synthesis failed, see out/REVIEW.log"
fi
ls -la out
