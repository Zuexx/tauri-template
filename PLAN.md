# Tauri Template

用 Tauri 2 快速開新原型專案的範本。

## 最高原則
UI 效果優先於功能數量。每個畫面先出小樣讓 user 選，user 之後自己改。

## 開發規則
- TDD：先寫會失敗的測試，再實作到通過。後端指令用 `pnpm test:rust`（src-tauri/src/commands_tests.rs）；前端純邏輯用 `pnpm test`（vitest，`*.test.ts`）
- 每個功能從 main 切 `feat/<名稱>`，審查沒發現後開 PR（`gh pr create`），user 說合才合（`gh pr merge --merge`）。沒有 GitHub 遠端時先問 user 要不要建
- 觀感相關的改動仍要截圖給 user 確認
- 工作流程：技能用上游原版（grill-me、grilling 來自 mattpocock/skills；poteto-mode 與它的劇本、原則來自 cursor/plugins 的 pstack），只改了「不派子代理」和這個專案的驗證方式。原本派子代理的地方，一律寫進 HANDOFF.md 再用 `/next-session` 換新 session
  1. `/grill-me`（Opus）：問清楚「做什麼」。問完寫規格 `docs/specs/YYYY-MM-DD-<名稱>-design.md`（為什麼做、目標、不做、反目標、行為、怎麼驗），user 確認後才往下
     - 問完前檢查這些分支都走過：為什麼做（user 現在卡在哪）、範圍與不做、反目標（資料遺失、狀態壞掉、介面卡死）、入口（工具列、右鍵、設定頁、快捷鍵）、失敗與邊界（沒網路、空資料、大量資料、Windows 與 Mac 差異）、能不能復原、預設值與設定選項、介面文字的英文、怎麼驗（vitest／Rust 測試／e2e 各測什麼，哪些要真帳號只能 user 驗）
     - 碰到畫面的決定做 `design/<名稱>.html` 小樣（A／B／C），不用文字描述版面
  2. `/poteto-mode` Feature 第 1–4 步（Opus）：how 摸清現況、architect 比兩種設計、寫計畫 `docs/plans/`、切分支
  3. Feature 第 5–6 步（Sonnet，新 session）：照計畫 TDD 一個單位一個提交，不開 PR
  4. Feature 第 7–8 步（Opus，一律新 session）：審查，只報重跑出來的發現；有發現交回新的 Sonnet session 修，沒發現就開 PR
  - 修錯、重構、效能、調查、試做各有劇本，見 `.claude/skills/poteto-mode/SKILL.md`。grill-me 管「做什麼」，poteto-mode 管「怎麼做」。不派子代理
- 實測自動化：每個功能在 `e2e/flows/` 加流程，`pnpm e2e` 在真的 app 裡跑過、看過截圖才開 PR；user 不再逐個功能實測，累積幾個功能後照驗收清單一次驗完（要真帳號的流程除外）。e2e 只能在 Windows 跑，Mac 跑不了就明講「沒在真 app 驗過」

## 技術路線
- Tauri 2（Rust 後端）＋ React + TypeScript ＋ Vite ＋ pnpm
- 介面文字一律 `tr("中文")`，英文放 `src/locales/en.ts`；後端訊息用 `tr!`／`trf!`

## 目前進度
（空）

## 下一階段
（空）
