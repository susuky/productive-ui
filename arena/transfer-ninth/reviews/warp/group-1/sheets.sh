#!/bin/bash
cd core/$1
montage */W10-A4-*.png -tile 3x -geometry '590x834+2+2' -background '#929292' -quality 93 ../$1-paper.jpg
montage 1440x900/W02-wide.png 390x640/W02-wide.png 320x480/W02-wide.png 1440x900/W12-preview.png 390x640/W12-preview.png 320x480/W12-preview.png -tile 3x2 -geometry '700x478+2+2' -background '#929292' -quality 89 ../$1-design.jpg
