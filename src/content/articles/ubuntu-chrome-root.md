---
title: "UbuntuでrootユーザーのChromeが起動しない原因｜安全な起動方法"
date: 2021-06-09T06:30:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "UbuntuでChromeをrootとして実行できない原因、通常ユーザーで起動する方法、no-sandboxを常用しない理由。"
tags: []
categories: []
draft: false
legacySlug: ubuntu-chrome-root
image: "images/thumbnail/delivered-by_orange_hex.png"
---

UbuntuでGoogle Chromeを起動できない場合、rootユーザーで実行していないか確認してください。Chromeのサンドボックスは、Webコンテンツ処理の権限を制限するための仕組みです。

## 1. 実行ユーザーを確認する

```bash
id -u
```

`0` ならrootです。通常のデスクトップユーザーでログインし、sudoを付けずにChromeを起動します。

```bash
google-chrome
```

Chromeのコマンド名はインストール方法によって異なります。

## 2. サンドボックスを無効にしない

以前は起動引数でサンドボックスを無効化する方法を紹介しましたが、ブラウザの重要な保護機能が失われます。通常のWeb閲覧では使用せず、起動スクリプトを書き換えることも避けます。

すでにスクリプトを変更している場合は、変更の内容を確認し、正規のパッケージ提供元から復旧することを検討してください。

## 3. コンテナや自動テストの場合

ブラウザを非rootユーザーで動かすことを第一に考えます。通常ユーザーでも起動に失敗する場合は、環境・ランタイムの設定やサンドボックスの要件を確認します。

- [Chromium公式：Linux sandboxing](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/linux/sandboxing.md)

※安全性を保つため、旧記事の保護機能を無効化する方法を改めました。Ubuntu実機での再試験はしていません。
