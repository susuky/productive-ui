#!/usr/bin/env bash
# Replay the observed cases against static builds. No product files are changed.
set -eu
here=$(cd -- "$(dirname -- "$0")" && pwd)
export SITE="${SITE:-$here/../reviewed-v20/site}"
export UPSTREAM="${UPSTREAM:-$here/../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor}"
export OUT="${OUT:-$here/replay}"
export WIDTHS="1440,390,320"
unset PREFIX CASES UPSTREAM_RUN
node "$here/fixtures.cjs"
node "$here/selection.cjs"
node "$here/hit.cjs"
case "${1:-short}" in
 short)
  /usr/bin/python3 "$here/readback.py"
  /usr/bin/python3 "$here/assess.py" --short
  ;;
 full)
  WIDTHS=1440 UPSTREAM_RUN=1 CASES=origin node "$here/extra-text.cjs"
  WIDTHS=1440 UPSTREAM_RUN=1 node "$here/hit.cjs"
  WIDTHS=1440 UPSTREAM_RUN=1 CASES=oldarrow,oldselection node "$here/finish.cjs"
  WIDTHS=1440 UPSTREAM_RUN=1 CASES=exact node "$here/retry.cjs"
  CASES=word,phonetic node "$here/texts.cjs"
  CASES=nav,other,metakeys,newtext node "$here/extra-text.cjs"
  CASES=files,idcase,tools,angle,draw node "$here/native.cjs"
  node "$here/color.cjs"
  node "$here/additional.cjs"
  CASES=numeric,rx,spin node "$here/numbers.cjs"
  PREFIX=recheck- CASES=basis,bound,negatives,exact,oldnav node "$here/retry.cjs"
  PREFIX=final- CASES=coord,pointer,composeForward node "$here/finish.cjs"
  node "$here/restart.cjs"
  /usr/bin/python3 "$here/readback.py"
  /usr/bin/python3 "$here/assess.py"
  ;;
 *) printf 'Use replay.sh short or replay.sh full\n' >&2; exit 2;;
esac
printf 'Results saved to %s/results.json\n' "$OUT"

