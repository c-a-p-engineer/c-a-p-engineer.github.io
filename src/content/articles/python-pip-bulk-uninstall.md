---
title: "pipでPythonパッケージを一括削除する方法｜仮想環境を安全に作り直す"
date: 2021-12-04T04:30:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "pipパッケージを一括削除する前に保存・対象環境を確認。venvを作り直す方法とpip uninstall -rを紹介。"
tags: []
categories: []
draft: false
legacySlug: python-pip-bulk-uninstall
image: "images/thumbnail/python-logo-master-v3-TM.png"
---

Pythonの依存関係を整理したい場合は、現在の環境を破壊せず、**新しい仮想環境を作る**のが安全です。Python本体やOSで管理している環境では、一括削除を実行しないでください。

## 1. 現在の環境を確認・記録

```bash
python -m pip --version
python -m pip list
python -m pip freeze > installed-packages-before.txt
```

出力されたパスが対象の仮想環境か確認します。保存した一覧は、導入済みの依存関係の記録であり、プロジェクトの直接依存を正確に示すロックファイルではありません。私的な配布元のURLなども含まれ得るため公開前に確認します。

## 2. 新しい仮想環境へ移行する（おすすめ）

```bash
python -m venv .venv-new
```

プロジェクトの正式な依存関係ファイルがある場合は、そこから新環境へインストールします。

```bash
# Linux/macOS
.venv-new/bin/python -m pip install -r requirements.txt
```

```powershell
# Windows
.venv-new\Scripts\python.exe -m pip install -r requirements.txt
```

## 3. どうしても同じ仮想環境から一括削除する場合

使い捨ての仮想環境であることを確認して、保存した一覧を見直した上で削除対象を選びます。

```bash
python -m pip uninstall -r installed-packages-before.txt
```

削除前の確認を省略しないでください。共有環境やOSのPythonに対する一括削除、`sudo pip` は避けます。必要なパッケージを戻したら `python -m pip check` で依存関係を確認します。

- [pip公式：uninstall](https://pip.pypa.io/en/stable/cli/pip_uninstall/)
- [Python公式：venv](https://docs.python.org/3/library/venv.html)

※旧記事の確認なしに一括削除する手順を安全な方法に変更しました。
