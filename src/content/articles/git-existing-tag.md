---
title: "Gitのwould clobber existing tagを解決する｜タグを比較して安全にfetch"
date: 2022-02-23T11:00:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "git pullでタグの衝突が出たときの原因と、ローカル・リモートのタグ確認、指定タグだけを更新する手順。"
tags: []
categories: []
draft: false
legacySlug: git-existing-tag
image: "images/thumbnail/git.png"
---

Gitでpullやfetchをすると、同名タグの参照先が異なる場合に次のエラーが出ることがあります。

```text
! [rejected] v1.0.0 -> v1.0.0 (would clobber existing tag)
```

同じ名前のタグをリモートの内容で置き換えてよいか、Gitが自動的に判断できない状態です。まず差を確認しましょう。

## 1. タグを確認する

```bash
git rev-parse refs/tags/v1.0.0
git ls-remote --tags origin refs/tags/v1.0.0
```

例では `v1.0.0` を対象にしています。リモート名とタグを実環境に合わせます。注釈付きタグの参照先コミットとタグオブジェクトは別のため、タグ自体を比較します。

## 2. 置き換えてよい場合だけ更新する

リリースを管理する人とタグの付け直しが正しいことを確認してから、対象タグだけを更新します。現在のタグをローカルで別名として残す例です。

```bash
git tag v1.0.0-local-backup refs/tags/v1.0.0
git fetch origin +refs/tags/v1.0.0:refs/tags/v1.0.0
```

バックアップ名は未使用の名前を選んでください。リモートのタグはこの操作では変更されません。

旧記事の `git fetch --tags -f` は同じリモートの複数タグを強制更新する可能性があります。対象が明確な場合は上記のように範囲を絞ります。

- [Git公式：git fetch](https://git-scm.com/docs/git-fetch)
- [Git公式：git ls-remote](https://git-scm.com/docs/git-ls-remote)
