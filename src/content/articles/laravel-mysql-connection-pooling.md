---
title: "LaravelでMySQLのPDO接続を再利用する方法｜ATTR_PERSISTENTと接続プールの違い"
date: 2022-04-13T02:30:00+09:00
updated: 2026-12-30T15:45:00+09:00
description: "Laravelのconfig/database.phpでPDOの持続的接続を設定する方法。接続プールとの違い、接続数の確認とリスクを解説します。"
tags: []
categories: []
draft: false
legacySlug: laravel-mysql-connection-pooling
image: "images/thumbnail/laravel-l-slant.png"
---

LaravelからMySQLへ接続する際、接続を開き直すコストを抑えたい場合は、PDOの持続的接続（persistent connection）を検討できます。ただし **PDO::ATTR_PERSISTENTはアプリケーション全体で共有する接続プールではありません**。接続数が必ず減るわけでもありません。

## 1. 設定する

Laravelの `config/database.php` にある既存のmysql接続設定の `options` に追加します。SSL等の既存設定は残してください。

```php
'options' => extension_loaded('pdo_mysql') ? array_filter([
    PDO::MYSQL_ATTR_SSL_CA => env('MYSQL_ATTR_SSL_CA'),
    PDO::ATTR_PERSISTENT => true,
]) : [],
```

これは既存の設定ファイルの一部分です。LaravelやPHPのバージョンによってSSLオプションの書き方が違う場合は、利用中の設定を維持します。接続を作成する時点でオプションが渡る必要があります。

変更後、設定をキャッシュしていない開発環境では次のコマンドで古い設定キャッシュを取り除けます。

```bash
php artisan config:clear
```

本番で設定キャッシュを使っている場合は、通常のデプロイ手順で設定キャッシュを再構築し、長時間動くワーカーにも新しい設定を反映させます。

## 2. 何が再利用されるのか

- 同じPHPプロセスの中で、条件が一致する持続的接続を再利用する仕組みです。
- PHP-FPMなど複数のワーカーがある場合、ワーカーごとに接続が残ることがあります。
- 1つのリクエスト内で既存のDB接続を使ってSQLを何回実行しても、SQLのたびに必ず再接続するわけではありません。
- 処理終了後も接続が残り得るため、同時接続数が増える場合もあります。

## 3. 効果と副作用を確認する

まず検証環境で持続的接続を無効・有効にした場合の応答時間とMySQLの接続状況を同じ負荷で比較します。

```sql
SHOW GLOBAL STATUS LIKE 'Threads_connected';
SHOW GLOBAL STATUS LIKE 'Connections';
SHOW VARIABLES LIKE 'max_connections';
```

`Threads_connected` は現在の接続数、`Connections` は接続試行の累計なので、後者は測定区間の差を比較します。環境によっては状態の参照に権限が必要です。

PDOのドキュメントでは、持続的な接続を再利用すると一時テーブル、ロック、トランザクションなどの状態が残る可能性に注意を促しています。処理間の状態管理が必要です。

ワーカーをまたいで接続数を制限・管理したい場合は、DBプロキシや専用の接続プールを別途検討します。

## 参考

- [PHP公式マニュアル：PDO接続と接続管理](https://www.php.net/manual/ja/pdo.connections.php)
- [Laravel 12.x公式ドキュメント：Database](https://laravel.com/docs/12.x/database)
- [Laravel 12.x公式ドキュメント：Configuration](https://laravel.com/docs/12.x/configuration)

※2026年12月に公式資料を確認して、旧記事の「接続プーリング」の説明を訂正しました。本番DBでの負荷試験を実施したという意味ではありません。
