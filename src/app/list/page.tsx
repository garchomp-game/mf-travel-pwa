"use client";

import { useState, useEffect, useReducer } from "react";
import MonthSelector from "@/components/MonthSelector";
import EntryList from "@/components/EntryList";
import ExportActions from "@/components/ExportActions";
import EntryForm from "@/components/EntryForm";
import {
    getEntriesByMonth,
    updateEntry,
    deleteEntry,
    getMasterItems,
} from "@/lib/db";
import { currentYearMonth } from "@/lib/defaults";
import type { Entry, EntryFormValues } from "@/types";

export default function ListPage() {
    const [yearMonth, setYearMonth] = useState(currentYearMonth());
    const [entries, setEntries] = useState<Entry[]>([]);
    const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
    const [refreshCount, incrementRefresh] = useReducer((c: number) => c + 1, 0);

    useEffect(() => {
        let cancelled = false;
        getEntriesByMonth(yearMonth).then((data) => {
            if (!cancelled) setEntries(data);
        });
        return () => { cancelled = true; };
    }, [yearMonth, refreshCount]);

    const handleEdit = (entry: Entry) => {
        setEditingEntry(entry);
    };

    const handleDelete = async (entryId: string) => {
        await deleteEntry(entryId);
        incrementRefresh();
    };

    const handleEditSave = async (values: EntryFormValues) => {
        if (!editingEntry) return;

        const [cats, txs, depts] = await Promise.all([
            getMasterItems("categories"),
            getMasterItems("taxes"),
            getMasterItems("departments"),
        ]);

        await updateEntry(editingEntry.id, {
            date: values.date,
            visitTo: values.visitTo,
            payeeContent: values.payeeContent,
            roundTrip: values.roundTrip,
            categoryId: values.categoryId || undefined,
            categoryLabel: cats.find((c) => c.id === values.categoryId)?.label,
            taxId: values.taxId || undefined,
            taxLabel: txs.find((t) => t.id === values.taxId)?.label,
            deptId: values.deptId || undefined,
            deptLabel: depts.find((d) => d.id === values.deptId)?.label,
            preApprovalNo: values.preApprovalNo || undefined,
            memo: values.memo || undefined,
        });

        setEditingEntry(null);
        incrementRefresh();
    };

    return (
        <div className="page-content" style={{ padding: "0 16px 24px" }}>
            <div className="page-header">
                <h1 className="page-title">月次一覧</h1>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <MonthSelector yearMonth={yearMonth} onChange={setYearMonth} />

                {/* 編集モーダル */}
                {editingEntry && (
                    <div className="modal-overlay" onClick={(e) => {
                        if (e.target === e.currentTarget) setEditingEntry(null);
                    }}>
                        <div className="modal-content">
                            <EntryForm
                                initialValues={{
                                    date: editingEntry.date,
                                    visitTo: editingEntry.visitTo,
                                    payeeContent: editingEntry.payeeContent,
                                    roundTrip: editingEntry.roundTrip,
                                    categoryId: editingEntry.categoryId ?? "",
                                    taxId: editingEntry.taxId ?? "",
                                    deptId: editingEntry.deptId ?? "",
                                    preApprovalNo: editingEntry.preApprovalNo ?? "",
                                    memo: editingEntry.memo ?? "",
                                }}
                                onSave={handleEditSave}
                                isEditing
                                onCancel={() => setEditingEntry(null)}
                            />
                        </div>
                    </div>
                )}

                <EntryList
                    entries={entries}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />

                {/* エクスポートはリスト下部 */}
                {entries.length > 0 && (
                    <ExportActions entries={entries} yearMonth={yearMonth} />
                )}
            </div>
        </div>
    );
}
