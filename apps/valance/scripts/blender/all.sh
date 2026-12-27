#!/bin/sh
# Every picture as PNG: scripts/blender/all.sh <folder>. About forty minutes on an M3.
cd "$(dirname "$0")" && export PYTHONDONTWRITEBYTECODE=1
run() { blender -b -P yard.py -- "$@" 2>&1 | grep -E "Error|Traceback|line [0-9]"; }
for v in loop shed floor night signal tunnel buffers ground; do run --view $v --out "$1/$v.png"; done
run --view sprites --out "$1/sprites"
run --view wires --out "$1/scan"
run --view film --out "$1/film"
run --view tall --out "$1/tall" --every 2
