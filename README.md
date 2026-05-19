# polars道場

ブラウザ上で Python の [polars](https://pola.rs/) を学べる対話型の練習アプリです。サーバー不要・インストール不要でリアルタイムにコードを実行し、自動正誤判定を受けながら学習できます。

![polars](https://img.shields.io/badge/polars-練習アプリ-CD792C)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)

## 特徴

- **ブラウザ内 polars 実行** — [Pyodide](https://pyodide.org/) (Python/WASM) により、サーバーなしで本物の polars コードを実行
- **自動正誤判定** — 期待コードの結果と比較し、列順・null・浮動小数点誤差を考慮して判定
- **全30問** — 易・中・難の3段階、`select` / `filter` から ウィンドウ関数・LazyFrame・pivot まで段階的に学習
- **リッチなエディタ** — Python シンタックスハイライト・polars 補完・エラー下線表示・[ruff](https://github.com/astral-sh/ruff) (WASM) によるワンクリック整形
- **左右2ペイン表示** — 問題文と DataFrame の中身を並べて確認しながら解答
- **復習マーク** — 後で見直したい問題にブックマークを付けられる
- **進捗管理** — 難易度別グループ表示・解答状況をローカルに保存
- **ダークモード** — システム設定に合わせたテーマ切り替え

## 問題一覧

| 難易度 | 問題数 | 扱うトピック |
|--------|--------|-------------|
| 易     | 8問    | `select`、`filter`、`sort`/`head`、`with_columns`、`group_by`/`agg`、`unique`、`rename` |
| 中     | 12問   | `join`（inner/left）、`when`/`then`/`otherwise`、`str`/`dt` アクセサ、複数キー集計、条件集計、`concat`、`fill_null`、`cast`、`pivot` |
| 難     | 10問   | ウィンドウ関数（`over`）、`rank`、`shift`、`cum_sum`、`rolling_mean`、`LazyFrame`、`unpivot`、`explode` |

## 技術スタック

| カテゴリ | 技術 |
|----------|------|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript 5 |
| スタイリング | Tailwind CSS + shadcn/ui |
| 実行エンジン | Pyodide (Python/WASM) + polars |
| エディタ | CodeMirror 6 (`@codemirror/lang-python`) |
| フォーマッタ | ruff (WASM) — `@wasm-fmt/ruff_fmt` |
| マークダウン | react-markdown + remark-gfm |
| 状態管理 | React useState / useEffect |
| 永続化 | localStorage |

## ローカルでの実行

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

初回アクセス時は Pyodide と polars (WASM) を CDN から読み込むため、準備完了まで少し時間がかかります。

## 解答の書き方

各問題には入力となる DataFrame（`employees` など）があらかじめ用意されています。エディタに polars のコードを書き、`⌘↵` または「実行」ボタンで実行します。

- **最後の式**が評価され、その結果（DataFrame）が判定対象になります
- もしくは変数 `result` に DataFrame を代入しても構いません
- `pl` は `import` 済みで、そのまま使えます

```python
employees.filter(pl.col("salary") >= 400)
```

## ディレクトリ構成

```
polars-dojyo-app/
├── app/
│   ├── page.tsx              # メインページ（状態管理・判定ロジック）
│   ├── layout.tsx            # ルートレイアウト（FOUC防止スクリプト）
│   └── globals.css           # グローバルスタイル
├── components/
│   ├── problem-sidebar.tsx   # サイドバー（進捗・難易度グループ・復習マーク）
│   ├── python-editor.tsx     # CodeMirror Python エディタ
│   ├── result-table.tsx      # 実行結果テーブル
│   ├── dataframe-viewer.tsx  # 入力 DataFrame ビューア
│   ├── theme-provider.tsx    # ダークモード管理
│   └── ui/                   # shadcn/ui コンポーネント
├── lib/
│   ├── problems.ts           # 全30問の定義・データセット・解答
│   ├── progress.ts           # 進捗・復習マークのlocalStorage操作
│   └── pyodide-runner.ts     # Pyodide 初期化・polars 実行・正誤判定
└── types/
    └── index.ts              # 型定義
```

## ライセンス

MIT
