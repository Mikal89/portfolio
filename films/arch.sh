#!/bin/bash
# The architecture films. Copies the real photographs and drawings into films/public/arch, then
# renders the 3D once for each project ("plates"). `node render.mjs koshi-tappu-en ...` adds the type.
# ORIGINALS may point at larger exports: aerial.jpg, hero-night.jpg, final-model.jpg.
set -e
cd "$(dirname "$0")"
SRC=../public/assets/michaelmli/images/architecture
mkdir -p public/arch
for f in koshi/idea-1c koshi/idea-1d koshi/sketch-2a koshi/sketch-2b koshi/sketch-2c koshi/test-model koshi/final-model koshi/tharu-airflow koshi/process-drawing koshi/experiential-drawing koshi/detail-wire theatre/function theatre/sunlight theatre/program theatre/precedent-obliques theatre/model-2 theatre/hero-night canopy/field-drawing canopy/field-model canopy/topo-1 canopy/circulation canopy/solar canopy/parti-1 canopy/parti-2 canopy/aerial; do
  cp "$SRC/$f-lg.jpg" "public/arch/$(basename $f).jpg"
done
# Only the lobby and theatre end of the long section, which is four times as wide as it is tall.
ffmpeg -v error -y -i "$SRC/theatre/long-section-lg.jpg" -vf "crop=iw*0.36:ih*0.76:0:0" -q:v 2 public/arch/long-section-crop.jpg
cp "$SRC/theatre/circulation-lg.jpg" public/arch/theatre-circulation.jpg # the culinary school has a circulation.jpg too
[ -n "$ORIGINALS" ] && cp "$ORIGINALS"/*.jpg public/arch/
[ "$1" = images ] && exit 0
node render.mjs plate-koshi plate-theatre plate-canopy --to public/arch
