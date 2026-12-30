-- ============================================================
-- 08. service_role への public スキーマの権限付与
-- ============================================================
-- 目的:
--   データアクセスはすべてサーバー側 createAdminClient() (service_role) 経由で
--   行うため、service_role に public スキーマのテーブル・シーケンスの権限を
--   明示的に与える。本番 Supabase では同じ内容を SQL Editor から実行済みで、
--   この migration はその状態をリポジトリに残して、以後の環境（ローカル・
--   新しい本番プロジェクト）でも同じ権限が揃うようにするもの。
--
-- ローカル（supabase start / db reset）では何も変わらない:
--   Supabase の初期設定が public スキーマのデフォルト権限で service_role に
--   同じ権限を与えているため、ローカルではこの migration は実質 no-op になる。
--   効いていないように見えても消さないこと。本番でこの権限を保つための記録。
--   なお、ローカルの anon / authenticated が初期設定で持っているテーブル権限は
--   この migration では触らない（`tests/supabase/rls/default-deny.test.ts` は
--   anon にテーブル権限がある前提で、RLS により結果が空になることを見ている）。
--
-- 方針:
--   - 付与先は service_role のみ。anon / authenticated には付けない
--     （public テーブルは RLS 有効 + ポリシーなしのデフォルト全拒否。
--      そこへ権限を足すと設計が崩れるため）。
--   - 付与するのは SELECT / INSERT / UPDATE / DELETE だけ。ローカルの
--     service_role は初期設定で TRUNCATE なども持つので、そこまで使うコードは
--     ローカルで通っても本番で落ちる。現時点でそういうコードは無い。
--   - 既存テーブルへの GRANT と、これから作られるテーブルへの
--     ALTER DEFAULT PRIVILEGES をセットで入れる。
--   - ALTER DEFAULT PRIVILEGES は FOR ROLE を省いているので、実行したロール
--     （本番の SQL Editor・migration ともに postgres。public のテーブルは
--      すべて postgres 所有）が作るオブジェクトが対象になる。
--   - 同じロール・同じ権限への重ねがけなので、この時点では何度流しても結果は
--     同じ。ただし後でどこかの権限を剥がした環境で手で流し直すと、剥がした分が
--     戻る点には注意する。

GRANT USAGE ON SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON ALL TABLES IN SCHEMA public TO service_role;

GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO service_role;
