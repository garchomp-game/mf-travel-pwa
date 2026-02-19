"use client";
// ==========================================
// mf-travel-pwa — Dexie DB 定義
// docs/docs/06_storage_spec.md に準拠
// ==========================================

import Dexie, { type EntityTable } from "dexie";
import type {
    Entry,
    Template,
    MasterRecord,
    SettingRecord,
} from "@/types";

// --------------- DB クラス ---------------

class MfTravelDB extends Dexie {
    entries!: EntityTable<Entry, "id">;
    templates!: EntityTable<Template, "id">;
    masters!: EntityTable<MasterRecord, "key">;
    settings!: EntityTable<SettingRecord, "key">;

    constructor() {
        super("mf_travel_pwa");

        this.version(1).stores({
            entries:
                "id, date, createdAt, updatedAt, visitTo, payeeContent, [date+visitTo]",
            templates: "id, pinned, lastUsedAt, usageCount, name",
            masters: "key",
            settings: "key",
        });
    }
}

export const db = new MfTravelDB();

// --------------- Entry ヘルパー ---------------

export async function addEntry(entry: Entry): Promise<string> {
    return db.entries.add(entry);
}

export async function updateEntry(
    id: string,
    changes: Partial<Entry>,
): Promise<number> {
    return db.entries.update(id, { ...changes, updatedAt: Date.now() });
}

export async function deleteEntry(id: string): Promise<void> {
    return db.entries.delete(id);
}

/**
 * 指定月のエントリを date 昇順で取得
 * @param yearMonth "YYYY-MM"
 */
export async function getEntriesByMonth(yearMonth: string): Promise<Entry[]> {
    const start = `${yearMonth}-01`;
    const end = `${yearMonth}-31`; // 日が存在しなくても文字列比較で問題ない
    return db.entries
        .where("date")
        .between(start, end, true, true)
        .sortBy("date");
}

/** 最近の履歴を createdAt 降順で取得 */
export async function getRecentEntries(limit = 10): Promise<Entry[]> {
    return db.entries.orderBy("createdAt").reverse().limit(limit).toArray();
}

/** 全エントリを取得（頻度集計用） */
export async function getAllEntries(): Promise<Entry[]> {
    return db.entries.toArray();
}

// --------------- Template ヘルパー ---------------

/** ピン留め優先 → lastUsedAt 降順 */
export async function getTemplates(): Promise<Template[]> {
    const all = await db.templates.toArray();
    return all.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.lastUsedAt - a.lastUsedAt;
    });
}

export async function addTemplate(template: Template): Promise<string> {
    return db.templates.add(template);
}

export async function updateTemplate(
    id: string,
    changes: Partial<Template>,
): Promise<number> {
    return db.templates.update(id, changes);
}

export async function deleteTemplate(id: string): Promise<void> {
    return db.templates.delete(id);
}

/** テンプレ使用カウンタを増加 */
export async function bumpTemplateUsage(id: string): Promise<void> {
    const tpl = await db.templates.get(id);
    if (tpl) {
        await db.templates.update(id, {
            usageCount: tpl.usageCount + 1,
            lastUsedAt: Date.now(),
        });
    }
}

// --------------- Masters ヘルパー ---------------

export async function getMasterItems(
    key: MasterRecord["key"],
): Promise<MasterRecord["value"]> {
    const rec = await db.masters.get(key);
    return rec?.value ?? [];
}

export async function setMasterItems(
    key: MasterRecord["key"],
    value: MasterRecord["value"],
): Promise<void> {
    await db.masters.put({ key, value });
}

// --------------- Settings ヘルパー ---------------

export async function getSetting<T>(key: string): Promise<T | undefined> {
    const rec = await db.settings.get(key);
    return rec?.value as T | undefined;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
    await db.settings.put({ key, value });
}
