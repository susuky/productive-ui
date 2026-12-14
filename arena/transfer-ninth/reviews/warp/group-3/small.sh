set -e
a=$1
dir=functional/$a
montage $dir/{1440x900,390x640,320x480}/{W01,W02-wide,W02-undo,W12-reopened}.png -tile 4x3 -geometry '360x310>+4+4' -background '#ddd' -quality 90 "$dir/proofs.jpg"
montage $dir/{1440x900,390x640,320x480}/W10-page-*.png -tile 3 -geometry '490x710>+4+4' -background '#ddd' -quality 87 "$dir/paper.jpg"
for d in "$dir"/{1440x900,390x640,320x480}; do
echo "$d"; grep -E '^Pages:|^Page size:' "$d/W10.info"; done
python3 readback.py "$a"
