# Agent Instructions (Project Rules)

## Goal
- 交通費精算の「入力」を最短化するPWA
- 起動直後に入力画面（フォーム）へ。最小ステップで記録できること。

## MVP Scope (Must)
- Quick Add: entry追加（必須項目中心）
- History apply: 最近/頻度からワンタップ適用
- Templates: 保存/適用/編集/削除（ピン留め可）
- Monthly list: 検索/編集/削除
- Export: CSV出力（＋コピー用テキスト出力）

## Out of Scope (MVP)
- Money Forward API連携（認可/規約/契約が不確実）
- 乗換検索APIの本格導入（規約/キー管理/費用が重い）
- OCR（領収書自動読み取り）

## Tech Decisions
- Next.js App Router + TypeScript + Tailwind
- Local storage: IndexedDB via Dexie
- Forms: React Hook Form + Zod
- Search: Fuse.js (optional)
- Export: CSV (PapaParse or custom)

## Conventions
- package manager: pnpm only
- source layout:
  - `src/app/*` routes
  - `src/components/*` UI components
  - `src/lib/*` domain/db/export utilities
  - `src/types/*` shared types
- Keep UI minimal:
  - Main: Quick Add
  - Secondary: Monthly List + Export
- No new dependency without:
  1) describing why in `docs/adr/*`
  2) updating relevant spec in `docs/*`

## Definition of Done
- `pnpm lint` passes
- `pnpm typecheck` (or `pnpm tsc -p .`) passes
- Manual verification:
  - Add entry
  - Apply history/template
  - Edit/Delete entry
  - Export CSV
