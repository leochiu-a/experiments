#!/bin/sh
# Every picture as PNG: scripts/blender/all.sh <folder>. Then node scripts/media.mjs <folder>.
cd "$(dirname "$0")" && export PYTHONDONTWRITEBYTECODE=1
mkdir -p "$1"
run() { blender -b -P "$@" 2>&1 | grep -E "Error|Traceback|line [0-9]"; }
for v in mash gravy greens pudding boat boat-top pod-top wafer-top herbs photo-flag photo-camp photo-fork; do run plate.py -- --view $v --out "$1/$v.png"; done
for n in 0 1 2 3 4 5; do run plate.py -- --view steam --n $n --out "$1/steam-$n.png"; done
run sprout.py -- --out "$1"
