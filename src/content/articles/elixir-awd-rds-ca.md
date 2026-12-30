---
title: "ElixirからAWS RDS PostgreSQLへTLS接続する方法｜CA証明書の検証"
date: 2024-07-26T02:20:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "AwsRdsCAStoreを使ってEcto/PostgrexのTLS証明書を検証する方法。sslオプションのバージョン違いと注意。"
tags: []
categories: []
draft: false
legacySlug: elixir-awd-rds-ca
image: "images/thumbnail/Official_Elixir_logo.png"
---

ElixirのEcto/Postgrexを利用してAWS RDS PostgreSQLへ接続するとき、証明書を検証することで意図しないサーバーへの接続を防ぎます。

## aws_rds_castoreを導入する

mix.exsの依存関係に追加します（ここでは1系を対象とします）。

```elixir
{:aws_rds_castore, "~> 1.2"}
```

```bash
mix deps.get
```

## runtime.exsの設定

AwsRdsCAStore.ssl_opts/1はデータベースURLまたはホスト名から証明書検証用のSSLオプションを返します。公式v1.2.2の例に沿った設定です。

```elixir
database_url = System.fetch_env!("DATABASE_URL")

config :my_app, MyApp.Repo,
  url: database_url,
  ssl: AwsRdsCAStore.ssl_opts(database_url),
  pool_size: String.to_integer(System.get_env("POOL_SIZE") || "10")
```

古いPostgrexでは `ssl: true` と `ssl_opts: AwsRdsCAStore.ssl_opts(database_url)` に分ける設定が必要な場合があります。利用中のPostgrex・Ectoのバージョンに合わせます。

接続URLには実際のRDSホスト名を使い、パスワードをソースに直接書き込まないでください。証明書エラーが出ても検証を無効にせず、CA・接続名・ライブラリの対応状況を確認します。

- [aws_rds_castore on Hex](https://hex.pm/packages/aws_rds_castore)
- [公式API：AwsRdsCAStore.ssl_opts/1](https://hexdocs.pm/aws_rds_castore/AwsRdsCAStore.html#ssl_opts/1)
- [AWS公式：Using SSL/TLS to encrypt a connection to a DB instance](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html)

※公式資料の新旧設定の違いとリンクを修正しました。実RDSへの接続試験は未実施です。
