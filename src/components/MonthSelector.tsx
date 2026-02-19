"use client";

interface MonthSelectorProps {
    /** "YYYY-MM" */
    yearMonth: string;
    onChange: (yearMonth: string) => void;
}

export default function MonthSelector({ yearMonth, onChange }: MonthSelectorProps) {
    const [year, month] = yearMonth.split("-").map(Number);

    const go = (delta: number) => {
        const d = new Date(year, month - 1 + delta, 1);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        onChange(`${y}-${m}`);
    };

    const label = `${year}年${month}月`;

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
            }}
            id="month-selector"
        >
            <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => go(-1)}
                aria-label="前月"
            >
                ◀
            </button>
            <span style={{ fontSize: "1rem", fontWeight: 700, minWidth: "100px", textAlign: "center" }}>
                {label}
            </span>
            <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => go(1)}
                aria-label="翌月"
            >
                ▶
            </button>
        </div>
    );
}
