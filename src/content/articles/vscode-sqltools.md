---
title: "VS CodeでSQLを自動整形する方法｜SQLToolsと保存時フォーマット"
date: 2021-12-23T02:00:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "VS CodeでSQLToolsを導入してSQLファイルを整形する。既定フォーマッターと保存時の設定、DBへの接続情報を不要にする例。"
tags: []
categories: []
draft: false
legacySlug: vscode-sqltools
image: "images/thumbnail/Visual_Studio_Code_1.35_icon.svg"
---

VS CodeでSQLを書いていると、インデントや改行、大文字小文字を統一したくなります。SQLToolsはSQLを整形する機能を持つ拡張機能です。整形するだけなら、DBへの接続情報を設定する必要はありません。

## 1. SQLToolsを入れる

[Visual Studio Marketplace：SQLTools](https://marketplace.visualstudio.com/items?itemName=mtxr.sqltools) からインストールするか、VS Codeの拡張機能一覧でSQLToolsを検索します。

## 2. 保存時にSQLだけ整形する

プロジェクトの `.vscode/settings.json` に次の設定を追加します。すでに設定がある場合は既存JSONに項目を組み込んでください。

```json
{
  "[sql]": {
    "editor.defaultFormatter": "mtxr.sqltools",
    "editor.formatOnSave": true
  }
}
```

SQLToolsの設定からSQL方言、インデント幅、予約語の大文字・小文字などを調整できます。拡張機能のバージョンにより項目が変わるため、エディタの設定画面や公式案内を確認します。

## 3. SQLを整形する

```sql
SELECT t.a,t2.b FROM t INNER JOIN t2 ON t.id=t2.id_t;
```

SQLファイルを保存するか、エディタで「ドキュメントのフォーマット」を実行します。整形後の具体的な改行や大文字小文字は設定とバージョンによって異なります。

整形はSQLを実行することとは異なります。DBに接続してクエリを実行したい場合は対応ドライバを導入し、適切な権限で接続を設定します。旧記事のようにユーザー名やパスワードを共有する設定ファイルに直書きしないでください。

- [SQLTools公式GitHub](https://github.com/mtxr/vscode-sqltools)
- [VS Code公式：Basic editing](https://code.visualstudio.com/docs/editing/codebasics)

※拡張機能の参照リンクと設定の説明を見直しました。VS Code実機での再実行は未確認です。
