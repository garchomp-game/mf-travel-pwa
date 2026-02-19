"use client";

import { useState, useCallback, useEffect } from "react";
import EntryForm from "@/components/EntryForm";
import HistoryPanel from "@/components/HistoryPanel";
import TemplatePanel from "@/components/TemplatePanel";

/** crypto.randomUUID のフォールバック（非セキュアコンテキスト対応） */
function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // fallback: random hex
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
import {
  addEntry,
  addTemplate,
  getMasterItems,
  getSetting,
} from "@/lib/db";
import {
  todayString,
  DEFAULT_CATEGORIES,
  DEFAULT_TAXES,
  DEFAULT_DEPARTMENTS,
  DEFAULT_SETTINGS,
} from "@/lib/defaults";
import { setMasterItems, setSetting } from "@/lib/db";
import type { EntryFormValues, AppSettings } from "@/types";

export default function QuickAddPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [formValues, setFormValues] = useState<Partial<EntryFormValues> | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  // 初回: マスタが空ならデフォルトをシード
  useEffect(() => {
    async function seed() {
      const cats = await getMasterItems("categories");
      if (cats.length === 0) {
        await setMasterItems("categories", DEFAULT_CATEGORIES);
      }
      const txs = await getMasterItems("taxes");
      if (txs.length === 0) {
        await setMasterItems("taxes", DEFAULT_TAXES);
      }
      const depts = await getMasterItems("departments");
      if (depts.length === 0 && DEFAULT_DEPARTMENTS.length > 0) {
        await setMasterItems("departments", DEFAULT_DEPARTMENTS);
      }
      const settings = await getSetting<AppSettings>("appSettings");
      if (!settings) {
        await setSetting("appSettings", DEFAULT_SETTINGS);
      }
    }
    seed();
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleSave = useCallback(
    async (values: EntryFormValues) => {
      // マスタからラベルを解決
      const [cats, txs, depts] = await Promise.all([
        getMasterItems("categories"),
        getMasterItems("taxes"),
        getMasterItems("departments"),
      ]);

      const id = generateId();
      const now = Date.now();

      await addEntry({
        id,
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
        createdAt: now,
        updatedAt: now,
      });

      // テンプレ保存
      if (values.saveAsTemplate) {
        const templateName =
          values.templateName?.trim() ||
          `${values.visitTo} — ${values.payeeContent}`;

        await addTemplate({
          id: generateId(),
          name: templateName,
          pinned: false,
          defaults: {
            date: todayString(),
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
          },
          usageCount: 0,
          lastUsedAt: now,
        });
      }

      setRefreshKey((k) => k + 1);
      showToast("保存しました ✓");
    },
    [],
  );

  const handleApply = useCallback((values: Partial<EntryFormValues>) => {
    setFormValues({ ...values, date: todayString() });
  }, []);

  return (
    <div className="page-content" style={{ padding: "0 16px 24px" }}>
      <div className="page-header">
        <h1 className="page-title">交通費を記録</h1>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <EntryForm
          key={refreshKey}
          initialValues={formValues}
          onSave={handleSave}
        />

        <HistoryPanel onApply={handleApply} refreshKey={refreshKey} />
        <TemplatePanel onApply={handleApply} refreshKey={refreshKey} />
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
