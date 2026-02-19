# 出力仕様

## 目的
- 締切前にまとめて入力するための「一覧/CSV」を作る
- Money Forward のCSVインポートに寄せられるなら寄せる（会社設定に依存）

## CSV仕様（MVP）
### 文字コード
- UTF-8（必要ならBOM付与オプション）

### 列（候補）
- date
- visitTo
- payeeContent
- amount
- category
- tax
- department
- memo
- preApprovalNo

### 並び順
- date昇順（同日内は createdAt 昇順）

## コピー用テキスト出力（MVP）
- 1行=1明細
- 例：
  - 2026/02/19 | 本社 | 成瀬→外苑前 | 1342 | 電車代-通勤(製) | 課税仕入10% | 未定チーム | メモ...

## 将来拡張
- Money Forward のテンプレCSVに合わせて列名/形式を切替可能にする（ExportPreset）
