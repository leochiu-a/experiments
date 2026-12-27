#!/bin/zsh
# Every picture on the page, one after another: ./all.sh <folder> [more arguments for each, e.g. --scale 0.3 --samples 24]
cd ${0:h}
out=$1; shift
shoot() { blender -b --factory-startup -P shots.py -- "$@" | grep -iE "error|line [0-9]" ; echo "done $*[2] $*[4]" }
shoot --shot hero --out $out/hero-bare.png "$@"
shoot --shot hero --race 1 --out $out/hero-race.png "$@"
shoot --shot hero --ghost 1 --out $out/hero-ghost.png "$@"
shoot --shot pair --out $out/pair-off.png "$@"
shoot --shot pair --race 1 --out $out/pair-on.png "$@"
for s in wide grid_line visor egg_cup eye trail rest leaf cupback; do shoot --shot $s --out $out/$s.png "$@"; done
shoot --shot shells --out $out/shell "$@"
for s in works gingham wasp bathroom beach rain wallpaper flagged cabbage liquorice moon brass; do shoot --shot worn --name $s --out $out/worn-$s.png "$@"; done
shoot --shot turn --out $out/turn "$@"
