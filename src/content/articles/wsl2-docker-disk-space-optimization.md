---
title: "WSL 2とDockerのディスク容量を減らす方法｜使用量確認・安全な整理・VHDX圧縮"
date: 2024-06-11T01:30:00+09:00
updated: 2026-12-30T16:03:00+09:00
description: "WSL 2とDockerでディスク容量を確認し、不要なデータを整理する方法。仮想ディスクの圧縮とバックアップの注意点。"
tags: []
categories: []
draft: false
legacySlug: wsl2-docker-disk-space-optimization
image: "images/thumbnail/docker.png"
---

WSL 2やDocker Desktopを使っていると、Windows側のディスク使用量が増え、仮想ディスク（VHDX）も大きくなることがあります。**まず使用量を調べ、必要なデータを退避してから整理する**のが基本です。初版（2024年）では約100GB減った経験を紹介しましたが、削減量は環境によって変わります。

## 1. 使用量を調べる

Windows PowerShell：

```powershell
wsl --list --verbose
```

WSL内のLinux端末：

```bash
df -h
du -h --max-depth=1 "$HOME" | sort -h
docker system df -v
```

DockerコマンドはDockerへ接続できる端末で実行します。Docker Desktopの設定画面でディスクイメージの保存場所も確認してください。古いバージョンの固定パスを前提にしないことが大切です。

## 2. 不要なデータを個別に整理する

APTのダウンロードキャッシュを削除する例（Debian/Ubuntu系）：

```bash
sudo apt-get clean
```

Dockerはまず停止中コンテナやイメージを確認します。

```bash
docker ps -a
docker image ls
docker volume ls
```

不要なものを個別に選んで削除します。`docker image prune` などのpruneコマンドは削除対象の説明を読み、本当に不要か確認してから実行してください。停止中コンテナにも必要なデータがある場合があります。特にボリュームやログの一括削除はデータを失う恐れがあるため、安易に実行しないでください。

## 3. 仮想ディスクが縮まらない場合

中のファイルを削除しても、Windows上のVHDXファイルが直ちに縮むとは限りません。Docker Desktopでは利用中のバージョンのディスク管理・バックアップ方法を確認します。

通常のWSLディストリビューションを圧縮する場合は、対象ファイルを正確に特定し、バックアップを取得してDocker Desktopを終了、他のWSL作業も保存してから `wsl --shutdown` で停止します。

WindowsのHyper-V管理用PowerShell環境で利用できる `Optimize-VHD` は、仮想ディスクが未接続または読み取り専用で接続されている必要があります。Docker Desktopの内部管理用ディスクはむやみに直接操作しません。Windowsのエディションやディスク状態により使用できない手段もあります。

## 4. ディストリビューションを移行する場合

WSLのexport/importは通常のディストリビューションの移行にも使えます。バックアップを別の場所へ取り、復元できることを確認してください。`wsl --unregister` は対象のディストリビューション内の全データを永久に削除する操作なので、容量対策として安易に行わないでください。

- [Microsoft公式：WSL基本コマンド](https://learn.microsoft.com/ja-jp/windows/wsl/basic-commands)
- [Microsoft公式：Optimize-VHD](https://learn.microsoft.com/powershell/module/hyper-v/optimize-vhd)
- [Docker公式：Prune unused Docker objects](https://docs.docker.com/engine/manage-resources/pruning/)

※旧記事の誤ったdescriptionとデータ損失につながる一括削除コマンドを修正しました。現行Windows・Docker Desktopでの同条件再試験は未実施です。
