"use client";

import { useEffect, useSyncExternalStore, useCallback } from "react";

type Theme = "light" | "dark";

// Simple external store for theme to avoid setState-in-effect
let currentTheme: Theme = "light";
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
}

function getSnapshot(): Theme {
    return currentTheme;
}

function getServerSnapshot(): Theme {
    return "light";
}

function applyTheme(t: Theme) {
    currentTheme = t;
    if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", t === "dark");
    }
    listeners.forEach((l) => l());
}

export default function ThemeToggle() {
    const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    // Initialize theme from localStorage / system on mount
    useEffect(() => {
        const stored = typeof window !== "undefined"
            ? localStorage.getItem("theme") as Theme | null
            : null;
        const system: Theme =
            typeof window !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light";
        applyTheme(stored ?? system);
    }, []);

    const toggle = useCallback(() => {
        const next: Theme = currentTheme === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem("theme", next);
    }, []);

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={theme === "dark" ? "ライトモードに切替" : "ダークモードに切替"}
            title={theme === "dark" ? "ライトモード" : "ダークモード"}
            suppressHydrationWarning
        >
            {theme === "dark" ? "☀️" : "🌙"}
        </button>
    );
}
