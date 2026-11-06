# Tauri Template

用 Tauri 2 快速開新原型專案的範本。

## 最高原則
UI 效果優先於功能數量。每個畫面先出小樣讓 user 選，user 之後自己改。

## 開發規則
- TDD：先寫會失敗的測試，再實作到通過。後端指令用 `pnpm test:rust`（src-tauri/src/commands_tests.rs）；前端純邏輯用 `pnpm test`（vitest，`*.test.ts`）
- 每個功能從 main 切 `feat/<名稱>`，完成後 `--no-ff` 合回 main
- 觀感相關的改動仍要截圖給 user 確認
- 工作流程（每一步一個 session，用 `/next-session` 交接）：
  1. `/grill-me`（Opus）：問清楚「做什麼」，寫規格 `docs/specs/`，user 確認
  2. `/pstack 設計 <規格檔>`（Opus）：摸清現況、畫骨架、比兩種設計，寫計畫 `docs/plans/`。小改動可跳過
  3. `/pstack 實作 <計畫檔>`（Sonnet）：TDD 一個單位一個提交，不合回
  4. `/pstack 審查 <分支>`（Opus，一律新 session）：找碴，只報跑出來的發現；沒發現就合回 main，有發現交回 Sonnet 修
  - 修錯、重構、效能、調查、試做、大型工作各有劇本，見 `.claude/skills/pstack/SKILL.md`。grill-me 管「做什麼」，pstack 管「怎麼做」。不派子代理
- 實測自動化：每個功能在 `e2e/flows/` 加流程，`pnpm e2e` 在真的 app 裡跑過、看過截圖才合回 main；user 不再逐個功能實測，累積幾個功能後照驗收清單一次驗完（要真帳號的流程除外）。e2e 只能在 Windows 跑，Mac 跑不了就明講「沒在真 app 驗過」

## 技術路線
- Tauri 2（Rust 後端）＋ React + TypeScript ＋ Vite ＋ pnpm
- 介面文字一律 `tr("中文")`，英文放 `src/locales/en.ts`；後端訊息用 `tr!`／`trf!`

## 目前進度
（空）

## 下一階段
（空）
