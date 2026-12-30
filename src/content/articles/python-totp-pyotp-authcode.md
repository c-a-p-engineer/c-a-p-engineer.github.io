---
title: "PythonのPyOTPでTOTP認証コードを生成・検証する方法"
date: 2025-04-16T01:30:00+09:00
updated: 2026-12-30T16:00:00+09:00
description: "Pythonのpyotpで開発用のTOTPシークレットから認証コードを生成・検証。時刻の扱いと秘密情報の管理を紹介。"
tags: []
categories: []
draft: false
legacySlug: python-totp-pyotp-authcode
image: "images/thumbnail/python-logo-master-v3-TM.png"
---

TOTPは共有された秘密鍵と現在時刻から、一定時間だけ有効なワンタイムパスワードを作る仕組みです。PythonのPyOTPで、自分のアプリの認証機能を試作できます。

## インストール

仮想環境で実行します。

```bash
python -m pip install pyotp
```

## 開発用の新規鍵で生成・検証する

```python
import pyotp

# 開発用の新しい秘密鍵を生成
secret = pyotp.random_base32()
totp = pyotp.TOTP(secret)
code = totp.now()

print("テストコード:", code)
print("検証結果:", totp.verify(code))
```

PyOTPの既定値では6桁、30秒間隔です。同じ秘密鍵・同じ時間区間ならコードは同じです。時刻同期が必要で、区間境界では有効期限をまたぐこともあります。

## 本番での注意

- 秘密鍵は認証コードを作るための重要な情報です。ログ、Git、画像などに公開しないでください。
- 実装時は既に使われたコードの再利用防止、試行回数制限、適切な秘密鍵保管なども設計します。
- パスワードとTOTP秘密鍵を同じPC・同じ管理場所に置くと、端末が侵害された場合などに両方を失うリスクが増えます。既存サービスの追加認証を安易に自動化する用途は避けます。

- [PyOTP公式GitHub](https://github.com/pyauth/pyotp)
- [RFC 6238：Time-Based One-Time Password Algorithm](https://datatracker.ietf.org/doc/html/rfc6238)

※初版の時刻に関する説明と参照先を修正し、認証機能の開発用テストに焦点を合わせました。
