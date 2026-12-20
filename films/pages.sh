#!/bin/bash
# Re-encodes the case-page clips from the original recordings, keeping their file names.
# Silent, without metadata, at the original size.
set -e
cd "$(dirname "$0")"
source originals.sh
DIR=../public/assets/michaelmli/videos
for name in map profile chat value1 value2 value3 value4 warning guidance question-1 modified calibrate end-survey \
  full-happy-path full-error-path full-happy-path-singback-megan full-error-path-singback-megan hint-flow-2 retry-missed-questions; do
  src=$(original $name); out=$(ls $DIR/*-"$name"-transcode-*.mp4 | head -1)
  [ -f "$src" ] || { echo "missing original: $src"; exit 1; }
  case $name in
    value*|warning|guidance|question-1|modified|calibrate|end-survey) q="-crf 26";;          # filmed footage
    map|profile|chat) q="-crf 16 -r 30";;                                                    # phone screens
    *) q="-crf 20 -r 60 -tune animation";;                                                   # lesson screens
  esac
  before=$(stat -f %z "$out")
  ffmpeg -v error -y -i "$src" -an -map_metadata -1 -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -preset slow $q -pix_fmt yuv420p -g 60 -movflags +faststart "$DIR/.new.mp4"
  mv "$DIR/.new.mp4" "$out"
  echo "$name: $((before/1024)) KB -> $(( $(stat -f %z "$out")/1024 )) KB, $(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 "$out")"
done
