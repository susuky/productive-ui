set -eu
cd "$(dirname "$0")"
mkdir -p sheets
for alias in V01 V07 V19 V08; do
 for state in "$@"; do
  img=()
  for sz in 390x844 320x568 390x640 320x480; do img+=("$STAGE/$alias-$sz-$state.png"); done
  convert -background '#bcc1ca' -gravity north "${img[@]}" -bordercolor '#bcc1ca' -border 2 +append sheets/"$alias-$state-phones.png"
 done
 if [[ "$STAGE" == "visual" ]]; then 
  convert "visual/$alias-1440x900-initial.png" "visual/$alias-1440x900-active.png" -append "sheets/$alias-pc.png"
  convert "sheets/$alias-initial-phones.png" "sheets/$alias-active-phones.png" -append "sheets/$alias-phones.png"
  convert "visual/$alias-1440x900-open.png" "sheets/$alias-open-phones.png" -append "sheets/$alias-open.png"
 fi
done
