// ==========================================
// mf-travel-pwa — 共有型定義
// docs/docs/05_data_model.md に準拠
// ==========================================

/** 領収書/明細の参照情報（MVPではメタ情報のみ） */
export interface ReceiptRef {
    name: string;
    note?: string;
}

/** 交通費明細エンティティ */
export interface Entry {
    id: string;
    date: string; // YYYY-MM-DD
    visitTo: string;
    payeeContent: string;
    roundTrip: boolean;
    categoryId?: string;
    categoryLabel?: string;
    taxId?: string;
    taxLabel?: string;
    deptId?: string;
    deptLabel?: string;
    preApprovalNo?: string;
    memo?: string;
    receiptRefs?: ReceiptRef[];
    sourceTemplateId?: string;
    createdAt: number; // epoch ms
    updatedAt: number; // epoch ms
}

/** テンプレのデフォルト値（Entry から id/createdAt/updatedAt を除外） */
export type TemplateDefaults = Omit<Entry, "id" | "createdAt" | "updatedAt">;

/** テンプレエンティティ */
export interface Template {
    id: string;
    name: string;
    pinned: boolean;
    defaults: Partial<TemplateDefaults>;
    usageCount: number;
    lastUsedAt: number; // epoch ms
}

/** マスタアイテム（科目/税区分/部門で共通） */
export interface MasterItem {
    id: string;
    label: string;
}

/** マスタ一覧 */
export interface Masters {
    categories: MasterItem[];
    taxes: MasterItem[];
    departments: MasterItem[];
}

/** マスタ KV ストア用レコード */
export interface MasterRecord {
    key: "categories" | "taxes" | "departments";
    value: MasterItem[];
}

/** アプリ設定 */
export interface AppSettings {
    inheritLastSelections: boolean;
    defaultCategoryId?: string;
    defaultTaxId?: string;
    defaultDeptId?: string;
}

/** 設定 KV ストア用レコード */
export interface SettingRecord {
    key: string;
    value: unknown;
}

/** フォームの入力値型 */
export interface EntryFormValues {
    date: string;
    visitTo: string;
    payeeContent: string;
    roundTrip: boolean;
    categoryId?: string;
    taxId?: string;
    deptId?: string;
    preApprovalNo?: string;
    memo?: string;
    saveAsTemplate?: boolean;
    templateName?: string;
}
