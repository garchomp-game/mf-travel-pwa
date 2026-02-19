# データモデル

## エンティティ
- Entry（交通費明細）
- Template（テンプレ）
- Masters（マスタ：経費科目/税区分/部門）
- AppSettings（設定：前回値引継ぎ等）

## Entry
- id: string (uuid)
- date: string (YYYY-MM-DD)
- visitTo: string
- payeeContent: string
- amount: number
- categoryId?: string
- categoryLabel?: string
- taxId?: string
- taxLabel?: string
- deptId?: string
- deptLabel?: string
- preApprovalNo?: string
- memo?: string
- receiptRefs?: Array<{ name: string; note?: string; }>
  - MVPでは参照情報のみでも可（Blob保存は後で）
- sourceTemplateId?: string
- createdAt: number (epoch ms)
- updatedAt: number (epoch ms)

## Template
- id: string
- name: string
- pinned: boolean
- defaults: Partial<Entry> (id/createdAt/updatedAtは除外)
- usageCount: number
- lastUsedAt: number

## Masters
- categories: Array<{ id: string; label: string; }>
- taxes: Array<{ id: string; label: string; }>
- departments: Array<{ id: string; label: string; }>

## AppSettings（例）
- inheritLastSelections: boolean
- defaultCategoryId?: string
- defaultTaxId?: string
- defaultDeptId?: string
