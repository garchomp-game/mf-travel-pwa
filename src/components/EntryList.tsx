"use client";

import { useState, useMemo } from "react";
import Fuse from "fuse.js";
import type { Entry } from "@/types";

interface EntryListProps {
    entries: Entry[];
    onEdit: (entry: Entry) => void;
    onDelete: (entryId: string) => void;
}

export default function EntryList({ entries, onEdit, onDelete }: EntryListProps) {
    const [query, setQuery] = useState("");

    // Fuse.js セットアップ
    const fuse = useMemo(
        () =>
            new Fuse(entries, {
                keys: ["visitTo", "payeeContent", "memo"],
                threshold: 0.3,
            }),
        [entries],
    );

    const filtered = useMemo(() => {
        if (!query.trim()) return entries;
        return fuse.search(query).map((r) => r.item);
    }, [query, fuse, entries]);

    const handleDelete = (entry: Entry) => {
        if (!confirm(`「${entry.visitTo} — ${entry.payeeContent}」を削除しますか？`)) return;
        onDelete(entry.id);
    };

    return (
        <div id="entry-list">
            {/* 検索 */}
            <div style={{ marginBottom: "12px" }}>
                <input
                    type="text"
                    className="form-input"
                    placeholder="検索…（訪問先 / 支払先 / メモ）"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    id="search-entries"
                />
            </div>

            {/* サマリーバー */}
            <div className="summary-bar" style={{ marginBottom: "12px" }}>
                <span className="summary-count">{filtered.length}件</span>
            </div>

            {/* 一覧 */}
            {filtered.length === 0 ? (
                <div className="empty-state">
                    <p style={{ fontSize: "2rem", marginBottom: "8px" }}>📭</p>
                    <p>データがありません</p>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {filtered.map((entry) => (
                        <EntryRow
                            key={entry.id}
                            entry={entry}
                            onEdit={() => onEdit(entry)}
                            onDelete={() => handleDelete(entry)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// ---------- 行コンポーネント ----------

function EntryRow({
    entry,
    onEdit,
    onDelete,
}: {
    entry: Entry;
    onEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <div className="card">
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                }}
            >
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "3px",
                        }}
                    >
                        <span
                            style={{
                                fontSize: "0.6875rem",
                                color: "var(--text-muted)",
                                whiteSpace: "nowrap",
                            }}
                        >
                            {entry.date.replace(/-/g, "/")}
                        </span>
                        <span
                            className="truncate"
                            style={{ fontSize: "0.9rem", fontWeight: 700 }}
                        >
                            {entry.visitTo}
                        </span>
                        {entry.roundTrip && (
                            <span
                                style={{
                                    fontSize: "0.6875rem",
                                    fontWeight: 600,
                                    color: "var(--primary)",
                                    background: "var(--primary-light)",
                                    padding: "1px 8px",
                                    borderRadius: "var(--radius-full)",
                                    whiteSpace: "nowrap",
                                }}
                            >
                                🔄 往復
                            </span>
                        )}
                    </div>
                    <div
                        className="truncate"
                        style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}
                    >
                        {entry.payeeContent}
                    </div>
                    {entry.memo && (
                        <div
                            className="truncate"
                            style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                                marginTop: "2px",
                            }}
                        >
                            📝 {entry.memo}
                        </div>
                    )}
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        marginLeft: "12px",
                    }}
                >
                    <button
                        type="button"
                        className="btn-icon"
                        onClick={onEdit}
                        title="編集"
                    >
                        <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zM13.5 5.793 9.793 2.086 3.75 8.13a.5.5 0 0 0-.128.224l-1.5 4.5a.5.5 0 0 0 .632.633l4.5-1.5a.5.5 0 0 0 .224-.13L13.5 5.792z" />
                        </svg>
                    </button>
                    <button
                        type="button"
                        className="btn-icon danger"
                        onClick={onDelete}
                        title="削除"
                    >
                        <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
                            <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
