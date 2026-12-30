---
title: "DockerfileのRUN exportで環境変数が残らない理由｜ENV・ARGの使い分け"
date: 2022-07-15T08:00:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "Dockerfileでexportが次のRUNに反映されない理由を解説。ENV、ARG、同一RUNでの一時設定、秘密情報の扱い。"
tags: []
categories: []
draft: false
legacySlug: docker-run-export
image: "images/thumbnail/docker.png"
---

Dockerfileで `RUN export MY_VAR=value` と書いても、別のRUN命令や起動したコンテナには環境変数が引き継がれません。exportはそのシェルと子プロセスだけに作用します。

## コンテナでも残したい値はENV

```dockerfile
FROM alpine:3
ENV APP_MODE=production
RUN echo "$APP_MODE"
CMD ["sh", "-c", "echo \"$APP_MODE\""]
```

```bash
docker build -t env-demo .
docker run --rm env-demo
```

ビルド時・起動時ともにproductionを表示する例です。ENVは同じビルドステージの後続命令とイメージの環境に残ります。

## RUNの中だけ必要な場合

```dockerfile
RUN export APP_MODE=build && echo "$APP_MODE"
```

次のRUNではその設定が解除されています。ビルド時の引数だけ必要なら `ARG` を検討します。コンテナ起動時に値を変えるには `docker run -e APP_MODE=development ...` などを利用します。

## 秘密情報はENVやARGに入れない

トークンやパスワードをENVやARGに書くとイメージやビルド履歴等から情報が露出する可能性があります。BuildKitのsecret mountなど専用の方法を使用します。

- [Docker公式：Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker公式：Build secrets](https://docs.docker.com/build/building/secrets/)

※初版ではGoの環境変数を例にしましたが、説明のため特定言語に依存しない例へ変更しました。Docker実機での再ビルドは未実施です。
