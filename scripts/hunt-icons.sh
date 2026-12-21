#!/usr/bin/env bash
# Run from the repository root with ImageMagick 6.
set -eu
tmp=$(mktemp -d)
trap 'rm -f "$tmp"/*.png; rmdir "$tmp"' EXIT
convert src/villa/icons.webp -crop 256x256 +repage "$tmp/%d.png"
for index in 0 1 2 3 club dash; do
  src="$tmp/$index.png"
  if [[ ! -f "$src" ]]; then src="src/villa/$index.webp"; fi
  convert "$src" -background none -channel A -level 12%,98% +channel -trim +repage -resize 214x214 -gravity center -extent 256x256 \
    \( +clone -channel A -morphology Dilate Disk:8 +channel -fill '#110e21' -colorize 100 \) \
    +swap -compose over -composite "$tmp/o$index.png"
done
montage "$tmp"/o{0,1,2,3,club,dash}.png -tile 3x2 -geometry +0+0 -background none -quality 94 src/villa/actions.webp
