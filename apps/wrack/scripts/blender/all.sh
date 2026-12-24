#!/bin/sh
# Renders everything, two at a time.
cd "$(dirname "$0")"
printf '%s\n' ${*:-boot chair bottle forks key} | xargs -P 2 -I{} blender -b -P things.py -- {} > /dev/null
