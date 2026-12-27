#!/bin/sh
# Every picture as PNG: scripts/blender/all.sh <folder>. About twenty minutes on an M3; then node scripts/media.mjs <folder>.
cd "$(dirname "$0")" && export PYTHONDONTWRITEBYTECODE=1
run() { blender -b -P "$@" 2>&1 | grep -E "Error|Traceback|line [0-9]"; }
mkdir -p "$1/things" "$1/large"
run pictures.py -- --out "$1/things" --px 512 --samples 72
run pictures.py -- --out "$1/large" --list large.json --px 960 --samples 110
(cd ../.. && node scripts/ledger.mjs "$1/page.png")
for v in ledger door14 door16 pot barrow; do run scenes.py -- --view $v --page "$1/page.png" --out "$1/large/$v.png"; done
