// ==========================================
// mf-travel-pwa — エクスポート機能
// docs/docs/07_export_spec.md に準拠
// ==========================================

import Papa from "papaparse";
import type { Entry } from "@/types";

/** CSV 列定義 */
const CSV_HEADERS = [
    "日付",
    "訪問先",
    "支払先・内容",
    "往復",
    "経費科目",
    "税区分",
    "費用負担部門",
    "メモ",
    "事前申請番号",
] as const;

/** Entry を CSV 行に変換 */
function entryToRow(e: Entry): string[] {
    return [
        e.date,
        e.visitTo,
        e.payeeContent,
        e.roundTrip ? "○" : "",
        e.categoryLabel ?? "",
        e.taxLabel ?? "",
        e.deptLabel ?? "",
        e.memo ?? "",
        e.preApprovalNo ?? "",
    ];
}

/**
 * エントリ配列を CSV としてダウンロード
 * date 昇順 → createdAt 昇順でソート済み想定
 */
export function exportCSV(entries: Entry[], filename?: string): void {
    const sorted = [...entries].sort((a, b) => {
        const d = a.date.localeCompare(b.date);
        if (d !== 0) return d;
        return a.createdAt - b.createdAt;
    });

    const csv = Papa.unparse({
        fields: [...CSV_HEADERS],
        data: sorted.map(entryToRow),
    });

    // UTF-8 BOM 付きで出力
    const bom = "\uFEFF";
    const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename ?? `交通費_${sorted[0]?.date.slice(0, 7) ?? "export"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

/**
 * コピー用テキスト出力（1行=1明細）
 * 例: 2026/02/19 | 本社 | 成瀬→外苑前 | 往復 | 電車代 | 課税仕入10%
 */
export function entriesToCopyText(entries: Entry[]): string {
    const sorted = [...entries].sort((a, b) => {
        const d = a.date.localeCompare(b.date);
        if (d !== 0) return d;
        return a.createdAt - b.createdAt;
    });

    return sorted
        .map((e) => {
            const parts = [
                e.date.replace(/-/g, "/"),
                e.visitTo,
                e.payeeContent,
                e.roundTrip ? "往復" : "片道",
                e.categoryLabel ?? "",
                e.taxLabel ?? "",
                e.deptLabel ?? "",
                e.memo ?? "",
            ].filter(Boolean);
            return parts.join(" | ");
        })
        .join("\n");
}
