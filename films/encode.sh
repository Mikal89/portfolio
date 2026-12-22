#!/bin/bash
# Turns the masters in films/out into what the site ships: a full-size film for the case page,
# a light one for the desktop widget, and a poster.
set -e
cd "$(dirname "$0")"
OUT=../public/assets/films
mkdir -p $OUT
poster() { case $1 in nio) echo 6.2;; noteful) echo 4.4;; motionmend) echo 8.4;; bumble) echo 9.0;; koshi-tappu) echo 29.6;; folding-light) echo 33.8;; cascading-canopy) echo 28.6;; esac; }
# bash encode.sh [slug ...]: everything, or only the films named.
# The architecture films carry fine texture and grain, and have no widget version.
arch() { case $1 in koshi-tappu|folding-light|cascading-canopy) return 0;; esac; return 1; }
quality() { if arch $1; then echo "-vf hqdn3d=1.2:1:2:2 -crf 28"; else echo "-crf 25 -tune animation"; fi; }
for slug in ${@:-nio noteful motionmend bumble koshi-tappu folding-light cascading-canopy}; do
  for lang in en zh; do
    in=out/$slug-$lang.mp4
    ffmpeg -v error -y -i $in -c:v libx264 -preset slow $(quality $slug) -pix_fmt yuv420p -g 60 -movflags +faststart $OUT/$slug-$lang.mp4
    arch $slug || ffmpeg -v error -y -i $in -vf "fps=30,scale=720:-2:flags=lanczos" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -g 30 -movflags +faststart $OUT/$slug-$lang-small.mp4
    ffmpeg -v error -y -ss $(poster $slug) -i $in -frames:v 1 -vf "scale=1600:-2" -q:v 4 $OUT/$slug-$lang.jpg
    arch $slug || ffmpeg -v error -y -i $OUT/$slug-$lang.jpg -vf "scale=720:-2:flags=lanczos" -q:v 4 $OUT/$slug-$lang-small.jpg
  done
done
du -sh $OUT; ls -la $OUT
