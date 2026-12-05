#!/bin/zsh
# usage: gen.sh <id> [<id> ...]   -- one codex image job per id, in parallel (adapted from brand/logo/explore/gen.sh)
# prompts come from prompts.json next to this script; images land in the same folder
DIR=/Users/danial/Documents/Project/Shrimp/brand/logo/reference/round-07/codex
REL=brand/logo/reference/round-07/codex
SP=${SP:-$(mktemp -d)}   # logs + timestamp marks
PROJ=/Users/danial/Documents/Project/Shrimp

one() {
  local ID=$1
  local PROMPT
  PROMPT=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));i=[x for x in d['items'] if x['id']==sys.argv[2]][0];print(i['prompt']+' '+d[i.get('suffix','common_suffix')])" "$DIR/prompts.json" "$ID")
  # optional "ref": reference image or list of images (paths relative to this folder) attached with -i
  local REF
  REF=$(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));i=[x for x in d['items'] if x['id']==sys.argv[2]][0];r=i.get('ref',[]);print('\\n'.join([r] if isinstance(r,str) else r))" "$DIR/prompts.json" "$ID")
  local IMGARG=() R
  for R in ${(f)REF}; do IMGARG+=(-i "$DIR/$R"); done
  local MARK=$SP/mark-$ID; touch $MARK
  codex exec "${IMGARG[@]}" --skip-git-repo-check -m gpt-6.1-sol -c model_reasoning_effort=high -s workspace-write -C $PROJ \
"Use your built-in image generation tool to generate exactly ONE square 1024x1024 image with the exact prompt below, unmodified. If images are attached, pass them to the image tool as reference images (in the order given). Do not write code and do not call any external API. After the image is generated, copy the generated PNG file to $REL/$ID.png (relative to the working directory) and reply with that path.

PROMPT: $PROMPT" < /dev/null > $SP/log-$ID.txt 2>&1
  if [ ! -s $DIR/$ID.png ]; then
    local NEW=$(find ~/.codex/generated_images -name '*.png' -newer $MARK 2>/dev/null | head -1)
    [ -n "$NEW" ] && cp "$NEW" $DIR/$ID.png
  fi
  if [ -s $DIR/$ID.png ]; then echo "OK $ID"; else echo "FAIL $ID"; grep -i error $SP/log-$ID.txt | tail -3; fi
}

for ID in "$@"; do one $ID & done
wait
echo "ALL DONE" | tee $DIR/.gen-done
