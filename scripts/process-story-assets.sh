#!/bin/zsh
# Process raw scroll-story assets into web-ready form.
#   loops:   self-crossfade -> seamless repeating mp4 (seam softened by construction)
#   posters: first frame of each processed loop -> AVIF
#   trans:   50 AVIF scrub frames (desktop 1920w, mobile 960w)
# Usage: scripts/process-story-assets.sh
set -e
setopt null_glob
cd "$(dirname "$0")/.."

RAW=assets/raw/story
OUT=site/public/story
XFADE=0.75

mkdir -p $OUT/loops $OUT/posters

for n in 1 2 3 4; do
  in=$RAW/loop-$n.mp4
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $in)
  # xfade(main=[XFADE..dur], head=[0..XFADE]) -> first frame == last frame == input[XFADE]
  offset=$(echo "$dur - 2*$XFADE" | bc)
  echo "== loop-$n (dur=$dur, xfade offset=$offset)"
  ffmpeg -y -v error -i $in -filter_complex \
    "[0:v]trim=start=$XFADE,setpts=PTS-STARTPTS[main];[0:v]trim=duration=$XFADE,setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=$XFADE:offset=$offset,scale=1920:-2,format=yuv420p[v]" \
    -map "[v]" -an -c:v libx264 -crf 22 -preset slow -movflags +faststart $OUT/loops/loop-$n.mp4
  ffmpeg -y -v error -i $OUT/loops/loop-$n.mp4 -frames:v 1 -vf scale=1600:-2 \
    -c:v libaom-av1 -crf 38 -b:v 0 -still-picture 1 $OUT/posters/$n.avif
done

for n in 1 2 3; do
  in=$RAW/trans-$n-$((n+1)).mp4
  for size in desktop mobile; do
    [[ $size == desktop ]] && { w=1920; crf=40; } || { w=960; crf=46; }
    dir=$OUT/trans-$n/$size
    mkdir -p $dir && rm -f $dir/frame_*.avif $dir/frame_*.png
    echo "== trans-$n $size"
    # image2 can't mux AVIF sequences: extract PNGs, then convert each (parallel)
    ffmpeg -y -v error -i $in -vf "fps=10,scale=$w:-2" $dir/frame_%03d.png
    ls $dir/frame_*.png | xargs -P 6 -I{} sh -c 'f="{}"; ffmpeg -y -v error -i "$f" -c:v libaom-av1 -crf '"$crf"' -b:v 0 -still-picture 1 -cpu-used 6 "${f%.png}.avif" && rm "$f"'
  done
done

echo "--- sizes ---"
du -sh $OUT/loops $OUT/posters $OUT/trans-* | cat
echo "--- frame counts ---"
for n in 1 2 3; do echo "trans-$n: $(ls $OUT/trans-$n/desktop | wc -l | tr -d ' ') desktop / $(ls $OUT/trans-$n/mobile | wc -l | tr -d ' ') mobile"; done
