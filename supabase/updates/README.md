# supabase/updates — 本番の中身を入れ替えるSQL

議案と解説の**中身**を本番のデータベースに流すSQLを置く場所です。
テーブルの形を変える `supabase/migrations/` とは別で、`supabase db push` では流れません。

## 流し方

GitHub Actions の「解説を本番に反映する」（`.github/workflows/apply_to_production.yml`）を
`workflow_dispatch` で実行し、`sql_path` にこのフォルダのファイルの道を入れます。

```
supabase/updates/20261229_公開前の反映.sql
```

production 環境に Required reviewers が設定してあるので、実行は Approve 待ちで止まります。
Approve を押したその場で流れます。押さないかぎり本番には何も届きません。

## ファイルの決まり

- 名前は `YYYYMMDD_内容.sql`
- **`BEGIN;` / `COMMIT;` は書かない**。workflow が `psql --single-transaction` で流すので、
  ファイル側にも書くと二重になり、警告が出たうえ、ファイル側の `COMMIT` が
  外側のトランザクションを先に閉じてしまいます。
  手で Supabase の SQL Editor に貼るときは、自分で `BEGIN;` と `COMMIT;` で囲んでください
- **何回流しても同じ結果になるように書く**。追加は `ON CONFLICT ... DO UPDATE`、
  中間テーブルは `ON CONFLICT ... DO NOTHING` を付けます。
  使える一意制約は次のとおりです
  | テーブル | 一意制約 |
  |---|---|
  | `council_sessions` | `slug`（UNIQUE） |
  | `bills` | `bills_bill_number_unique`（部分一意インデックス。`ON CONFLICT (bill_number) WHERE (bill_number <> '')`） |
  | `bill_contents` | `UNIQUE (bill_id, difficulty_level)` |
  | `bills_tags` | `PRIMARY KEY (bill_id, tag_id)` |
- ファイルの終わりに、流したあとに期待する件数をコメントで書く

## 失敗したときの戻し方

`psql --single-transaction -v ON_ERROR_STOP=1` で流すので、**途中で1つでも失敗すれば、
その回に流した分はすべて取り消されます**。データベースは流す前のままです。
手で戻す作業は要りません。直してから、もう一度同じファイルを流してください。

いったん成功したあとで中身を戻したい場合は、取り消すSQLを新しいファイルとして作って流します
（このフォルダのファイルは履歴として残し、消したり書き換えたりしません）。

## 確かめ方

workflow が流したあとに `bills` と `bill_contents` の件数を出します。
それ以外も見たいときは、Supabase の SQL Editor で次を実行します。

```sql
SELECT
  (SELECT count(*) FROM public.bills) AS bills,
  (SELECT count(*) FROM public.bill_contents) AS contents,
  (SELECT count(*) FROM public.bills_tags) AS bills_tags,
  (SELECT count(*) FROM public.council_sessions) AS sessions,
  (SELECT count(*) FROM public.bills WHERE is_featured) AS featured;
```

## これまでに流したもの

| ファイル | 流した日 | 前 → 後 |
|---|---|---|
| （リポジトリ外・SQL Editorで手で実行） | 2026/12/27 | 議案51件 → 65件（報告第17〜30号を追加） |
| `20261229_公開前の反映.sql` | まだ | 議案65件 → 74件・解説130本 → 148本・会期4件 → 5件 |
