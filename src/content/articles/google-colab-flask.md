---
title: "Google ColabでFlaskを起動してブラウザで表示する方法｜開発プレビュー"
date: 2024-04-09T19:00:00+09:00
updated: 2026-12-30T15:45:00+09:00
description: "ColabでFlaskアプリの動作を確かめる手順。serve_kernel_port_as_window、iframe、バックグラウンド起動と公開時の注意。"
tags: []
categories: []
draft: false
legacySlug: google-colab-flask
image: "images/thumbnail/python-logo-master-v3-TM.png"
---

Google ColabのノートブックからFlaskを起動し、ブラウザの別タブまたはノートブック内に表示する方法です。**一時的な開発・動作確認用のプレビュー**であり、誰でもアクセスできる本番公開サーバーを構築する手順ではありません。

## 1. Flaskをインストール

Colabのコードセルに貼り付けて実行します。

```python
%pip install flask
```

## 2. アプリを起動する

次のセルでFlaskを作り、別スレッドで起動します。デバッガと自動リロードは使用しません。

```python
from threading import Thread
from flask import Flask

app = Flask(__name__)
PORT = 7860

@app.route("/")
def hello_world():
    return "Hello, World!"

thread = Thread(
    target=lambda: app.run(
        host="127.0.0.1",
        port=PORT,
        debug=False,
        use_reloader=False,
    ),
    daemon=True,
)
thread.start()
```

`Running on http://127.0.0.1:7860` に相当する表示が出てから次に進みます。

## 3. ブラウザでプレビューする

別のタブで開く場合：

```python
from google.colab import output
output.serve_kernel_port_as_window(PORT)
```

ノートブック内に表示したい場合：

```python
from google.colab import output
output.serve_kernel_port_as_iframe(PORT)
```

通常はどちらか一方で十分です。「Hello, World!」が表示されたら確認完了です。

## 表示されない場合

- Flaskの起動ログにエラーがないか確認します。
- ポート番号が起動時と同じか確認します。
- 同じセルを再実行してポート使用中のエラーが出た場合は、保存が必要な作業を保存してからランタイムを再起動します。
- Colabのランタイムやブラウザの設定、利用制限によってプレビューが利用できない場合があります。

## 注意点

Flaskの開発サーバーを本番運用に使わないでください。Colabはノートブック用途のサービスであり、ランタイムは永続的ではありません。利用規約やプラン上の制限もあるため、常時稼働・一般公開が必要なら適切なホスティング環境へデプロイします。秘密情報をプレビュー画面やノートブックに出力しないことも重要です。

- [Google Colab公式：FAQ](https://research.google.com/colaboratory/faq.html)
- [Google Colab公式実装：ポート表示ユーティリティ](https://github.com/googlecolab/colabtools/blob/main/google/colab/output/_util.py)
- [Flask公式：Development Server](https://flask.palletsprojects.com/en/stable/server/)

※2026年12月に公式資料を確認し、旧記事のデバッグ設定と公開用途の説明を修正しました。Colab実環境での再実行は未確認です。
