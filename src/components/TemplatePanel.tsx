"use client";

import { useEffect, useState, useReducer } from "react";
import {
    getTemplates,
    deleteTemplate,
    updateTemplate,
    bumpTemplateUsage,
} from "@/lib/db";
import type { Template, EntryFormValues } from "@/types";

interface TemplatePanelProps {
    /** テンプレ適用コールバック */
    onApply: (values: Partial<EntryFormValues>) => void;
    /** 更新トリガー */
    refreshKey?: number;
}

export default function TemplatePanel({ onApply, refreshKey = 0 }: TemplatePanelProps) {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [localRefresh, incrementLocal] = useReducer((c: number) => c + 1, 0);

    useEffect(() => {
        let cancelled = false;
        getTemplates().then((tpls) => {
            if (!cancelled) setTemplates(tpls);
        });
        return () => { cancelled = true; };
    }, [refreshKey, localRefresh]);

    const handleApply = async (tpl: Template) => {
        await bumpTemplateUsage(tpl.id);
        onApply({
            visitTo: tpl.defaults.visitTo ?? "",
            payeeContent: tpl.defaults.payeeContent ?? "",
            amount: tpl.defaults.amount ?? (undefined as unknown as number),
            categoryId: tpl.defaults.categoryId ?? "",
            taxId: tpl.defaults.taxId ?? "",
            deptId: tpl.defaults.deptId ?? "",
            preApprovalNo: tpl.defaults.preApprovalNo ?? "",
            memo: tpl.defaults.memo ?? "",
        });
        incrementLocal();
    };

    const handleTogglePin = async (tpl: Template) => {
        await updateTemplate(tpl.id, { pinned: !tpl.pinned });
        incrementLocal();
    };

    const handleDelete = async (tpl: Template) => {
        if (!confirm(`テンプレ「${tpl.name}」を削除しますか？`)) return;
        await deleteTemplate(tpl.id);
        incrementLocal();
    };

    if (templates.length === 0) return null;

    return (
        <div className="panel" id="template-panel">
            <div className="panel-title">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1H4z" />
                </svg>
                テンプレ
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {templates.map((tpl) => (
                    <div
                        key={tpl.id}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            padding: "6px 4px",
                            borderRadius: "var(--radius-sm)",
                        }}
                    >
                        {/* 適用ボタン */}
                        <button
                            type="button"
                            className="btn-ghost"
                            style={{
                                flex: 1,
                                textAlign: "left",
                                fontSize: "0.8125rem",
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "4px 6px",
                                borderRadius: "var(--radius-sm)",
                            }}
                            onClick={() => handleApply(tpl)}
                        >
                            {tpl.pinned && (
                                <span style={{ color: "var(--warning)", fontSize: "0.75rem" }}>
                                    ★
                                </span>
                            )}
                            <span className="truncate">{tpl.name}</span>
                            <span
                                style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.6875rem",
                                    marginLeft: "auto",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                {tpl.usageCount}回
                            </span>
                        </button>

                        {/* ピン留め */}
                        <button
                            type="button"
                            className="btn-ghost btn-sm"
                            onClick={() => handleTogglePin(tpl)}
                            title={tpl.pinned ? "ピン解除" : "ピン留め"}
                            style={{ fontSize: "0.75rem", padding: "4px" }}
                        >
                            {tpl.pinned ? "★" : "☆"}
                        </button>

                        {/* 削除 */}
                        <button
                            type="button"
                            className="btn-ghost btn-sm"
                            onClick={() => handleDelete(tpl)}
                            title="削除"
                            style={{ fontSize: "0.75rem", padding: "4px", color: "var(--danger)" }}
                        >
                            ✕
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
