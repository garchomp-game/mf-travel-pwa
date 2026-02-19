# ADR 0002: Data Storage

## Status
Accepted

## Decision
- データ永続化は IndexedDB を採用
- ライブラリは Dexie を採用

## Context
- 履歴/テンプレ/一覧検索が中心で、ローカル完結が最重要
- LocalStorage では容量・クエリ性が弱い
- 将来のスキーマ変更（マイグレーション）に対応したい

## Consequences
- DBスキーマは `docs/06_storage_spec.md` を唯一の正とする
- 破壊的変更時は migration と export/import（バックアップ）を検討
