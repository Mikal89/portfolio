#!/bin/bash
# Cuts the source media for the films out of the site's own assets into films/public.
# Nothing here is drawn: every layer is a crop or a trim of a real screen, sketch or recording.
set -e
cd "$(dirname "$0")"
SRC=../public/assets/michaelmli
OUT=public
mkdir -p $OUT/nio $OUT/noteful $OUT/motionmend $OUT/bumble
img() { ls $SRC/images/$1*-aHR0cHM6.* | grep -v -- '-p-[0-9]*-' | head -1; }
source ./originals.sh
# The original recording when it is on this Mac, otherwise the copy the site ships.
vid() { local o; o=$(original "$1"); if [ -f "$o" ]; then echo "$o"; else echo "site copy used for $1" >&2; ls $SRC/videos/*-"$1"-transcode-*.mp4 | head -1; fi; }
ff() { ffmpeg -v error -y "$@"; }
# crop <image id> <w:h:x:y> <out>
crop() { ff -i "$(img "$1")" -vf "crop=$2" -frames:v 1 "$OUT/$3"; }
# clip <video> <start> <length> <speed> <extra filter> <out>: trims, retimes, upscales cleanly.
clip() { ff -ss "$2" -t "$3" -i "$(vid "$1")" -an -vf "setpts=(PTS-STARTPTS)/$4,$5,fps=60" -c:v libx264 -crf 12 -preset medium -g 10 -pix_fmt yuv420p "$OUT/$6"; }

# NIO. The finished screens share one map, so the cards lift off a clean plate.
BAKERY=$(img 68047fb6); TASKS=$(img 68047fea); REMIND=$(img 66e3c687); ROUTE=$(img 67a5206c)
ff -i "$TASKS" -i "$REMIND" -filter_complex \
  "[1]crop=740:460:1080:255[low];[1]crop=740:150:1080:262,vflip[hi];[0][hi]overlay=1080:108[a];[a][low]overlay=1080:255,format=rgb24" -frames:v 1 $OUT/nio/plate.png
ff -i "$BAKERY" -vf "crop=960:1089:963:114" -frames:v 1 $OUT/nio/bakery.png
ff -i "$TASKS" -vf "crop=660:572:1108:114" -frames:v 1 $OUT/nio/tasks.png
ff -i "$REMIND" -vf "crop=640:134:1120:115" -frames:v 1 $OUT/nio/pill.png
ff -i "$REMIND" -vf "crop=180:180:2662:1392" -frames:v 1 $OUT/nio/bell.png
crop 680482bd 782:711:1246:3530 nio/options.png
ff -i "$ROUTE" -vf "crop=2880:1778:71:91" -frames:v 1 $OUT/nio/route.png
cp "$(img 66e7ad3f)" $OUT/nio/board.jpg
python3 layers.py

# Noteful: three sketches, then the working prototype.
crop 6807ea53 1480:1030:0:0 noteful/sketch-sing.png
crop 6807ea53 1480:1020:0:1105 noteful/sketch-notes.png
crop 6807ea53 1130:590:3150:1500 noteful/sketch-tap.png
UP="scale=1920:936:flags=lanczos"
clip full-happy-path 23.6 8.6 1.75 "$UP" noteful/rhythm.mp4
clip full-error-path 8.2 7 1.6 "$UP" noteful/close.mp4
clip full-happy-path-singback-megan 19.6 9.4 2.1 "$UP" noteful/sing.mp4

# MotionMend: the concept film's own shots, and the haptic pattern from the design spec.
UP="scale=1920:1080:flags=lanczos"
clip value1 0.2 4.6 1.2 "$UP" motionmend/checkin.mp4
clip value2 2.3 4.6 1.15 "$UP" motionmend/demo.mp4
clip warning 3.2 3.4 0.8 "$UP" motionmend/warning.mp4
clip value3 1.3 4.2 1.2 "$UP" motionmend/guide.mp4
clip value4 0.2 2.2 1.2 "$UP" motionmend/done.mp4
clip value4 4.6 5.4 1.7 "$UP" motionmend/adjust.mp4
cp "$(img 66d94065)" $OUT/motionmend/haptics.png

# Bumble: grey mid-fi phones, then the recordings of the final prototype.
crop 66d29907 392:852:81:0 bumble/mid-map.png
crop 66d29907 392:852:527:0 bumble/mid-sheet.png
crop 66d29907 392:852:973:0 bumble/mid-spot.png
crop 66d29907 392:852:527:1447 bumble/mid-profile.png
crop 66d29907 392:852:973:1447 bumble/mid-match.png
UP="scale=1134:2160:flags=lanczos,unsharp=3:3:0.5"
clip map 2.6 6.2 1.7 "$UP" bumble/map.mp4
clip profile 0.6 5.6 1.6 "$UP" bumble/profile.mp4
clip profile 9.72 3 1 "$UP" bumble/match.mp4
clip chat 5.7 6.2 1.75 "$UP" bumble/chat.mp4
echo "prepared:"; du -sh $OUT
