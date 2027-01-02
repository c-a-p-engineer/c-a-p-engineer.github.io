---
title: "GPUなしで車内放送を作ってみた。irodori-cpuなら11.64秒の音声が1.73秒！"
date: 2027-01-02T14:50:00+09:00
description: "日本語の音声合成Irodori-TTS v5をCPUだけで試しました。公式Python版とirodori-cpuの標準・fast-24kを同じ2文で実測。試聴、コマンド、計測用Pythonスクリプト付き。"
tags: [AI, Dots, 音声合成, Irodori-TTS]
categories: [AI]
draft: false
legacySlug: irodori-cpu
---

「つぎは、よこはまです。」

このひと言を作るのに、最初は約17秒。子どもが遊ぶ[なぞって！でんしゃ](/nazotte-train/)で駅を通るたびに待たされたら、次の駅に着いちゃう。

ところが、同じ文章を [irodori-cpu](https://github.com/nyosegawa/irodori-cpu) で試すと、**約0.40秒**。しかも、どちらもGPUなしです。

## まずは、同じ車内放送を聴き比べる

> まもなく横浜駅に到着します。お降りのお客様は、お忘れ物のないようにご注意ください。今日もご乗車いただき、ありがとうございました。

**標準デコーダー｜生成に2.86秒**

<audio controls preload="none" src="/audio/irodori-cpu/normal.mp3"></audio>

[標準版の音声を開く](/audio/irodori-cpu/normal.mp3)

**高速デコーダー（fast-24k）｜生成に1.73秒**

<audio controls preload="none" src="/audio/irodori-cpu/fast-24k.mp3"></audio>

[高速版の音声を開く](/audio/irodori-cpu/fast-24k.mp3)

どちらもAI合成音声で、長さは11.64秒。実在の人の録音は使わず、声はモデルにおまかせ。試聴用に各条件の最後の出力をMP3に変換しました。表示した生成時間は3回の中央値です。

## 高速版を使ったつもりが、もう一つ高速版があった

最初にDotsで動かしたのは、[Irodori-TTS v5 Small-MF](https://huggingface.co/Aratako/Irodori-TTS-v5-Small-MF)。少ないステップで音声を作れるモデルです。それでも公式Python版では、車内放送に約57秒かかりました。

そこでステップ数を4から2、さらに1まで減らしてみました。長文の結果は57.39秒、40.96秒、42.70秒。半分の回数にすれば半分の時間で済む、というわけではありませんでした。

次に変えたのは、モデルの動かし方です。**irodori-cpuはCPU向けに作られた別の実行プログラム**。さらに、最後に音の波形を作る処理を軽くするのが `fast-24k` です。

| 4ステップで比較 | 駅名案内（1.96秒） | 車内放送（11.64秒） |
| --- | ---: | ---: |
| 公式Python版 | 17.38秒 | 57.39秒 |
| irodori-cpu 標準 | 0.79秒 | 2.86秒 |
| irodori-cpu fast-24k | 0.40秒 | 1.73秒 |

長文の高速版は、音声の長さを生成時間で割ると **実時間の約6.7倍速**。1秒で約6.7秒ぶんの音声を作れた、という意味です。公式Python版と比べて6.7倍という意味ではありません。

## 自分で試すなら

今回使ったのは [v0.2.1のLinux x64版](https://github.com/nyosegawa/irodori-cpu/releases/tag/v0.2.1)。実行ファイルを展開し、PATHの通った場所に置いたら次のコマンドで試せます。モデルは約1.65GB、追加デコーダーは約37MB。初回はダウンロードの時間も見ておきましょう。

```bash
irodori-cpu pull irodori-tts-v5-mf fast-24k
irodori-cpu say irodori-tts-v5-mf \
  --voice none --steps 4 --seed 5731 --threads 4 \
  --codec-decoder fast-24k \
  --text "つぎは、よこはまです。" -o yokohama.wav
```

ここで「手元だともっと時間がかかるぞ」と思ったら、起動時間も測っていないか確認してみてください。上の `say` は1回ずつ起動します。表では、モデルを読み込んだまま、次々と文章を渡せる [worker](https://github.com/nyosegawa/irodori-cpu/blob/v0.2.1/docs/worker.md) を使いました。

[計測スクリプト（Python）](/audio/irodori-cpu/bench.py)を保存し、空の作業フォルダで `python bench.py` を実行すると、短文と長文のWAVが出力されます。[実際の計測ログ](/audio/irodori-cpu/measurements.txt)のBENCH行は、設定、試行番号、文番号、生成秒数、音声秒数、実時間に対する倍率、最初の音声が届くまでの秒数の順です。試行番号0はウォームアップです。

## 今回の測定条件と使いどころ

- DotsのLinuxクラウド環境、AMD EPYC 9V74。スマホや自宅PCの実測ではありません。
- C++版はQ8_0、INT8、4スレッド。公式Python版はPyTorch 2.10.0のCPU版、FP32、6スレッド、SilentCipher有効。精度や処理内容も違うので、言語だけの性能差ではありません。
- いずれもシード5731。初回の短文を除き、短文と長文を交互に3回ずつ合成。読み込みとファイル保存は除外し、C++版はリクエスト送信から全音声の受信完了までを測りました。高速デコーダーは24kHzで復元し、今回のworkerは48kHzに変換して返します。

私なら、動画の仮ナレーションやゲームに入れる放送の試作は、まず高速版でまとめて作ります。ただし、ブラウザで遊ぶ子どもに1.65GBのモデルをダウンロードしてもらう必要はありません。決まったセリフなら、作った音声だけをゲームに入れれば済みます。

今回の収穫は、ステップ数を削り続ける前に、**CPU向けの実行プログラムがないか探す**ことでした。
