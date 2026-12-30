---
title: "GitHubの非公開リポジトリをcloneする方法｜HTTPS・PAT・SSH"
date: 2021-06-11T17:30:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "GitHubのprivateリポジトリを安全にcloneするには。パスワードではなくトークン、GitHub CLIまたはSSHを利用する手順。"
tags: []
categories: []
draft: false
legacySlug: github-private-clone
image: "images/thumbnail/GitHub_Logo_White.png"
---

GitHubの非公開（private）リポジトリを取得するには、そのリポジトリの読み取り権限とGitの認証が必要です。HTTPSのGit操作では、GitHubのアカウントパスワードは使えません。トークンやSSHなどを利用します。

## HTTPSでcloneする

```bash
git clone https://github.com/OWNER/REPO.git
```

OWNERとREPOを対象のものに置き換えてください。認証入力が表示された場合はユーザー名とアクセストークンを使用します（ログインパスワードではありません）。必要な権限だけ持つトークンを作成し、利用できる場合はGit Credential Managerで安全に管理します。

トークンをURLやコマンドに直接書くと、履歴やGitの設定、ログに残るおそれがあるので避けましょう。

## GitHub CLIを使用する

GitHub CLIがインストール済みなら、ブラウザ認証を使えます。

```bash
gh auth login
gh repo clone OWNER/REPO
```

## SSHを使用する

GitHubにSSH公開鍵を登録済みなら、次の形式でも取得できます。

```bash
git clone git@github.com:OWNER/REPO.git
```

アクセスできない場合は、リポジトリ名・読み取り権限・認証しているアカウントを確認します。組織によってはトークンやSSH鍵の追加承認が必要です。

- [GitHub公式：GitHubへの認証について](https://docs.github.com/ja/authentication/keeping-your-account-and-data-secure/about-authentication-to-github)
- [GitHub CLI公式：gh repo clone](https://cli.github.com/manual/gh_repo_clone)

※初版のパスワードをURLに含める方法は廃止・情報漏えいの恐れがあるため改めました。
