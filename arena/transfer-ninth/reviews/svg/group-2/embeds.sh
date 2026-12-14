set -eu
cd functional/$1
convert \( 1440x900/embedded.png -crop 1120x1040+0+0 +repage \) \( 390x640/embedded.png -crop 1120x1040+0+0 +repage \) \( 320x480/embedded.png -crop 1120x1040+0+0 +repage \) -bordercolor '#9aa' -border 2x2 -append embedding-comparison.png
du -h embedding-comparison.png
