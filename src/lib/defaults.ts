// ==========================================
// mf-travel-pwa — デフォルト値 / 初期マスタデータ
// ==========================================

import type { MasterItem, AppSettings } from "@/types";

/** 経費科目の初期値 */
export const DEFAULT_CATEGORIES: MasterItem[] = [
    { id: "cat-train", label: "電車代" },
    { id: "cat-bus", label: "バス代" },
    { id: "cat-taxi", label: "タクシー代" },
    { id: "cat-highway", label: "高速代" },
    { id: "cat-parking", label: "駐車場代" },
    { id: "cat-other", label: "その他交通費" },
];

/** 税区分の初期値 */
export const DEFAULT_TAXES: MasterItem[] = [
    { id: "tax-10", label: "課税仕入10%" },
    { id: "tax-8r", label: "課税仕入8%（軽減）" },
    { id: "tax-exempt", label: "非課税" },
];

/** 部門の初期値（空 — ユーザーが追加） */
export const DEFAULT_DEPARTMENTS: MasterItem[] = [];

/** AppSettings のデフォルト値 */
export const DEFAULT_SETTINGS: AppSettings = {
    inheritLastSelections: true,
};

/** 今日の日付を YYYY-MM-DD で取得 */
export function todayString(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

/** 現在の年月を YYYY-MM で取得 */
export function currentYearMonth(): string {
    return todayString().slice(0, 7);
}
