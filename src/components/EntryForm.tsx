"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { entrySchema } from "@/lib/schemas";
import { todayString } from "@/lib/defaults";
import { getMasterItems } from "@/lib/db";
import type { EntryFormValues, MasterItem } from "@/types";

interface EntryFormProps {
    /** 初期値（編集時やテンプレ/履歴適用時に利用） */
    initialValues?: Partial<EntryFormValues>;
    /** 保存コールバック */
    onSave: (values: EntryFormValues) => Promise<void>;
    /** 編集モードか */
    isEditing?: boolean;
    /** 編集キャンセル */
    onCancel?: () => void;
}

export default function EntryForm({
    initialValues,
    onSave,
    isEditing = false,
    onCancel,
}: EntryFormProps) {
    const [detailOpen, setDetailOpen] = useState(false);
    const [categories, setCategories] = useState<MasterItem[]>([]);
    const [taxes, setTaxes] = useState<MasterItem[]>([]);
    const [departments, setDepartments] = useState<MasterItem[]>([]);

    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<EntryFormValues>({
        resolver: zodResolver(entrySchema),
        defaultValues: {
            date: todayString(),
            visitTo: "",
            payeeContent: "",
            amount: undefined as unknown as number,
            categoryId: "",
            taxId: "",
            deptId: "",
            preApprovalNo: "",
            memo: "",
            saveAsTemplate: false,
            templateName: "",
            ...initialValues,
        },
    });

    // マスタ読み込み
    useEffect(() => {
        async function loadMasters() {
            const [cats, txs, depts] = await Promise.all([
                getMasterItems("categories"),
                getMasterItems("taxes"),
                getMasterItems("departments"),
            ]);
            setCategories(cats);
            setTaxes(txs);
            setDepartments(depts);
        }
        loadMasters();
    }, []);

    // initialValues が変わったらフォームにセット
    useEffect(() => {
        if (initialValues) {
            const fields = Object.keys(initialValues) as (keyof EntryFormValues)[];
            for (const key of fields) {
                const val = initialValues[key];
                if (val !== undefined) {
                    setValue(key, val as EntryFormValues[typeof key]);
                }
            }
        }
    }, [initialValues, setValue]);

    const onSubmit = async (values: EntryFormValues) => {
        await onSave(values);
        if (!isEditing) {
            // 連続入力: フォームリセット、日付は今日のまま
            reset({
                date: todayString(),
                visitTo: "",
                payeeContent: "",
                amount: undefined as unknown as number,
                categoryId: "",
                taxId: "",
                deptId: "",
                preApprovalNo: "",
                memo: "",
                saveAsTemplate: false,
                templateName: "",
            });
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="card" id="entry-form">
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {/* 日付 */}
                <div>
                    <label htmlFor="date" className="form-label">
                        日付 <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                        id="date"
                        type="date"
                        className="form-input"
                        {...register("date")}
                    />
                    {errors.date && (
                        <p className="form-error">{errors.date.message}</p>
                    )}
                </div>

                {/* 訪問先 */}
                <div>
                    <label htmlFor="visitTo" className="form-label">
                        訪問先 <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                        id="visitTo"
                        type="text"
                        className="form-input"
                        placeholder="例: 本社、渋谷オフィス"
                        {...register("visitTo")}
                    />
                    {errors.visitTo && (
                        <p className="form-error">{errors.visitTo.message}</p>
                    )}
                </div>

                {/* 支払先・内容 */}
                <div>
                    <label htmlFor="payeeContent" className="form-label">
                        支払先・内容 <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                        id="payeeContent"
                        type="text"
                        className="form-input"
                        placeholder="例: 成瀬→外苑前（Metro）"
                        {...register("payeeContent")}
                    />
                    {errors.payeeContent && (
                        <p className="form-error">{errors.payeeContent.message}</p>
                    )}
                </div>

                {/* 合計金額 */}
                <div>
                    <label htmlFor="amount" className="form-label">
                        合計金額 <span style={{ color: "var(--danger)" }}>*</span>
                    </label>
                    <input
                        id="amount"
                        type="number"
                        className="form-input"
                        placeholder="0"
                        inputMode="numeric"
                        {...register("amount", { valueAsNumber: true })}
                    />
                    {errors.amount && (
                        <p className="form-error">{errors.amount.message}</p>
                    )}
                </div>

                {/* 詳細（折りたたみ） */}
                <div>
                    <button
                        type="button"
                        className="collapsible-trigger"
                        aria-expanded={detailOpen}
                        onClick={() => setDetailOpen(!detailOpen)}
                    >
                        <span>詳細項目</span>
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 16 16"
                            fill="currentColor"
                        >
                            <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z" />
                        </svg>
                    </button>

                    {detailOpen && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "4px" }}>
                            {/* 経費科目 */}
                            {categories.length > 0 && (
                                <div>
                                    <label htmlFor="categoryId" className="form-label">
                                        経費科目
                                    </label>
                                    <select
                                        id="categoryId"
                                        className="form-select"
                                        {...register("categoryId")}
                                    >
                                        <option value="">選択してください</option>
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* 税区分 */}
                            {taxes.length > 0 && (
                                <div>
                                    <label htmlFor="taxId" className="form-label">
                                        税区分
                                    </label>
                                    <select
                                        id="taxId"
                                        className="form-select"
                                        {...register("taxId")}
                                    >
                                        <option value="">選択してください</option>
                                        {taxes.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* 費用負担部門 */}
                            {departments.length > 0 && (
                                <div>
                                    <label htmlFor="deptId" className="form-label">
                                        費用負担部門
                                    </label>
                                    <select
                                        id="deptId"
                                        className="form-select"
                                        {...register("deptId")}
                                    >
                                        <option value="">選択してください</option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* 事前申請番号 */}
                            <div>
                                <label htmlFor="preApprovalNo" className="form-label">
                                    事前申請番号
                                </label>
                                <input
                                    id="preApprovalNo"
                                    type="text"
                                    className="form-input"
                                    placeholder=""
                                    {...register("preApprovalNo")}
                                />
                            </div>

                            {/* メモ */}
                            <div>
                                <label htmlFor="memo" className="form-label">
                                    メモ
                                </label>
                                <textarea
                                    id="memo"
                                    className="form-input"
                                    rows={2}
                                    placeholder="任意のメモ"
                                    {...register("memo")}
                                    style={{ resize: "vertical" }}
                                />
                            </div>

                            {/* テンプレ保存 */}
                            {!isEditing && (
                                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                                    <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8125rem", cursor: "pointer" }}>
                                        <input
                                            type="checkbox"
                                            {...register("saveAsTemplate")}
                                        />
                                        テンプレとして保存
                                    </label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="テンプレ名（任意）"
                                        {...register("templateName")}
                                        style={{ flex: 1, minWidth: "120px" }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* ボタン */}
                <div style={{ display: "flex", gap: "8px", paddingTop: "4px" }}>
                    <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        disabled={isSubmitting}
                        id="save-entry-btn"
                    >
                        {isSubmitting ? "保存中..." : isEditing ? "更新" : "保存"}
                    </button>
                    {isEditing && onCancel && (
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={onCancel}
                        >
                            キャンセル
                        </button>
                    )}
                </div>
            </div>
        </form>
    );
}
