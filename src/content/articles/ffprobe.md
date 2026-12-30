---
title: "ffprobeの使い方｜動画の再生時間・解像度・FPS・コーデックを確認する"
date: 2024-02-22T19:00:00+09:00
updated: 2026-12-30T15:45:00+09:00
description: "FFmpeg付属のffprobeで動画の再生時間、幅・高さ、フレームレート、ビットレートを確認。JSON・フレーム・パケットの取得例付き。"
tags: []
categories: []
draft: false
legacySlug: ffprobe
image: "images/thumbnail/video_editor.webp"
---

動画が何秒あるか、縦横のサイズやフレームレートはいくつかを調べたいときは、FFmpeg付属の `ffprobe` が便利です。動画を書き換えず、メタデータやストリーム情報を取得できます。

## まず使うコマンド

以下では同じフォルダにある `input.mp4` を調べます。先に `ffprobe -version` で利用できるか確認してください。

### 再生時間（秒）

```bash
ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "input.mp4"
```

コンテナ全体の時間を秒で表示します。最初の映像ストリームの時間だけなら次のようにします。

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=duration -of default=noprint_wrappers=1:nokey=1 "input.mp4"
```

ファイル形式によって、コンテナと映像ストリームの長さは異なったり、`N/A` になったりします。

### 解像度・FPS・コーデック

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,avg_frame_rate,r_frame_rate -of default=noprint_wrappers=1 "input.mp4"
```

`width` と `height` は画素数です。スマートフォン動画など回転情報を持つ場合は実際の表示方向も確認します。平均フレームレートが `30000/1001` なら約29.97fpsです。可変フレームレートの動画では平均値だけで個々のフレーム間隔は判断できません。

### 全体のビットレート

```bash
ffprobe -v error -show_entries format=bit_rate -of default=noprint_wrappers=1 "input.mp4"
```

単位はbit/sです。映像だけでなく音声なども含むコンテナ全体の値です。

## JSONでまとめて取得する

```bash
ffprobe -v error -of json -show_format -show_streams "input.mp4"
```

動画処理のスクリプトでは、これをJSONとして読み取ると便利です。ファイルに含まれる音声・字幕などのストリームも確認できます。項目によって取得できない場合があるため、存在確認とエラー処理を忘れずに行います。

## フレーム・パケット単位で調べる

先頭付近のフレームタイプ（I/P/B等）を調べる例です。

```bash
ffprobe -v error -select_streams v:0 -read_intervals "%+3" -show_frames -show_entries frame=pict_type "input.mp4"
```

パケット情報を取得する場合はこちらです。

```bash
ffprobe -v error -select_streams v:0 -read_intervals "%+3" -show_packets "input.mp4"
```

PTSは表示時刻、DTSはデコード時刻を調べる手がかりになります。時間範囲はシークや形式の都合で厳密に3秒になるとは限りません。長時間動画では出力量が非常に大きくなるので、必要な範囲や項目だけを指定しましょう。

- [FFmpeg公式：ffprobe Documentation](https://ffmpeg.org/ffprobe.html)

※2026年12月に公式資料とコマンドの指定方法を見直しました。
