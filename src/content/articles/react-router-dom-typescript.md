---
title: "React Router v6 + TypeScriptで画面遷移を作る｜BrowserRouter・Routes・Route"
date: 2022-03-14T02:00:00+09:00
updated: 2026-12-30T15:45:00+09:00
description: "ViteとReact Router v6でTypeScriptのルーティングを実装。Link、Route、404画面、静的ホスティングの注意を紹介します。"
tags: []
categories: []
draft: false
legacySlug: react-router-dom-typescript
image: "images/thumbnail/React_Logo.svg"
---

ReactとTypeScriptで複数のページを作り、URLで切り替える方法です。この記事は **react-router-dom v6** の基本的な使い方を説明します。v7以降の新規プロジェクトでは、利用するバージョンの公式ガイドを参照してください。

## 1. プロジェクトを作成する

Node.jsとnpmを準備します。Viteの対応Node.jsバージョンは [公式ガイド](https://vite.dev/guide/) で確認してください。

```bash
npm create vite@latest bookkeeper -- --template react-ts
cd bookkeeper
npm install
npm install react-router-dom@6
```

## 2. 画面を作成する

`src/App.tsx` を次のコードに置き換えます。ここでは請求書と経費のページをシンプルな関数コンポーネントで用意します。

```tsx
import { Link, Route, Routes } from "react-router-dom";

function Home() {
  return <h2>ホーム</h2>;
}

function Expenses() {
  return <h2>経費</h2>;
}

function Invoices() {
  return <h2>請求書</h2>;
}

export default function App() {
  return (
    <main>
      <h1>Bookkeeper</h1>
      <nav>
        <Link to="/">ホーム</Link>{" | "}
        <Link to="/invoices">請求書</Link>{" | "}
        <Link to="/expenses">経費</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/expenses" element={<Expenses />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="*" element={<h2>ページが見つかりません</h2>} />
      </Routes>
    </main>
  );
}
```

`Link` はルーター経由の画面遷移を行います。`Routes` に複数の `Route` を配置し、URLに合う画面を表示します。どのURLにも当てはまらない場合はワイルドカード `*` を使用します。

## 3. BrowserRouterで囲む

`src/main.tsx` を次のようにします。

```tsx
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

## 4. 動作を確認する

```bash
npm run dev
```

表示された開発用URLを開いて確認します。

- ホームを開くと「ホーム」が表示される。
- 請求書・経費のリンクをクリックするとURLと画面が切り替わる。
- 存在しないURLを入力すると「ページが見つかりません」が表示される。

## GitHub PagesなどでURLを直接開くと404になる場合

BrowserRouterはブラウザの履歴APIを利用します。静的ホスティング側で各ルートを `index.html` に戻す設定がない場合、`/expenses` を直接開くとサーバー側の404になることがあります。

その場合は `HashRouter` に置き換える方法があります（URLは `/#/expenses` のようになります）。リポジトリ配下に公開する場合はViteの `base` 設定も確認してください。

## 参考

- [React Router v6公式：BrowserRouter](https://reactrouter.com/6.30.4/router-components/browser-router)
- [React Router v6公式：Routes](https://reactrouter.com/6.30.4/components/routes)
- [Vite公式：Getting Started](https://vite.dev/guide/)
- [React公式：Create React Appの新規アプリ向け非推奨化](https://react.dev/blog/2025/02/14/sunsetting-create-react-app)

※初版（2022年）はNode 14とCreate React App、react-router-dom 6.2.2を使っていました。2026年12月に公式資料を確認し、v6前提のVite構成へ手順を見直しました。新規プロジェクトでの動作確認は未実施です。
