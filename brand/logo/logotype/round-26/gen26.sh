#!/bin/zsh
# usage: gen26.sh <id> [<id> ...]  -- one codex image job per id, in parallel; prompts from prompts.json here
DIR=/Users/danial/Documents/Project/Shrimp/brand/logo/logotype/round-26
PROJ=/Users/danial/Documents/Project/Shrimp
SP=$DIR/.logs; mkdir -p $SP
one() {
  local ID=$1 PROMPT REF IMGARG=() R
  PROMPT=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));print([x for x in d['items'] if x['id']==sys.argv[2]][0]['prompt'])" "$DIR/prompts.json" "$ID")
  REF=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));print('\n'.join([x for x in d['items'] if x['id']==sys.argv[2]][0]['ref']))" "$DIR/prompts.json" "$ID")
  for R in ${(f)REF}; do IMGARG+=(-i "$R"); done
  local MARK=$SP/mark-$ID; touch $MARK
  codex exec "${IMGARG[@]}" --skip-git-repo-check -m gpt-6.1-sol -c model_reasoning_effort=high -s workspace-write -C $PROJ \
"Use your built-in image generation tool to generate exactly ONE image (square 1024x1024 or landscape 1536x1024) with the exact prompt below, unmodified. Pass both attached images to the image tool as reference images: image 1 is the locked shrimp symbol (reproduce it faithfully to the LEFT of the word), image 2 is only a style reference logotype whose letters must NOT be copied. Do not write code and do not call any external API. After the image is generated, copy the generated PNG file to brand/logo/logotype/round-26/$ID.png (relative to the working directory) and reply with that path.

PROMPT: $PROMPT" < /dev/null > $SP/log-$ID.txt 2>&1
  if [ ! -s $DIR/$ID.png ]; then
    local NEW=$(grep -o '/Users/danial/.codex/generated_images/[^ ]*\.png' $SP/log-$ID.txt | tail -1)
    [ -n "$NEW" ] && [ -s "$NEW" ] && cp "$NEW" $DIR/$ID.png
  fi
  if [ -s $DIR/$ID.png ]; then echo "OK $ID"; else echo "FAIL $ID"; grep -iE 'error|quota|limit|refus' $SP/log-$ID.txt | tail -3; fi
}
for ID in "$@"; do one $ID & done
wait
echo "ALL DONE $*" > $SP/done-$(date +%s).txt
echo "ALL DONE"
