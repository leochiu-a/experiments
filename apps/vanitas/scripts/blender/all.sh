#!/bin/zsh
# Everything the page shows, one picture at a time (about half an hour on an M3): ./all.sh <folder>
cd ${0:h}
for s in opening candle fruit glass watch flowers skull; do
  blender -b -P scenes.py -- --scene $s --out $1/scenes/$s --samples 88 && echo "done $s"
done
blender -b -P scenes.py -- --scene fruit --out $1/roll --roll --samples 40 && echo "done roll"
blender -b -P works.py -- --out $1/works --samples 48 && echo "done works"
