---
title: "MySQLのパスワードに記号がある場合の接続方法｜ERROR 1045の確認"
date: 2022-09-22T18:00:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "mysqlコマンドで特殊文字が入ったパスワードが通らない時の対処。対話入力と安全な認証情報の管理、ERROR 1045の切り分け。"
tags: []
categories: []
draft: false
legacySlug: mysql-command-password-escape
image: "images/thumbnail/powered-by-mysql-167x86.png"
---

MySQLのパスワードに記号が含まれると、シェルによっては記号が別の意味に解釈される場合があります。**パスワードをコマンドに書かず、入力を求める方法が簡単で安全です。**

```bash
mysql -u myuser -p
```

パスワード入力欄が表示されたら、記号も含めてそのまま入力します。文字が画面に表示されなくても正常です。

## ERROR 1045の原因を調べる

`ERROR 1045 (28000): Access denied` は記号の問題に限りません。入力したパスワードが違う、ユーザー名・接続先ホストが違う、接続元に対する権限がないといった原因もあります。

以前の方法ではシングルクォートで囲む例を紹介しましたが、クォート自身が含まれる場合など単純には解決できません。またコマンドの引数に秘密を含めると履歴などへ残る恐れがあるため、おすすめしません。

## 定期処理の場合

自動実行では適切に保護されたオプションファイルや `mysql_config_editor` によるlogin pathを検討できます。秘密情報をGitへ追加したり、ログに記録したりしないようにします。

- [MySQL公式：Connecting to MySQL Server Using Command Options](https://dev.mysql.com/doc/refman/8.4/en/connecting.html)
- [MySQL公式：Password Security](https://dev.mysql.com/doc/refman/8.4/en/password-security-user.html)

※2026年12月に公式資料を確認しました。実際のDBへの接続試験は行っていません。
