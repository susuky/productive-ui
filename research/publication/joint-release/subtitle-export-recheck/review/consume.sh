set -e
date -u
ffmpeg -version | head -n1
ffprobe -version | head -n1
for src in desktop2.srt mobile320.srt mobile390.srt fresh2-continued.srt ../input/evening-final.srt minimal.srt; do
 target="srt-$(basename "$src" .srt)"
 ffprobe -v error -select_streams s -show_packets -show_data -show_frames -of json "$src" > "$target-ffprobe.json"
 ffmpeg -nostdin -v error -i "$src" -map 0:s:0 -c:s ass -f ass "$target.ass"
 ffmpeg -nostdin -v error -i "$src" -map 0:s:0 -c:s webvtt -f webvtt "$target.vtt"
 ffmpeg -nostdin -v error -f lavfi -i 'color=c=0x20273c:s=1100x340:r=10:d=11' -vf "subtitles=$src,select='eq(n,30)+eq(n,40)+eq(n,55)+eq(n,65)+eq(n,95)'" -fps_mode passthrough -threads 1 "$target-%d.png"
 echo "$src"
 grep '^Dialogue' "$target.ass"
done
date -u

