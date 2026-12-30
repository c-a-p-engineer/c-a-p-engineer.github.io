---
title: "Pythonのprintがすぐ表示されない時の対処｜flush=True・stdout.flush・-u"
date: 2024-09-24T01:00:00+09:00
updated: 2026-12-30T15:45:00+09:00
description: "Pythonの標準出力のバッファリングを解決する方法。printのflush=True、sys.stdout.write、Python -u、進捗表示の例。"
tags: []
categories: []
draft: false
legacySlug: python-sys-stdout-write-flush
image: "images/thumbnail/python-logo-master-v3-TM.png"
---

Pythonの長い処理やDocker、CIのログで、`print()` がなかなか表示されないことがあります。原因の一つは出力のバッファリングです。まずは **printにflush=Trueを指定する** のが簡単です。

## 1. printで即座に表示させる

```python
import time

print("Processing...", flush=True)
time.sleep(3)
print("Done", flush=True)
```

通常の `print()` は改行を追加します。端末では改行の時点で表示される場合が多い一方、ファイルやパイプでは出力がまとめられることがあります。

## 2. sys.stdout.write() と flush() を使う

`sys.stdout.write()` は改行を自動で追加しないので、出力を細かく制御したい場合に便利です。

```python
import sys

sys.stdout.write("Processing...")
sys.stdout.flush()
sys.stdout.write("\n")
sys.stdout.flush()
```

`flush()` はPython側の出力バッファを送り出します。それだけでログ収集システム側の遅延や、物理ディスクへの書き込み完了まで保証されるわけではありません。

## 3. スクリプト全体をバッファなしで起動する

コードを変えずに試すなら、次のようにPythonを起動します。

```bash
python -u script.py
```

環境変数 `PYTHONUNBUFFERED` を設定する方法もあります。長いバッチやコンテナのログで役立ちます。

## 4. 一行で更新する進捗表示

端末では改行の代わりに `\r` で行の先頭に戻り、進捗率を上書きできます。ファイルやログにリダイレクトした場合は行ごとの出力にします。

```python
import sys
import time

interactive = sys.stdout.isatty()

for i in range(0, 101, 10):
    if interactive:
        print(f"\r進捗: {i:3d}%", end="", flush=True)
    else:
        print(f"進捗: {i}%", flush=True)
    time.sleep(0.1)

if interactive:
    print()
```

通常のログには `print(..., flush=True)`、改行なしで細かく表示を更新するときには `sys.stdout.write()` と `flush()` を選びましょう。大量のログを毎回フラッシュすると性能に影響することもあります。

## 参考

- [Python公式：print](https://docs.python.org/3/library/functions.html#print)
- [Python公式：sys.stdout](https://docs.python.org/3/library/sys.html#sys.stdout)
- [Python公式：コマンドラインオプション（-u）](https://docs.python.org/3/using/cmdline.html)

※2026年12月に公式資料を確認し、より簡単なprintの指定と端末以外の進捗出力例を追加しました。
