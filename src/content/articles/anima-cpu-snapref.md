---
title: "金髪・赤目を書かなくても、こぴぺたんになった。DotsでSnapRef v3を試してみた"
date: 2026-12-29T15:01:00+09:00
description: "Dotsのクラウドでanima-cpu v1.2とSnapRef v3を実行。画像を1枚お手本にすると同じプロンプトでどこまでキャラの特徴を引き継げるか、CPUだけで比較しました。"
tags: [AI, Dots, Muse, 画像生成, anima-cpu, SnapRef]
categories: [AI]
draft: false
legacySlug: anima-cpu-snapref
image: /images/anima-cpu-snapref/comparison.webp
---

前回の[anima-cpuをGPUなしで試した記事](/anima-cpu-dots/)では、Dotsのクラウドで `anima-cpu` を動かして、GPUなしでアニメ絵を生成しました。[前回記事のMarkdown版](https://raw.githubusercontent.com/c-a-p-engineer/c-a-p-engineer.github.io/7f0e56fcfbbb254be0c7418c91d722b285af9221/src/content/articles/anima-cpu-dots.md)もあります。今回はその続きです。**同じキャラを別の場面で描きたいとき、原画を1枚渡すだけでどこまで似るのか？** こぴぺたんで試してみました。

## 先に結果。右はちゃんと、こぴぺたん

![左はSnapRefなしの暗い髪の人物。右はSnapRefありで金髪、赤目、ピンクのインナーカラーと眼鏡を引き継いだ人物。](/images/anima-cpu-snapref/comparison.webp)

左右の**生成結果**は同じプロンプト・シードです。指示したのは「窓辺でノートPCを使う人」といった場面や服装。髪色、目の色、眼鏡、ストラップは書いていません。

- **SnapRefなし（左）：** 暗い髪で眼鏡のない、別の人物になりました。
- **SnapRefあり（右）：** 金髪ボブ、赤目、ピンクのインナーカラーに加えて、黒縁眼鏡とストラップも残りました。
- **変わったもの：** 正面の立ち絵から、座ってPCを使う斜め向きの構図に。服はフード付きのカジュアルな装いに変わりました。原画をそのまま貼ったわけではありません。

## SnapRefって何？

[SnapRef](https://github.com/ArcAnima/SnapRef)は、画像生成モデルAnimaに「この画像をお手本にして」と伝えるための追加モデルです。今回はキャラ専用のLoRAを用意したり、学習し直したりせず、原画の顔まわりを切り出した画像を1枚渡しました。

[anima-cpu v1.2](https://github.com/sepiablue-ai/anima-cpu/tree/v1.2)とSnapRef v3を組み合わせて試しました。今回の方法ではComfyUIもGPUも使いません。

## Dotsに頼むなら、このままコピペ

自分が使ってよい参照画像を1枚添付して、次のように頼みます。

```text
添付画像のキャラクターを参照して、anima-cpu v1.2のSnapRef v3で画像を作って。
場面は、観葉植物のある部屋の窓辺で、ノートPCを使いながらこちらを見て微笑む。
バストアップ、斜め向き、アニメ調。髪色、目の色、眼鏡はプロンプトに書かないで。
参照なし・ありを、どちらも512×640、6ステップ、シード727で1枚ずつ生成。
画像を並べ、モデル取得時間を除いた生成コマンドの実行時間を教えて。
```

### Museに貼る文

配布元はMuseでの動作を報告していますが、**この記事の比較と実測はDotsのみ**です。

```text
添付画像のキャラクターをお手本に、次のリポジトリのv1.2とSnapRef v3を使って、CPUだけで画像を生成して。
https://github.com/sepiablue-ai/anima-cpu
窓辺でノートPCを使う斜め向きのアニメ絵。髪色、目の色、眼鏡はプロンプトに書かないで。
参照なし・ありを512×640、6ステップ、シード727で1枚ずつ出して比較して。
```

## Linuxで自分で試すなら

配布元の手順に従い、Linux x86-64環境で実行します。初回はモデル一式に加えて、SnapRef v3のファイルを約764 MB取得します。

```bash
git clone --branch v1.2 --depth 1 https://github.com/sepiablue-ai/anima-cpu.git
ANIMA_HOME="$HOME/anima" bash anima-cpu/install.sh --snapref
```

参照画像を `$HOME/anima/refs/reference.png` に置きます。なるべく1人だけ写り、顔と髪が分かる画像がおすすめです。次の比較では入力画像を外す以外、設定をそろえています。

```bash
cd "$HOME/anima"
mkdir -p refs/cache outputs

PROMPT='1girl, solo, adult woman, anime key visual, upper body, three-quarter view, looking at viewer, cheerful smile, fully clothed, crew neck shirt and casual hoodie, sitting at a laptop in a cozy home office with green plants, softly lit by a daylight window, clear expressive eyes, delicate lineart, soft cel shading'

args=(--diffusion-model anima-q4.gguf --llm qwen3-q4.gguf
      --vae vae.safetensors --taesd taew.safetensors --mmap --attn-type flash
      -p "$PROMPT" -W 512 -H 640 --steps 6 --cfg-scale 1
      --sampling-method euler --scheduler beta -t 4 -s 727)

time SD_SNAPREF_CACHE=refs/cache bin-lowmem/sd-cli "${args[@]}" \
  -r refs/reference.png --snapref snapref_v3.safetensors -o outputs/with.png
time bin-lowmem/sd-cli "${args[@]}" -o outputs/without.png
```

## CPUでどれくらいかかった？

| 条件 | 画像保存まで |
| --- | ---: |
| SnapRefなし | 53.5秒 |
| SnapRefあり | 71.8秒 |

Dotsのクラウドで各1回、512×640・6ステップ・CPU 4スレッド指定。時間は生成コマンドの起動から画像保存までで、ダウンロード・インストールは含みません。今回の差は約18秒。参照の解析結果はキャッシュできるので、同じ参照で2枚目を出すときは再利用できます。今回の計測でのキャッシュ状態は未確認です。

## どんなときに使いたい？

私はまず、同じキャラでブログの挿絵や、表情・ポーズ違いを作るのに使いたいです。反対に、厳密な三面図や社員証の細かい文字まで保証するものではありません。似ていても、公開前には顔・髪・小物が意図どおりか見比べます。

**利用条件：** モデルとアダプターには非商用ライセンスがあります。モデルを使う行為と生成画像の利用は同じ扱いとは限りません。業務や販売に使う前に、[Animaの配布元](https://huggingface.co/circlestone-labs/Anima)と[SnapRef v3のモデルカード](https://huggingface.co/0ppxnhximxr/snapref-v3#license)で条件を確認してください。

