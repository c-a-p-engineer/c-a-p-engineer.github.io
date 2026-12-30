---
title: "Gitのindex.lock File existsエラーの対処｜削除する前に確認すること"
date: 2022-04-08T02:00:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "fatal: Unable to create '.git/index.lock': File exists. の原因と安全な切り分け。Gitの処理中にロックを削除しないための手順。"
tags: []
categories: []
draft: false
legacySlug: git-fatal-index.lock
image: "images/thumbnail/git.png"
---

Gitでpullやcommitを実行すると、次のエラーが出る場合があります。

```text
fatal: Unable to create '.git/index.lock': File exists.
```

Gitはインデックス（ステージング情報）を同時に変更しないようにロックファイルを作ります。操作の最中か、異常終了などで古いロックが残っている可能性があります。

## 1. Gitの作業が終わるのを待つ

別のターミナル、IDEのGit操作、コミットメッセージを編集しているエディターがないか確認します。処理中にはロックを削除しないでください。

## 2. 実際のロックの場所を確認する

対象リポジトリで実行します。worktreeなどでは単純な `.git/index.lock` とは異なる場合があります。

```bash
git rev-parse --git-path index.lock
```

## 3. 古いロックであることが確実な場合だけ削除

Git操作がすべて終了し、古いロックが残っていることを確認した場合に限り、先ほど表示されたindex.lockだけを取り除きます。

Linux/macOS（Bash等）の例：

```bash
lock_path=$(git rev-parse --git-path index.lock) && rm -i -- "$lock_path"
```

Windows PowerShellの場合は、表示されたパスを確認してから `Remove-Item -LiteralPath` でそのファイルだけを削除してください。インデックス本体や.gitディレクトリは削除しません。

その後 `git status` で状態を確認し、中断した処理を見直します。再度エラーが出る場合は、実行中のGit操作やファイルシステムの権限も確認します。

- [Git公式：git rev-parse](https://git-scm.com/docs/git-rev-parse)
- [Git公式実装：lockfile.h](https://github.com/git/git/blob/master/lockfile.h)
