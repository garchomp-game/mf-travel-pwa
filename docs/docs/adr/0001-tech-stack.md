# ADR 0001: Tech Stack

## Status
Accepted

## Decision
- Next.js (App Router) + TypeScript + Tailwind
- Local-first: IndexedDB (Dexie)
- Forms: React Hook Form + Zod
- Export: CSV

## Context
- 実装速度が最優先（AI支援も最大化したい）
- 起動=入力、オフラインでも記録できる必要
- MVPでは外部API連携を避けて規約/キー管理の不確実性を排除

## Consequences
- PWA/Service Worker は段階導入（後付け可）
- 乗換検索/外部連携は別ADRで検討
