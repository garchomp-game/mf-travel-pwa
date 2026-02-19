"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function BottomNav() {
    const pathname = usePathname();

    return (
        <nav className="bottom-nav" aria-label="メインナビゲーション">
            <Link
                href="/list"
                className={`nav-item ${pathname === "/list" ? "active" : ""}`}
            >
                <svg viewBox="0 0 16 16" fill="currentColor">
                    <path
                        fillRule="evenodd"
                        d="M5 11.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9a.5.5 0 0 1-.5-.5zm-3 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm0 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm0 4a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
                    />
                </svg>
                一覧
            </Link>

            {/* Center FAB — always links to input page */}
            <Link href="/" className="nav-fab" aria-label="新規入力">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
            </Link>

            <Link
                href="/list"
                className={`nav-item ${pathname === "/list" ? "active" : ""}`}
                style={{ visibility: "hidden" }}
                aria-hidden
                tabIndex={-1}
            >
                {/* Spacer for balanced layout */}
                <svg viewBox="0 0 16 16" fill="currentColor" style={{ opacity: 0 }}>
                    <path d="M0 0h16v16H0z" />
                </svg>
                &nbsp;
            </Link>
        </nav>
    );
}
