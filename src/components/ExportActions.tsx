"use client";

import { useState } from "react";
import { exportCSV, entriesToCopyText } from "@/lib/export";
import type { Entry } from "@/types";

interface ExportActionsProps {
    entries: Entry[];
    yearMonth: string;
}

export default function ExportActions({ entries, yearMonth }: ExportActionsProps) {
    const [copied, setCopied] = useState(false);

    const handleCSV = () => {
        if (entries.length === 0) return;
        exportCSV(entries, `交通費_${yearMonth}.csv`);
    };

    const handleCopy = async () => {
        if (entries.length === 0) return;
        const text = entriesToCopyText(entries);
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // fallback
            const ta = document.createElement("textarea");
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div
            style={{
                display: "flex",
                gap: "8px",
            }}
            id="export-actions"
        >
            <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleCSV}
                disabled={entries.length === 0}
                style={{ flex: 1 }}
            >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z" />
                    <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z" />
                </svg>
                CSV
            </button>
            <button
                type="button"
                className={`btn btn-sm ${copied ? "btn-accent" : "btn-outline"}`}
                onClick={handleCopy}
                disabled={entries.length === 0}
                style={{ flex: 1 }}
            >
                {copied ? "✓ コピーしました" : "📋 テキストコピー"}
            </button>
        </div>
    );
}
