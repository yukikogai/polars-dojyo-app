import { Problem } from "@/types";

// ── データセット定義（setup コード） ───────────────────────────────────────

const DS_EMPLOYEES = `employees = pl.DataFrame({
    "name": ["佐藤", "鈴木", "高橋", "田中", "伊藤", "渡辺", "山本", "中村", "小林", "加藤"],
    "department": ["営業", "開発", "開発", "営業", "人事", "開発", "営業", "人事", "開発", "営業"],
    "salary": [320, 450, 510, 280, 360, 600, 340, 390, 480, 300],
    "age": [28, 34, 41, 25, 38, 45, 30, 36, 33, 27],
    "hire_date": ["2020-04-01", "2018-09-15", "2015-01-10", "2021-06-01", "2017-03-20",
                  "2012-11-05", "2019-07-30", "2016-04-12", "2014-08-08", "2022-01-15"],
}).with_columns(pl.col("hire_date").str.to_date())`;

const DS_SALES = `sales = pl.DataFrame({
    "region": ["東", "東", "西", "西", "東", "西", "東", "西", "東", "西", "東", "西"],
    "category": ["PC", "周辺機器", "PC", "周辺機器", "PC", "周辺機器", "PC", "周辺機器", "PC", "周辺機器", "PC", "周辺機器"],
    "product": ["ノートPC", "マウス", "モニター", "キーボード", "ノートPC", "マウス",
                "モニター", "キーボード", "ノートPC", "マウス", "モニター", "キーボード"],
    "units": [3, 10, 2, 5, 1, 8, 4, 6, 2, 12, 3, 7],
    "unit_price": [120000, 1500, 25000, 4000, 120000, 1500, 25000, 4000, 120000, 1500, 25000, 4000],
})`;

const DS_ORDERS = `customers = pl.DataFrame({
    "customer_id": [1, 2, 3, 4, 5],
    "customer_name": ["東京商事", "大阪物産", "名古屋工業", "福岡商店", "札幌通商"],
    "region": ["関東", "関西", "中部", "九州", "北海道"],
})
orders = pl.DataFrame({
    "order_id": [101, 102, 103, 104, 105, 106, 107, 108],
    "customer_id": [1, 1, 2, 3, 3, 3, 5, 2],
    "amount": [50000, 30000, 80000, 12000, 45000, 9000, 60000, 25000],
})`;

const DS_SCORES = `scores = pl.DataFrame({
    "student": ["A", "A", "A", "B", "B", "B", "C", "C", "C"],
    "subject": ["国語", "数学", "英語", "国語", "数学", "英語", "国語", "数学", "英語"],
    "score": [80, 95, 70, 60, 75, 90, 85, 85, 65],
})`;

const DS_DAILY = `daily = pl.DataFrame({
    "day": [1, 2, 3, 4, 5, 6, 7],
    "revenue": [100, 120, 90, 150, 130, 170, 160],
})`;

const DS_STORES = `store_a = pl.DataFrame({
    "item": ["りんご", "みかん", "ぶどう"],
    "qty": [10, 20, 15],
})
store_b = pl.DataFrame({
    "item": ["りんご", "もも"],
    "qty": [5, 8],
})`;

const DS_RECORDS = `records = pl.DataFrame({
    "name": ["A", "B", "C", "D", "E"],
    "score": [80, None, 90, None, 70],
})`;

const DS_RAW = `raw = pl.DataFrame({
    "label": ["x", "y", "z"],
    "value": ["10", "20", "30"],
})`;

const DS_WIDE = `wide = pl.DataFrame({
    "student": ["A", "B", "C"],
    "国語": [80, 60, 85],
    "数学": [95, 75, 85],
})`;

const DS_ARTICLES = `articles = pl.DataFrame({
    "title": ["記事1", "記事2", "記事3"],
    "tags": [["python", "polars"], ["sql"], ["python", "wasm", "rust"]],
})`;

// ── データ説明（Markdown） ─────────────────────────────────────────────────

const DESC_EMPLOYEES = `### データ: employees
| 列 | 型 | 説明 |
|------|------|------|
| name | str | 氏名 |
| department | str | 部署 |
| salary | int | 月給（万円） |
| age | int | 年齢 |
| hire_date | date | 入社日 |`;

const DESC_SALES = `### データ: sales
| 列 | 型 | 説明 |
|------|------|------|
| region | str | 地域 |
| category | str | カテゴリ |
| product | str | 商品名 |
| units | int | 販売数 |
| unit_price | int | 単価（円） |`;

const DESC_ORDERS = `### データ: customers
| 列 | 型 | 説明 |
|------|------|------|
| customer_id | int | 顧客ID |
| customer_name | str | 顧客名 |
| region | str | 地域 |

### データ: orders
| 列 | 型 | 説明 |
|------|------|------|
| order_id | int | 注文ID |
| customer_id | int | 顧客ID |
| amount | int | 注文金額（円） |`;

const DESC_SCORES = `### データ: scores
| 列 | 型 | 説明 |
|------|------|------|
| student | str | 生徒 |
| subject | str | 科目 |
| score | int | 点数 |`;

const DESC_DAILY = `### データ: daily
| 列 | 型 | 説明 |
|------|------|------|
| day | int | 日 |
| revenue | int | 売上 |`;

// ── 問題定義 ───────────────────────────────────────────────────────────────

export const problems: Problem[] = [
  // ── EASY ──────────────────────────────────────────────────────────────
  {
    id: "p01",
    title: "従業員の名前と給与だけを取り出したい",
    description: `\`employees\` から、各従業員の \`name\` と \`salary\` の2列を取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.select("name", "salary")`,
    hints: [
      "列の選択には DataFrame の select メソッドを使います",
      "select(\"name\", \"salary\") のように列名を並べて渡せます",
    ],
    explanation: "`select` は指定した列だけを残した新しい DataFrame を返します。列名は文字列で複数並べて渡せます。最後の式が DataFrame を返すと、その結果が判定対象になります。",
  },
  {
    id: "p02",
    title: "給与が一定額以上の従業員を絞り込みたい",
    description: `\`employees\` から、\`salary\` が 400 以上 の従業員を全列取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.filter(pl.col("salary") >= 400)`,
    hints: [
      "行の絞り込みには filter メソッドを使います",
      "条件式は pl.col(\"salary\") >= 400 のように書きます",
    ],
    explanation: "`filter` は条件式が True の行だけを残します。`pl.col(\"列名\")` で列を式として参照し、比較演算子で条件を組み立てます。",
  },
  {
    id: "p03",
    title: "給与トップ3の従業員を調べたい",
    description: `\`employees\` から給与の高い順に上位3名の \`name\` と \`salary\` を取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.sort("salary", descending=True).select("name", "salary").head(3)`,
    hints: [
      "並べ替えには sort、件数を絞るには head を使います",
      "降順にするには sort(\"salary\", descending=True) とします",
      "メソッドは . でつなげて書けます",
    ],
    explanation: "`sort` は指定列で並べ替え、`descending=True` で降順になります。`head(3)` は先頭3行を返します。メソッドチェーンで並べ替え→列選択→件数制限を一気に書けます。",
    ordered: true,
  },
  {
    id: "p04",
    title: "月給から年収を計算したい",
    description: `\`employees\` の月給 \`salary\`（万円）から年収を計算し、\`name\` と年収 \`annual\`（= salary × 12）の2列を取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.with_columns(annual=pl.col("salary") * 12).select("name", "annual")`,
    hints: [
      "新しい列の追加には with_columns を使います",
      "with_columns(annual=...) のようにキーワード引数で列名を指定できます",
      "計算式は pl.col(\"salary\") * 12 と書きます",
    ],
    explanation: "`with_columns` は計算結果を新しい列として追加します。`annual=式` のキーワード引数を使うと、列名を簡潔に指定できます。",
  },
  {
    id: "p05",
    title: "部署ごとの人数を集計したい",
    description: `\`employees\` から部署 \`department\` ごとの人数を求めてください。結果の列名は \`department\`、\`count\` とすること。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.group_by("department").agg(pl.len().alias("count"))`,
    hints: [
      "グループ集計は group_by(...).agg(...) の形で書きます",
      "行数を数えるには pl.len() を使います",
      "alias で結果の列名を指定できます",
    ],
    explanation: "`group_by` でグループを作り、`agg` で集計します。`pl.len()` はグループ内の行数を返し、`.alias(\"count\")` で結果の列名を付けられます。",
  },
  {
    id: "p06",
    title: "部署ごとの平均給与を求めたい",
    description: `\`employees\` から部署 \`department\` ごとの平均給与を求めてください。結果の列名は \`department\`、\`avg_salary\` とすること。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.group_by("department").agg(pl.col("salary").mean().alias("avg_salary"))`,
    hints: [
      "group_by(...).agg(...) でグループ集計します",
      "平均は pl.col(\"salary\").mean() で求められます",
    ],
    explanation: "`agg` の中では集計式を書きます。`pl.col(\"salary\").mean()` が各グループの平均給与を計算し、`alias` で列名を指定します。",
  },
  {
    id: "p07",
    title: "存在する部署の一覧が知りたい",
    description: `\`employees\` に存在する部署 \`department\` の一覧を、重複なしで取得してください。結果は \`department\` の1列とすること。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.select("department").unique()`,
    hints: [
      "まず select で department 列だけにします",
      "重複を取り除くには unique メソッドを使います",
    ],
    explanation: "`unique` は重複行を取り除きます。先に `select` で1列に絞ってから `unique` を呼ぶと、その列の値の一覧が得られます。",
  },
  {
    id: "p08",
    title: "列名を日本語に変更したい",
    description: `\`employees\` の \`name\` 列を \`氏名\`、\`salary\` 列を \`給与\` に名前を変更し、その2列を取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "easy",
    setup: DS_EMPLOYEES,
    solution: `employees.rename({"name": "氏名", "salary": "給与"}).select("氏名", "給与")`,
    hints: [
      "列名の変更には rename を使います",
      "rename({\"旧名\": \"新名\"}) のように辞書で指定します",
      "rename した後は新しい列名で select します",
    ],
    explanation: "`rename` は `{旧名: 新名}` の辞書で列名を変更します。リネーム後はその新しい列名で `select` する必要がある点に注意します。",
  },

  // ── MEDIUM ────────────────────────────────────────────────────────────
  {
    id: "p09",
    title: "顧客ごとの注文一覧を作りたい",
    description: `\`orders\` と \`customers\` を \`customer_id\` で結合し、\`customer_name\` と \`amount\` の一覧を取得してください。

${DESC_ORDERS}`,
    difficulty: "medium",
    setup: DS_ORDERS,
    solution: `orders.join(customers, on="customer_id").select("customer_name", "amount")`,
    hints: [
      "2つの DataFrame の結合には join を使います",
      "join(customers, on=\"customer_id\") のように結合キーを指定します",
      "join のデフォルトは内部結合（inner）です",
    ],
    explanation: "`join` は共通のキー列で2つの DataFrame を結合します。`on` に結合キーを指定し、デフォルトでは両方に一致する行（内部結合）だけが残ります。",
  },
  {
    id: "p10",
    title: "注文がない顧客も含めて一覧化したい",
    description: `全ての顧客について注文金額の一覧を取得してください。注文がない顧客も結果に含め、\`customer_name\` と \`amount\`（注文がなければ null）の2列とすること。

${DESC_ORDERS}`,
    difficulty: "medium",
    setup: DS_ORDERS,
    solution: `customers.join(orders, on="customer_id", how="left").select("customer_name", "amount")`,
    hints: [
      "左側の全行を残すには how=\"left\" を指定します",
      "customers を左、orders を右にして join します",
      "一致しない行の値は null になります",
    ],
    explanation: "`how=\"left\"` の左外部結合は、左側の DataFrame の全行を残します。右側に一致する行がなければ、その列の値は null になります。",
  },
  {
    id: "p11",
    title: "給与を高い・標準に区分したい",
    description: `\`employees\` に、\`salary\` が 450 以上なら \`'高'\`、そうでなければ \`'標準'\` となる \`grade\` 列を追加し、\`name\` と \`grade\` の2列を取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "medium",
    setup: DS_EMPLOYEES,
    solution: `employees.with_columns(
    grade=pl.when(pl.col("salary") >= 450).then(pl.lit("高")).otherwise(pl.lit("標準"))
).select("name", "grade")`,
    hints: [
      "条件分岐には pl.when(...).then(...).otherwise(...) を使います",
      "固定の文字列は pl.lit(\"高\") のように書きます",
      "結果を with_columns で grade 列として追加します",
    ],
    explanation: "`pl.when(条件).then(値).otherwise(値)` は SQL の CASE WHEN に相当します。固定値は `pl.lit` で式に変換します。",
  },
  {
    id: "p12",
    title: "商品名にPCを含む販売を抽出したい",
    description: `\`sales\` から、\`product\` 名に \`'PC'\` を含む行を全列取得してください。

${DESC_SALES}`,
    difficulty: "medium",
    setup: DS_SALES,
    solution: `sales.filter(pl.col("product").str.contains("PC"))`,
    hints: [
      "文字列操作は .str アクセサ経由で行います",
      "部分一致の判定には str.contains を使います",
      "filter の中で条件式として使います",
    ],
    explanation: "文字列の操作は `pl.col(...).str` アクセサ経由で行います。`str.contains` は部分文字列を含むかを判定する式を返します。",
  },
  {
    id: "p13",
    title: "入社日から入社年を取り出したい",
    description: `\`employees\` の入社日 \`hire_date\` から入社年を取り出し、\`name\` と入社年 \`hire_year\` の2列を取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "medium",
    setup: DS_EMPLOYEES,
    solution: `employees.select("name", hire_year=pl.col("hire_date").dt.year())`,
    hints: [
      "日付の操作は .dt アクセサ経由で行います",
      "年を取り出すには dt.year() を使います",
      "select の中でキーワード引数を使うと列名を付けられます",
    ],
    explanation: "日付・時刻の操作は `.dt` アクセサ経由で行います。`dt.year()` は日付から年（整数）を取り出します。`select` 内でもキーワード引数で列名を指定できます。",
  },
  {
    id: "p14",
    title: "地域×カテゴリ別の販売数を集計したい",
    description: `\`sales\` から、\`region\` と \`category\` の組み合わせごとに \`units\` の合計を求めてください。結果の列名は \`region\`、\`category\`、\`total_units\` とすること。

${DESC_SALES}`,
    difficulty: "medium",
    setup: DS_SALES,
    solution: `sales.group_by("region", "category").agg(pl.col("units").sum().alias("total_units"))`,
    hints: [
      "group_by には複数の列を渡せます",
      "group_by(\"region\", \"category\") のように2つ指定します",
      "合計は pl.col(\"units\").sum() で求めます",
    ],
    explanation: "`group_by` に複数の列を渡すと、その組み合わせごとにグループ化されます。各グループで `sum` などの集計を行います。",
  },
  {
    id: "p15",
    title: "部署ごとの高給与者数を数えたい",
    description: `\`employees\` から、部署 \`department\` ごとに給与が 400 以上の従業員数を求めてください。結果の列名は \`department\`、\`high_count\` とすること。

${DESC_EMPLOYEES}`,
    difficulty: "medium",
    setup: DS_EMPLOYEES,
    solution: `employees.group_by("department").agg((pl.col("salary") >= 400).sum().alias("high_count"))`,
    hints: [
      "条件式 (pl.col(\"salary\") >= 400) は True/False の列になります",
      "True/False の列を sum() すると True の個数が数えられます",
      "agg の中でこの式を使います",
    ],
    explanation: "比較式は True/False（ブール値）の列を生み、`sum()` を取ると True の個数になります。これでグループ内の条件を満たす行数を数えられます。",
  },
  {
    id: "p16",
    title: "2つの店舗の在庫を1つにまとめたい",
    description: `2つの店舗の在庫 \`store_a\` と \`store_b\` を縦に連結し、1つの DataFrame にしてください。

### データ: store_a / store_b
| 列 | 型 | 説明 |
|------|------|------|
| item | str | 商品名 |
| qty | int | 在庫数 |`,
    difficulty: "medium",
    setup: DS_STORES,
    solution: `pl.concat([store_a, store_b])`,
    hints: [
      "複数の DataFrame の連結には pl.concat を使います",
      "連結したい DataFrame をリストで渡します",
      "pl.concat([store_a, store_b]) と書きます",
    ],
    explanation: "`pl.concat` は DataFrame のリストを受け取り、デフォルトでは縦方向（行方向）に連結します。列構成が同じ DataFrame をまとめるのに使います。",
  },
  {
    id: "p17",
    title: "欠損値を0で埋めたい",
    description: `\`records\` の \`score\` 列にある欠損値（null）を 0 で埋めてください。

### データ: records
| 列 | 型 | 説明 |
|------|------|------|
| name | str | 名前 |
| score | int | 点数（null あり） |`,
    difficulty: "medium",
    setup: DS_RECORDS,
    solution: `records.with_columns(pl.col("score").fill_null(0))`,
    hints: [
      "欠損値を埋めるには fill_null を使います",
      "pl.col(\"score\").fill_null(0) で null を 0 に置き換えます",
      "with_columns で同名の列を上書きできます",
    ],
    explanation: "`fill_null` は null を指定した値に置き換えます。`with_columns` で同じ列名の式を渡すと、その列を上書きできます。",
  },
  {
    id: "p18",
    title: "文字列の数値を整数型に変換したい",
    description: `\`raw\` の \`value\` 列は文字列型です。これを整数型（\`pl.Int64\`）に変換してください。

### データ: raw
| 列 | 型 | 説明 |
|------|------|------|
| label | str | ラベル |
| value | str | 数値（文字列） |`,
    difficulty: "medium",
    setup: DS_RAW,
    solution: `raw.with_columns(pl.col("value").cast(pl.Int64))`,
    hints: [
      "型変換には cast を使います",
      "pl.col(\"value\").cast(pl.Int64) で整数型に変換します",
      "with_columns で value 列を上書きします",
    ],
    explanation: "`cast` は列のデータ型を変換します。`pl.Int64` は64ビット整数型です。文字列のまま数値計算するとエラーや誤った結果になるため、適切な型への変換は重要です。",
  },
  {
    id: "p19",
    title: "成績データを科目別の表に変形したい",
    description: `\`scores\` を、行が \`student\`、列が各 \`subject\`、値が \`score\` となる表に変形（ピボット）してください。

${DESC_SCORES}`,
    difficulty: "medium",
    setup: DS_SCORES,
    solution: `scores.pivot("subject", index="student", values="score")`,
    hints: [
      "縦持ちを横持ちに変形するには pivot を使います",
      "pivot(on, index=, values=) の形で指定します",
      "on に列に展開したい subject、index に行の student、values に score を渡します",
    ],
    explanation: "`pivot` は縦持ちのデータを横持ちに変形します。`on` で列方向に展開する列、`index` で行を表す列、`values` で値の列を指定します。",
  },
  {
    id: "p20",
    title: "平均年齢の高い部署順に並べたい",
    description: `\`employees\` から部署ごとの平均年齢を求め、平均年齢の高い順に並べてください。結果の列名は \`department\`、\`avg_age\` とすること。

${DESC_EMPLOYEES}`,
    difficulty: "medium",
    setup: DS_EMPLOYEES,
    solution: `employees.group_by("department").agg(pl.col("age").mean().alias("avg_age")).sort("avg_age", descending=True)`,
    hints: [
      "まず group_by と agg で部署ごとの平均年齢を求めます",
      "その結果に対して sort を続けて呼びます",
      "降順は descending=True です",
    ],
    explanation: "集計結果の DataFrame に対して、さらに `sort` をチェーンできます。グループ集計してから並べ替える、という2段階の処理です。",
    ordered: true,
  },

  // ── HARD ──────────────────────────────────────────────────────────────
  {
    id: "p21",
    title: "各生徒の平均点を全行に付けたい",
    description: `\`scores\` に、各 \`student\` の平均点を \`student_avg\` 列として追加してください（全9行をそのまま維持すること）。

${DESC_SCORES}`,
    difficulty: "hard",
    setup: DS_SCORES,
    solution: `scores.with_columns(student_avg=pl.col("score").mean().over("student"))`,
    hints: [
      "グループ集計の結果を各行に展開するには over を使います",
      "pl.col(\"score\").mean().over(\"student\") と書きます",
      "group_by と違い over は行数を保ったまま集計値を付与します",
    ],
    explanation: "`over` はウィンドウ関数で、`group_by` のように集計しつつも行を畳み込まず、各行にグループの集計値を付与します。SQL の `OVER (PARTITION BY ...)` に相当します。",
  },
  {
    id: "p22",
    title: "点数の高い順に順位を付けたい",
    description: `\`scores\` の各行に、\`score\` の高い順の順位を \`rank\` 列として追加してください（同点は同順位、dense ランク）。

${DESC_SCORES}`,
    difficulty: "hard",
    setup: DS_SCORES,
    solution: `scores.with_columns(rank=pl.col("score").rank("dense", descending=True))`,
    hints: [
      "順位付けには rank を使います",
      "同点を同順位・連番にするには method に \"dense\" を指定します",
      "高い順なので descending=True を付けます",
    ],
    explanation: "`rank` は順位を計算します。`\"dense\"` は同点を同じ順位とし、次の順位を飛ばさない方式です。`descending=True` で大きい値ほど上位になります。",
  },
  {
    id: "p23",
    title: "生徒ごとに科目の順位を付けたい",
    description: `\`scores\` に、各 \`student\` の中での \`score\` の順位を \`subject_rank\` 列として追加してください（dense ランク、降順）。

${DESC_SCORES}`,
    difficulty: "hard",
    setup: DS_SCORES,
    solution: `scores.with_columns(subject_rank=pl.col("score").rank("dense", descending=True).over("student"))`,
    hints: [
      "rank と over を組み合わせます",
      "生徒ごとに順位を出すので .over(\"student\") を付けます",
      "rank(\"dense\", descending=True).over(\"student\") の順で書きます",
    ],
    explanation: "`rank(...).over(\"student\")` とすると、生徒ごとのグループ内で順位が計算されます。ウィンドウ関数と順位付けを組み合わせた典型パターンです。",
  },
  {
    id: "p24",
    title: "前日からの売上の増減を求めたい",
    description: `\`daily\` に、前日からの売上の増減を \`diff\` 列として追加してください（\`diff\` = その日の \`revenue\` − 前日の \`revenue\`、初日は null）。

${DESC_DAILY}`,
    difficulty: "hard",
    setup: DS_DAILY,
    solution: `daily.with_columns(diff=pl.col("revenue") - pl.col("revenue").shift(1))`,
    hints: [
      "1行前の値を参照するには shift を使います",
      "pl.col(\"revenue\").shift(1) が前日の売上です",
      "現在の値から前日の値を引きます",
    ],
    explanation: "`shift(1)` は列の値を1行下にずらし、各行から「1つ前の値」を参照できるようにします。先頭行には前の値がないため null になります。",
  },
  {
    id: "p25",
    title: "売上の累計を求めたい",
    description: `\`daily\` に、\`revenue\` の累計（先頭からの running total）を \`cumulative\` 列として追加してください。

${DESC_DAILY}`,
    difficulty: "hard",
    setup: DS_DAILY,
    solution: `daily.with_columns(cumulative=pl.col("revenue").cum_sum())`,
    hints: [
      "累計には cum_sum を使います",
      "pl.col(\"revenue\").cum_sum() と書きます",
      "with_columns で cumulative 列として追加します",
    ],
    explanation: "`cum_sum` は累積和を計算します。各行に、その行までの値の合計が入ります。累計売上やランニングトータルの計算に使います。",
  },
  {
    id: "p26",
    title: "売上の3日移動平均を求めたい",
    description: `\`daily\` に、\`revenue\` の3日移動平均を \`moving_avg\` 列として追加してください（データが3日に満たない最初の2行は null）。

${DESC_DAILY}`,
    difficulty: "hard",
    setup: DS_DAILY,
    solution: `daily.with_columns(moving_avg=pl.col("revenue").rolling_mean(window_size=3))`,
    hints: [
      "移動平均には rolling_mean を使います",
      "窓の大きさは window_size=3 で指定します",
      "pl.col(\"revenue\").rolling_mean(window_size=3) と書きます",
    ],
    explanation: "`rolling_mean` は指定した窓幅で移動平均を計算します。`window_size=3` なら直近3行の平均です。窓を満たせない先頭の行は null になります。",
  },
  {
    id: "p27",
    title: "LazyFrameで開発部だけ抽出したい",
    description: `\`employees\` を LazyFrame に変換し、開発部（\`department\` が \`'開発'\`）の従業員の \`name\` と \`salary\` を取得し、collect してください。

${DESC_EMPLOYEES}`,
    difficulty: "hard",
    setup: DS_EMPLOYEES,
    solution: `employees.lazy().filter(pl.col("department") == "開発").select("name", "salary").collect()`,
    hints: [
      "DataFrame を遅延評価にするには lazy() を呼びます",
      "lazy の状態では実際の計算は行われません",
      "最後に collect() を呼ぶと計算が実行され DataFrame になります",
    ],
    explanation: "`lazy()` は遅延評価モードに切り替えます。LazyFrame では処理を組み立てるだけで実行されず、`collect()` を呼んだ時にクエリ最適化を経て一括実行されます。大規模データで効率的です。",
  },
  {
    id: "p28",
    title: "横持ちの成績表を縦持ちに直したい",
    description: `横持ちの成績表 \`wide\`（\`student\`・\`国語\`・\`数学\`）を、\`student\`・\`subject\`・\`score\` の縦持ち形式に変形してください。

### データ: wide
| 列 | 型 | 説明 |
|------|------|------|
| student | str | 生徒 |
| 国語 | int | 国語の点数 |
| 数学 | int | 数学の点数 |`,
    difficulty: "hard",
    setup: DS_WIDE,
    solution: `wide.unpivot(index="student", variable_name="subject", value_name="score")`,
    hints: [
      "横持ちを縦持ちにするには unpivot を使います（pivot の逆）",
      "index に固定する列（student）を指定します",
      "variable_name と value_name で結果の列名を指定します",
    ],
    explanation: "`unpivot` は横持ちのデータを縦持ちに変形します（`pivot` の逆操作）。`index` で残す列、`variable_name` で元の列名が入る列、`value_name` で値が入る列の名前を指定します。",
  },
  {
    id: "p29",
    title: "タグのリストを1行ずつに展開したい",
    description: `\`articles\` の \`tags\` 列はリスト型です。リストの各要素を1行に展開（explode）してください。

### データ: articles
| 列 | 型 | 説明 |
|------|------|------|
| title | str | 記事タイトル |
| tags | list[str] | タグのリスト |`,
    difficulty: "hard",
    setup: DS_ARTICLES,
    solution: `articles.explode("tags")`,
    hints: [
      "リスト列を行に展開するには explode を使います",
      "展開したい列名を渡します",
      "articles.explode(\"tags\") と書きます",
    ],
    explanation: "`explode` はリスト型の列を展開し、リストの要素1つにつき1行を生成します。他の列の値は複製されます。タグやカテゴリなど、1セルに複数値を持つデータの正規化に使います。",
  },
  {
    id: "p30",
    title: "部署平均を上回る従業員を見つけたい",
    description: `\`employees\` から、自分の所属部署の平均給与を上回る給与をもらっている従業員を全列取得してください。

${DESC_EMPLOYEES}`,
    difficulty: "hard",
    setup: DS_EMPLOYEES,
    solution: `employees.filter(pl.col("salary") > pl.col("salary").mean().over("department"))`,
    hints: [
      "部署ごとの平均給与は pl.col(\"salary\").mean().over(\"department\") で求められます",
      "この平均を各行の給与と比較します",
      "filter の条件式の中でウィンドウ関数を直接使えます",
    ],
    explanation: "`filter` の条件式の中でウィンドウ関数を使えます。`pl.col(\"salary\").mean().over(\"department\")` が各行に「その部署の平均給与」を与え、それを行ごとの給与と比較して絞り込みます。",
  },
];
