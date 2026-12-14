set -e
a=$1
for i in 1 2 3 4;do
 convert -background '#bbc4cb' -gravity North \( visual/$a/1440x900/step-$i.png -resize 900x \) \( visual/$a/390x640/step-$i.png -resize 344x \) visual/$a/320x480/step-$i.png -bordercolor '#bcc7ce' -border 4x4 +append row-$i.png
done
convert row-{1,2,3,4}.png -append -quality 85 $a-review.jpg
rm row-{1,2,3,4}.png
