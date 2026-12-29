#!/usr/bin/env bash
# Joins the rendered chunks, puts the poster on frame 0, adds the soundtrack and encodes both files.
# scripts/finish.sh <chunk-dir> <out-dir> <poster-time> <name> <crf, or a bitrate such as 1560k for a fixed size> <preset> <audio-rate>
set -euo pipefail
dir=$1; out=$2; at=${3:-42.9}; mkdir -p "$out" build
n=$(ls "$dir"/chunk-???.mkv | wc -l); [ "$n" = 45 ] || { echo "only $n of 45 chunks"; exit 1; }
for c in "$dir"/chunk-???.mkv; do echo "file '$(realpath "$c")'"; done > "$dir/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$dir/list.txt" -c copy "$dir/all.mkv"
ffmpeg -v error -y -ss "$at" -i "$dir/all.mkv" -frames:v 1 "$out/poster.png"
graph="[0:v][1:v]overlay=0:0:enable='eq(n,0)':format=gbrp,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p[v]"
tags=(-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart)
encode() { # name crf-or-bitrate preset audio-rate
  local in=(-i "$dir/all.mkv" -i "$out/poster.png" -i build/mix.wav -filter_complex "$graph" -map '[v]') x="aq-mode=3:keyint=150:deblock=0,0" rate=(-crf "$2")
  if [[ $2 == *k ]]; then # two passes: the bits go where the picture needs them
    ffmpeg -v error -y "${in[@]}" -c:v libx264 -profile:v high -preset "$3" -b:v "$2" -pass 1 -passlogfile "$dir/pass" -x264-params "$x:psy-rd=0.6,0" -an -f null -
    rate=(-b:v "$2" -pass 2 -passlogfile "$dir/pass"); x="$x:psy-rd=0.6,0"
  fi
  ffmpeg -v error -y "${in[@]}" -map 2:a -c:v libx264 -profile:v high -preset "$3" "${rate[@]}" -x264-params "$x" -c:a aac -b:a "$4" -ar 48000 "${tags[@]}" -metadata title="yap & render" "$out/$1"; }
encode "$4" "$5" "$6" "$7"
ls -la "$out/$4"
