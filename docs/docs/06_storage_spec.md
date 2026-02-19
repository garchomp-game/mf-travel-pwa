# ストレージ仕様（IndexedDB / Dexie）

## 方針
- ローカル完結（オフラインでも保存）
- 履歴・テンプレが増えても検索/並び替えが速いこと
- 将来のマイグレーションを考慮してバージョン管理する

## DB名
- mf_travel_pwa

## テーブル案
### entries
- pk: id
- indexes:
  - date
  - createdAt
  - visitTo
  - payeeContent
  - updatedAt
  - [date+visitTo] (必要なら)

### templates
- pk: id
- indexes:
  - pinned
  - lastUsedAt
  - usageCount
  - name

### masters
- pk: key（固定: 'categories' | 'taxes' | 'departments'）
- value: 配列

### settings
- pk: key（固定）
- value

## マイグレーション指針
- schema変更時はDexie versionを上げる
- 破壊的変更は ADR と docs に記録
