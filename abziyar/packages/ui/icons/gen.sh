#!/bin/zsh
# usage: ./gen.sh <from-line> <to-line> ...  pairs; one codex job per range of list.tsv, in parallel. Writes svg/<name>.svg.
DIR=${0:A:h}
LOG=$(mktemp -d)
one() {
  local LIST=$(sed -n "$1,$2p" "$DIR/list.tsv" | awk -F'\t' '{print "- " $1 ".svg — " $3}')
  codex exec --skip-git-repo-check -c model_reasoning_effort=medium -s workspace-write -C "$DIR" \
"You are a senior icon designer (Apple SF Symbols team level) drawing a custom FILLED icon set for the Abziyar app. Read ./SPEC.md first and follow it exactly.
Then write each of these SVG files into ./svg/ (overwrite if present). Draw each one carefully by hand as path data (solid silhouettes, evenodd holes),
check the coordinates stay inside the live area, and keep the whole set visually consistent. Do not write any other
files and do not run scripts that fetch anything. When done, reply with the list of files written.

$LIST" < /dev/null > $LOG/log-$1.txt 2>&1
  echo "done $1-$2: $(tail -3 $LOG/log-$1.txt | tr '\n' ' ' | cut -c1-200)"
}
while [ $# -ge 2 ]; do one $1 $2 & shift 2; done
wait
