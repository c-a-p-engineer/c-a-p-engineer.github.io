#!/usr/bin/env bash
# anima-cpu 標準配置後に実行。モデル重みは同梱していません。
set -euo pipefail
ANIMA_HOME="${ANIMA_HOME:-$HOME/anima}"
out="${1:-anima-cpu-peace.png}"
/usr/bin/time -p "$ANIMA_HOME/bin-lowmem/sd-cli" \
  --diffusion-model "$ANIMA_HOME/anima-q4.gguf" --llm "$ANIMA_HOME/qwen3-q4.gguf" \
  --vae "$ANIMA_HOME/vae.safetensors" --taesd "$ANIMA_HOME/taew.safetensors" \
  --mmap --attn-type flash \
  -p '1girl, original 14-year-old anime girl, wholesome comedic character, solo, Japanese TV anime screencap, anime coloring, crisp cel shading, strong clean lines, blond bob cut with saturated pink underlayer, blonde outer hair, red eyes, oversized baggy opaque ivory crew neck T-shirt, loose drop shoulder sleeves, simple dark casual knee-length shorts, white sneakers, clothed casually, comically slouching with hunched shoulders and rounded upper back, knees slightly bent, giving a two finger peace sign next to her face, mischievous goofy open-mouthed cackling grin, practically laughing, uneven grin, squinted laughing eyes, smile lines, cute but deliberately awkward comedy reaction, three-quarter full body eye-level view, outdoors on a neighborhood sidewalk by a railing in soft daylight, unobtrusive background, no text, no logo, age-appropriate outfit' \
  -W 448 -H 576 --steps 4 --hires --hires-width 896 --hires-height 1152 \
  --hires-sigmas 0.8,0.0 --cfg-scale 1 --sampling-method euler --scheduler beta \
  -t 4 -s 17044 -o "$out"
