# mf-travel-pwa docs pack

交通費入力特化PWA（Next.js想定）の **docs/ 一式** と **AGENTS.md** をまとめたパックです。

- `docs/`：要件定義〜設計〜テスト観点
- `docs/adr/`：技術選定の意思決定ログ（ADR）
- `AGENTS.md`：Antigravity/エージェント向けのプロジェクトルール

## 使い方（例）
1. Next.js プロジェクトのルートにこのZIPを展開
2. `docs/` を自分の事情（会社の必須項目・運用）に合わせて追記/修正
3. エージェントを使う場合は `AGENTS.md` をルールとして参照させる

## 編集の指針
- MVPの「やる/やらない」を `docs/02_scope_mvp.md` で固定
- フォーム項目の最終決定は `docs/04_ui_spec.md` に反映
- DBスキーマ確定は `docs/06_storage_spec.md` と `docs/adr/0002-data-storage.md` を更新
