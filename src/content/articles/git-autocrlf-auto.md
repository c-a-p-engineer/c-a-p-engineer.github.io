---
title: "Gitでcore.autocrlf=falseなのにCRLFになる原因｜.gitattributesと改行コードの確認"
date: 2021-11-07T16:00:00+09:00
updated: 2026-12-30T15:45:00+09:00
description: "Gitで改行コードが変わる原因をcore.autocrlfと.gitattributesから切り分ける方法。git ls-files --eolと安全な統一手順。"
tags: []
categories: []
draft: false
legacySlug: git-autocrlf-auto
image: "images/thumbnail/git.png"
---

WindowsとLinuxで同じGitリポジトリを使うと、`core.autocrlf=false` に設定していても改行コードが変わることがあります。まず **.gitattributesのtext属性、eol属性と有効なGit設定** を調べます。

## 1. 有効な設定・改行コードを確認する

```bash
git config --show-origin --get-all core.autocrlf
git config --show-origin --get-all core.eol
git ls-files --eol
git check-attr --all -- path/to/file.txt
```

最後のパスは対象ファイルに置き換えてください。global設定だけを見ると、リポジトリやシステム側の設定を見落とします。

`git ls-files --eol` では `i/lf`（インデックス内）、`w/crlf`（作業ツリー内）のように表示されます。末尾の属性情報も確認します。

## 2. core.autocrlf と .gitattributes の違い

- `true`：基本的にテキストの改行を格納時LFに正規化し、作業ツリーではCRLFを使う設定。
- `input`：格納時の正規化は行い、チェックアウト時のCRLF変換は行わない設定。
- `false`：この設定による自動変換を無効にする。ただし属性による変換は別です。

次のような .gitattributes があると、Gitがテキストと判定したファイルに正規化が適用されます。

```gitattributes
* text=auto
```

これは `core.autocrlf=false` を指定していても起こり得ます。ただしこれだけで必ずCRLFになるとは限りません。作業ツリー側の改行はeol属性、Git設定、OSなどの条件に左右されます。

## 3. プロジェクトで改行コードを統一する

原則LFにしたい場合の .gitattributes の例です。`text=auto` を利用してバイナリを一律テキスト扱いしないようにします。

```gitattributes
* text=auto eol=lf
*.bat text eol=crlf
*.cmd text eol=crlf
*.png -text
```

これは例です。プロジェクトで必要な例外を調整してください。

既存ファイルも正規化する場合は、未コミットの変更がない作業ブランチを用意し、チームの合意を得たうえで実行します。

```bash
git add .gitattributes
git add --renormalize .
git diff --cached --stat
git diff --cached
```

意図しない変更があればコミットせずに確認します。正規化だけの変更を分けておくとレビューしやすくなります。既存リポジトリを削除して取得し直す必要はありません。作業ツリーへ新しい属性を反映するときも、未保存の変更を失わないようにしてください。

## 参考

- [Git公式：gitattributes](https://git-scm.com/docs/gitattributes)
- [Git公式：git config](https://git-scm.com/docs/git-config)
- [Git公式：git ls-files](https://git-scm.com/docs/git-ls-files)

※2026年12月に公式資料を確認し、設定の優先関係と既存ファイルの安全な扱いを修正しました。
