"use client";

import { useEffect, useState, useMemo } from "react";
import { getRecentEntries, getAllEntries } from "@/lib/db";
import type { Entry, EntryFormValues } from "@/types";

interface HistoryPanelProps {
    /** 履歴をタップしたときのコールバック */
    onApply: (values: Partial<EntryFormValues>) => void;
    /** 更新トリガー（保存ごとにインクリメント） */
    refreshKey?: number;
}

/** visitTo + payeeContent をキーにした頻度集計 */
interface FrequencyItem {
    visitTo: string;
    payeeContent: string;
    roundTrip: boolean;
    count: number;
    categoryId?: string;
    taxId?: string;
    deptId?: string;
}

export default function HistoryPanel({ onApply, refreshKey = 0 }: HistoryPanelProps) {
    const [recentEntries, setRecentEntries] = useState<Entry[]>([]);
    const [allEntries, setAllEntries] = useState<Entry[]>([]);
    const [tab, setTab] = useState<"recent" | "frequent">("recent");

    useEffect(() => {
        async function load() {
            const [recent, all] = await Promise.all([
                getRecentEntries(10),
                getAllEntries(),
            ]);
            setRecentEntries(recent);
            setAllEntries(all);
        }
        load();
    }, [refreshKey]);

    // 頻度集計
    const frequentItems = useMemo<FrequencyItem[]>(() => {
        const map = new Map<string, FrequencyItem>();
        for (const e of allEntries) {
            const key = `${e.visitTo}::${e.payeeContent}`;
            const existing = map.get(key);
            if (existing) {
                existing.count++;
                // 最新の往復設定を採用
                existing.roundTrip = e.roundTrip;
            } else {
                map.set(key, {
                    visitTo: e.visitTo,
                    payeeContent: e.payeeContent,
                    roundTrip: e.roundTrip,
                    count: 1,
                    categoryId: e.categoryId,
                    taxId: e.taxId,
                    deptId: e.deptId,
                });
            }
        }
        return Array.from(map.values())
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
    }, [allEntries]);

    const handleApply = (entry: Partial<Entry> | FrequencyItem) => {
        onApply({
            visitTo: entry.visitTo,
            payeeContent: entry.payeeContent,
            roundTrip: entry.roundTrip,
            categoryId: entry.categoryId,
            taxId: entry.taxId,
            deptId: entry.deptId,
        });
    };

    const hasHistory = recentEntries.length > 0 || frequentItems.length > 0;

    if (!hasHistory) return null;

    return (
        <div className="panel" id="history-panel">
            <div className="panel-title">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 3.5a.5.5 0 0 0-1 0V8a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 7.71V3.5z" />
                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
                </svg>
                履歴
            </div>

            {/* タブ切替 */}
            <div style={{ display: "flex", gap: "4px", marginBottom: "8px" }}>
                <button
                    type="button"
                    className={`chip ${tab === "recent" ? "chip-active" : ""}`}
                    onClick={() => setTab("recent")}
                >
                    最近
                </button>
                <button
                    type="button"
                    className={`chip ${tab === "frequent" ? "chip-active" : ""}`}
                    onClick={() => setTab("frequent")}
                >
                    よく使う
                </button>
            </div>

            {/* 一覧 */}
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                {tab === "recent" &&
                    recentEntries.map((e) => (
                        <button
                            key={e.id}
                            type="button"
                            className="btn-ghost"
                            style={{
                                textAlign: "left",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "8px 10px",
                                borderRadius: "var(--radius-sm)",
                                fontSize: "0.8125rem",
                            }}
                            onClick={() => handleApply(e)}
                        >
                            <span className="truncate" style={{ flex: 1 }}>
                                {e.visitTo} — {e.payeeContent}
                            </span>
                            {e.roundTrip && (
                                <span style={{ fontSize: "0.6875rem", color: "var(--primary)", marginLeft: "6px", whiteSpace: "nowrap" }}>
                                    🔄 往復
                                </span>
                            )}
                        </button>
                    ))}

                {tab === "frequent" &&
                    frequentItems.map((item) => (
                        <button
                            key={`${item.visitTo}::${item.payeeContent}`}
                            type="button"
                            className="btn-ghost"
                            style={{
                                textAlign: "left",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "8px 10px",
                                borderRadius: "var(--radius-sm)",
                                fontSize: "0.8125rem",
                            }}
                            onClick={() => handleApply(item)}
                        >
                            <span className="truncate" style={{ flex: 1 }}>
                                {item.visitTo} — {item.payeeContent}
                            </span>
                            <span style={{ color: "var(--text-muted)", marginLeft: "8px", whiteSpace: "nowrap" }}>
                                {item.count}回
                                {item.roundTrip && " 🔄"}
                            </span>
                        </button>
                    ))}

                {tab === "recent" && recentEntries.length === 0 && (
                    <p className="empty-state" style={{ padding: "12px" }}>
                        まだ履歴がありません
                    </p>
                )}
                {tab === "frequent" && frequentItems.length === 0 && (
                    <p className="empty-state" style={{ padding: "12px" }}>
                        まだ履歴がありません
                    </p>
                )}
            </div>
        </div>
    );
}
