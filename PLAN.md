# Tauri Template

用 Tauri 2 快速開新原型專案的範本。

## 開發規則
共用的流程與規則（最高原則、grill-me → pstack、TDD、worktree、PR、實測、不寫註解）見 Home（`../`）的 `docs/workflow.md` 和 `docs/coding-standards.md`。skills 在 Home 的 `.claude/skills/`，session 從 Home 開。這裡只寫本專案專屬的：
- 測試：後端 `pnpm test:rust`（src-tauri/src/commands_tests.rs、bridge 測試 src-tauri/tests/bridge.rs）；前端純邏輯 `pnpm test`（vitest，`*.test.ts`）
- 實測：Mac、Windows 都能跑 `pnpm e2e:browser`（瀏覽器＋真的 Rust 後端）；`pnpm e2e`（真的 app）只能在 Windows 跑。說明見 README「e2e」
- 範本自己的維護方式見 `TEMPLATE.md`

## 技術路線
- Tauri 2（Rust 後端）＋ React + TypeScript ＋ Vite ＋ pnpm
- 介面文字一律 `tr("中文")`，英文放 `src/locales/en.ts`；後端訊息用 `tr!`／`trf!`

## 目前進度
- 2026-12-07 Phase 4 PR ③：接上 Home 的共用 e2e harness，Mac 能跑 `pnpm e2e:browser`，CI 加瀏覽器 e2e 和 Windows 真 app e2e
- 2026-12-07 範本強化 ①：cargo-deny（`deny` 必要檢查、`pnpm deny`）和依賴漏洞排程（`audit.yml`，失敗開或更新 issue）
- 2026-12-08 範本強化 ②：CSP 只放行自己的來源和 IPC（`tauri.conf.json`、`assetsInlineLimit: 0`），瀏覽器 e2e 的 bridge 帶同一份 CSP、遇到違規判失敗；不設 `devCsp`（桌面版 dev 不經過 Tauri 協定）
- 2026-12-08 範本強化 ③：tauri-plugin-log（開發 debug 到終端機、正式版 info 到系統 log 資料夾，5 MB、留 2 個舊檔），panic 先寫 log 再結束，前端沒接住的錯誤經 `report_frontend_error` 寫進同一個 log
- 2026-12-08 範本強化 ④：tauri-specta 從 Rust 產生 `src/ipc/bindings.ts`（指令和事件），`bindings_are_fresh` 擋過期、`pnpm bindings` 重新產生；有 `bindings.ts` 後 lint 擋其他地方的 `invoke`（Home `niwa/invoke-only-in-generated`）

## 下一階段
- 範本強化（user 2026-12-07 確認規格 `docs/specs/2026-12-07-template-hardening-design.md`）：套件檢查 → CSP → log／panic → tauri-specta，一項一個 PR，每項合完接著做 kumiko 對應的 PR
