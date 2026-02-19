// ==========================================
// mf-travel-pwa — Zod バリデーションスキーマ
// docs/docs/01_requirements.md に準拠
// ==========================================

import { z } from "zod";

/** クイック入力フォーム用スキーマ */
export const entrySchema = z.object({
    date: z
        .string()
        .min(1, "日付は必須です")
        .regex(/^\d{4}-\d{2}-\d{2}$/, "日付の形式が正しくありません"),
    visitTo: z.string().min(1, "訪問先は必須です"),
    payeeContent: z.string().min(1, "支払先・内容は必須です"),
    amount: z
        .number({ message: "金額は必須です" })
        .positive("金額は正の数を入力してください"),
    categoryId: z.string().optional(),
    taxId: z.string().optional(),
    deptId: z.string().optional(),
    preApprovalNo: z.string().optional(),
    memo: z.string().optional(),
    saveAsTemplate: z.boolean().optional(),
    templateName: z.string().optional(),
});

export type EntrySchemaType = z.infer<typeof entrySchema>;
