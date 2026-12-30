---
title: "GitHub Actionsで成果物を保存・ダウンロードする方法｜upload-artifact v4"
date: 2021-06-19T02:30:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "GitHub Actionsでテスト結果やビルド成果物をArtifactsとして保存。upload-artifact v4の例、保存期間、機密ファイルの注意。"
tags: []
categories: []
draft: false
legacySlug: github-actions-artifact
image: "images/thumbnail/GitHub_Logo_White.png"
---

GitHub Actionsで生成したテスト結果、ログ、ビルド成果物をリポジトリにコミットせず保存するにはArtifactsを使います。

## 最小のワークフロー

`.github/workflows/artifact.yml` に次のように記載します。この例は `test/*` にマッチするブランチへのpushで起動し、3日間成果物を保存します。

```yaml
name: upload-artifact-sample
on:
  push:
    branches:
      - 'test/*'
jobs:
  artifact-sample:
    runs-on: ubuntu-latest
    steps:
      - name: Create output
        run: echo "Hello, World" > hello.txt
      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: hello
          path: hello.txt
          retention-days: 3
          if-no-files-found: error
```

ここではGitHub.comでのv4形式の例を示します。使っている実行環境とバージョンの対応は公式リポジトリを確認してください。GitHub Enterprise Serverでは対応状況が異なります。

## ダウンロードする

リポジトリのActionsタブから対象の実行を開き、Artifacts欄で成果物を取得できます。保存期限を過ぎたり、実行や成果物が削除されたりすると取得できません。

## 注意点

- 同一ワークフロー内で同名のv4成果物に追加アップロードすることはできません。名前を分けるか、まとめてアップロードします。
- 保存期間はリポジトリや組織の設定によって制限されます。
- 秘密情報や個人情報を含むファイルは保存対象から外し、リポジトリへのアクセス権限を確認します。

- [GitHub公式：Storing and sharing data from a workflow](https://docs.github.com/en/actions/using-workflows/storing-workflow-data-as-artifacts)
- [actions/upload-artifact公式](https://github.com/actions/upload-artifact)

※初版のv2.2.0からv4形式へ修正しました。例のワークフローは新規実行していません。
