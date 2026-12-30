---
title: "Pythonのpsycopg2でSQLを安全に実行する｜パラメータ化とエスケープ"
date: 2021-12-11T01:00:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "PostgreSQLに文字列や値を渡す際にpsycopg2のexecuteでパラメータを指定する方法。SQLインジェクション対策とテーブル名の扱い。"
tags: []
categories: []
draft: false
legacySlug: python-psycopg2-escape
image: "images/thumbnail/python-logo-master-v3-TM.png"
---

PythonからPostgreSQLへシングルクォートなどを含む文字列を渡す際、手作業でエスケープしてSQLを組み立てるのではなく、**psycopg2のパラメータ指定を使う**のが基本です。

## 値はexecuteの第2引数に渡す

```python
# connは接続済みのpsycopg2 connection
name = "O'Reilly"
with conn.cursor() as cur:
    cur.execute("SELECT %s", (name,))
    print(cur.fetchone())
```

`%s` はSQL文字列の中で引用符で囲まず、第2引数にはタプルを渡します。単一要素では末尾のカンマが必要です。

リストや辞書の値も手で変換せず、用途に合ったパラメータ形式を選びます。

```python
with conn.cursor() as cur:
    cur.execute("SELECT %(name)s", {"name": name})
    print(cur.fetchone())
```

リストを検索条件に使う例（usersテーブルがある場合）：

```python
with conn.cursor() as cur:
    cur.execute("SELECT id FROM users WHERE id = ANY(%s)", ([1, 2],))
    print(cur.fetchall())
```

## テーブル名やカラム名を動的に指定する

値のプレースホルダにテーブル名を渡すことはできません。許可済みの識別子には `psycopg2.sql.Identifier` を使います。

```python
from psycopg2 import sql

table = "users"  # アプリ側で許可した名前
query = sql.SQL("SELECT id FROM {}").format(sql.Identifier(table))
with conn.cursor() as cur:
    cur.execute(query)
```

Pythonの文字列連結・f文字列でユーザーの入力をSQLに埋め込むのは避けます。初版の独自文字列変換関数は、文字コードの変換や型の扱いで問題が起きるため削除しました。

- [Psycopg公式：Basic module usage](https://www.psycopg.org/docs/usage.html)
- [Psycopg公式：SQL composition](https://www.psycopg.org/docs/sql.html)

※psycopg2 2系の説明です。現在の公式資料に基づく例で、実DB試験は未実施です。
