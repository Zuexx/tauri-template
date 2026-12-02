# Tauri Template

用 Tauri 2 快速開新原型專案的範本。

## 開發規則
共用的流程與規則（最高原則、grill-me → pstack、TDD、worktree、PR、實測、不寫註解）見 Home（`../`）的 `docs/workflow.md` 和 `docs/coding-standards.md`。skills 在 Home 的 `.claude/skills/`，session 從 Home 開。這裡只寫本專案專屬的：
- 測試：後端 `pnpm test:rust`（src-tauri/src/commands_tests.rs）；前端純邏輯 `pnpm test`（vitest，`*.test.ts`）
- 實測：`pnpm e2e` 只能在 Windows 跑
- 範本自己的維護方式見 `TEMPLATE.md`

## 技術路線
- Tauri 2（Rust 後端）＋ React + TypeScript ＋ Vite ＋ pnpm
- 介面文字一律 `tr("中文")`，英文放 `src/locales/en.ts`；後端訊息用 `tr!`／`trf!`

## 目前進度
（空）

## 下一階段
（空）
