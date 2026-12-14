#!/bin/bash
sed "s/Path('core',a)/Path('corrections\/center',a)/" quantities.py > corrections/quantities.py
python3 quantities.py Z19 | cut -c1-154
python3 corrections/quantities.py Z19 | cut -c1-154
bash sheets.sh Z19
montage core/Z19/{1440x900,390x640}/W10-A4-*.png corrections/center/Z19/320x480/W10-A4-*.png -tile 3x -geometry '546x776+2+2' -background '#959595' -quality 90 core/Z19-corrected-paper.jpg
