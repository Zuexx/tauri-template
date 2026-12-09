# TEMPLATE（只給範本自己，不會複製到新專案）

## 用途
所有 Tauri 專案的基底，用來快速開新專案。Kumiko（`~/Documents/labs/ai-projects/kumiko`）比範本早開發，範本是從它抽出來的；從 2026-12-07 起改成以範本為準，Kumiko 和其他已開的專案跟著範本走。技術棧與開發流程：Tauri 2 ＋ React ＋ TypeScript ＋ Vite ＋ pnpm，中英介面、前後端測試、e2e、CI。skills 不在範本裡，由 Home（`~/Documents/labs/ai-projects`）提供。不含發版與自動更新。

## 開新專案
```bash
node ~/Documents/labs/ai-projects/tauri-template/scripts/new-project.mjs <目標資料夾> --name "<顯示名稱>" [--id <identifier>] [--no-install]
```
- 目標資料夾的名字就是專案代號（小寫英數與 `-`）；identifier 預設 `dev.zuexx.<代號去掉 ->`。
- 目標資料夾已存在且不是空的就停止，不覆寫。
- 只複製範本 `HEAD` 已提交的內容（`git archive`）：範本本機沒追蹤的檔案（`.claude/settings.local.json`、`.decisions/`）和沒提交的改動（例如 HANDOFF.md）不會帶過去。
- 會換掉 `tauri_template_lib`、`dev.zuexx.tauritemplate`、`Tauri Template`、`tauri-template`，版號歸 `0.1.0-beta.0`，然後 `git init -b main`、`pnpm install`、提交。
- 換名與複製規則在 `scripts/newProject.ts`，測試在 `scripts/new-project.test.ts`。
- 開好之後，在 Home 的 AGENTS.md「Other Repos」加一行這個專案的 pointer。
- 新專案帶著 Home 的 lint（`lint/niwa/`、`eslint.config.ts`、`.githooks/pre-commit`），沒有凍結檔，從 0 個違規開始。要讓 Home 的 `node lint/sync.ts --check` 也檢查它，在 Home 的 `lint/sync.ts` 的 `SYNCED_REPOS` 加上這個專案；也要同步 e2e harness 的話，再加進 `HARNESS_REPOS`。

## 怎麼維護
- 通用的改進（i18n、CI、安全設定、前後端型別）先在範本做、驗收、合併，再讓 Kumiko 和其他已開的專案各自開 PR 跟進；Kumiko 已經做好、範本還沒有的通用做法，先抽回範本做成通用版，之後以範本為準。lint（`lint/niwa/`）和 e2e harness（`e2e/` 的 `@generated` 檔、`src-tauri/src/bin/bridge/server.rs`）改在 Home，用 Home 的 `node lint/sync.ts <範本>` 同步；技能改在 Home 的 `.claude/skills/`；專案專屬的東西不放範本。
- 範本裡一律用 `tauri-template` 系列的真實名稱，不用 `{{佔位}}`。
- 改完跑一次驗收（下面五項）。
- 範本自己的改動也照 PLAN.md 的流程：從 main 切 `feat/<名稱>`，開 PR（`gh pr create`），照 Home `docs/workflow.md` 的「自驗自合」：CI 過就自己合（`gh pr merge --merge`）。
- 範本不帶發版。新專案要發版時，從 Kumiko 抄 `.github/workflows/release.yml`、`scripts/release.ts`、`scripts/version.ts`、`scripts/version.test.ts`、`docs/release-notes-header.md`，並在 `package.json` 加 `"release": "node scripts/release.ts"`。

## 驗收
1. 範本資料夾：`pnpm install`、`pnpm build`、`pnpm test`、`pnpm test:rust`、`pnpm deny` 全過。
2. `pnpm tauri dev` 開得起來。
3. 用 new-project 產生測試專案：grep `tauri-template|tauri_template|Tauri Template|kumiko`（排除 node_modules、pnpm-lock.yaml）找不到；新專案 `pnpm build && pnpm test && pnpm test:rust && pnpm deny` 全過；驗完刪掉。
4. 範本 grep `kumiko`，只能出現在 TEMPLATE.md 與 `docs/specs/`。
5. 提交。

## 驗收紀錄
2026-11-06（Sonnet 實作）：
1. 範本：`pnpm install`、`pnpm build` 過；`pnpm test` 6 個檔案 43 個測試全過（含 `scripts/` 的 version 與 new-project 測試）；`pnpm test:rust` 5 個測試全過。
2. `pnpm tauri dev`：Rust 編譯完成、`target/debug/tauri-template` 視窗程序啟動（沒親眼看畫面），然後關掉。
3. new-project 試跑（`demo-app --name "Demo App"`）：grep 四個舊名稱＋kumiko 在新專案（排除 node_modules、pnpm-lock.yaml）找不到；新專案 `pnpm build` 過、`pnpm test` 36 個測試全過、`pnpm test:rust` 5 個測試全過；已刪掉測試專案。
4. 範本 grep `kumiko`：只出現在 TEMPLATE.md 與 `docs/specs/`。
5. 已 `git init -b main` 並提交，沒有遠端。
- 沒驗到的：e2e（這台 Mac 跑不了，只做了 `tsc` 型別檢查）、CI 工作流程（沒推到 GitHub 跑過）、App 畫面（沒親眼看過）。

2026-11-10（Sonnet 實作）：
1. 範本：`pnpm install`、`pnpm build` 過；`pnpm test` 5 個檔案 31 個測試全過；`pnpm test:rust` 5 個測試全過。
2. `pnpm tauri dev`：預設的 1420 埠被別的專案的 vite 佔住，改用 `--config` 把 devUrl 與 vite 換到 1430 埠。視窗開起來，英文畫面正常（Tauri Template 標題、名字輸入框、Say hello 按鈕、右上角 EN 切換）。中文畫面用啟動參數 `-AppleLanguages "(zh-TW)"` 讓 app 以繁中開起來（點切換鈕需要輔助使用權限，沒有授權），標題、輸入框、「打招呼」按鈕、右上角「中文」都正常。沒有看到觀感問題。
3. new-project 試跑（`demo-app --name "Demo App"`）：grep 四個舊名稱＋kumiko 在新專案（排除 node_modules、pnpm-lock.yaml）找不到；新專案沒有 `release.yml`（`.github/workflows/` 只有 `test.yml`）；新專案 `pnpm build` 過、`pnpm test` 24 個測試全過、`pnpm test:rust` 5 個測試全過；已刪掉測試專案。發現新專案會多一個空的 `scripts/` 資料夾（沒有被 git 追蹤，沒修）。
4. 範本 grep：`release` 只剩 `src-tauri/Cargo.toml` 的 `[profile.release]`、`src-tauri/src/main.rs` 的註解、TEMPLATE.md 的「從 Kumiko 抄」那條；`version.ts|release-notes` 只剩 TEMPLATE.md 那條；`kumiko` 只出現在 TEMPLATE.md、`docs/specs/`、`docs/plans/`（計畫與設計草稿提到它）。
- CI：test.yml 已在 GitHub 跑過，run 42741423962（main，PR #1 合併後）macos-latest、windows-latest 都通過；本次 PR（#2）的 run 42762009886 macos-latest、windows-latest 都通過。
- 沒驗到的：e2e（這台 Mac 跑不了）、點語言切換鈕（只驗了英、中兩種啟動語言）、安裝檔打包（本次刻意不驗）。

2026-12-07（Opus 實作，範本強化 ① 套件檢查，PR #14）：
1. 範本：`pnpm build` 過；`pnpm test` 13 個檔案 70 個測試全過；`pnpm test:rust` 16 個測試全過；`pnpm e2e:browser` events、fake、smoke 三個流程過；`pnpm deny` 過；`cargo deny check advisories`、`pnpm audit` 過（先把 url、cookie、serde_json、minimatch 升到修好的小版本）。
2. new-project 試跑（`hardening-demo --name "Hardening Demo"`）：`pnpm build` 過、`pnpm test` 61 個測試、`pnpm test:rust` 16 個測試、`pnpm deny` 全過；已刪掉。舊名稱 grep 命中 3 處都是本來就有的：Home lint 規則引用 kumiko issue 編號（2 處）、PLAN.md「下一階段」提到 kumiko。
3. 植入錯誤：GPL 的 gtp → `deny` 紅（run 47819521060），revert 綠（run 47819708807）；git 來源的 semver → `deny` 紅（run 47819964758），revert 綠（run 47820137620）；rustc-serialize 0.3.25＋lodash 4.17.20 → 手動觸發 audit，`advisories`、`pnpm-audit` 紅並開 issue #15、#16（run 47820467226），再觸發一次只在同一個 issue 留言（run 47820615614），revert 後綠（run 47820840735）；PR 上同一個植入只紅、不開 issue（run 47820462487）。
- 沒驗到的：`pnpm tauri dev`（這次沒改到 app）、每週排程真的觸發（要等合進 main 後的週一）。

2026-12-08（Opus 實作，範本強化 ② CSP，PR #17）：
1. 範本：`pnpm build` 過；`pnpm test` 13 個檔案 74 個測試全過；`pnpm test:rust` 24 個測試全過（含 bridge 的 CSP 單元測試 7 個、header 整合測試 1 個）；`pnpm e2e:browser` 三個流程過，沒有 CSP 違規。
2. `pnpm tauri dev`：原本跑不起來（有兩個 bin，cargo 不知道要跑哪個），加了 `default-run` 後就能跑。在頁面暫時掛違規監聽，故意載入外部圖片，沒有任何違規，確認桌面版開發模式沒有 CSP，所以不設 `devCsp`。
3. new-project 試跑（`hardening-demo --name "Hardening Demo"`）：`default-run` 跟著改名；`pnpm build` 過、`pnpm test` 65 個測試、`pnpm test:rust` 24 個測試、`pnpm e2e:browser` 三個流程、`pnpm deny` 全過；已刪掉。
4. 植入錯誤：`index.html` 的 inline script → 兩個 `test` job 紅，`script-src-elem 擋下 inline`（run 47962946913），revert 後綠（run 47963464128）；`App.tsx` 的外部圖片 → 兩個 `test` job 紅，`img-src 擋下 https://example.com/x.png`（run 47963902756），revert 後綠（run 47964305755）。兩次 `e2e-app` 都是綠的：真 app 的 e2e 不偵測 CSP 違規，而且 Tauri 打包時會替 index.html 的 inline script 算雜湊放行。嚴格 CSP 下 WebView2 沒壞（`e2e-app` 綠）。
- 沒驗到的：真 app 有沒有真的擋下外部圖片（沒有偵測，只知道流程沒壞）。

2026-12-08（Opus 實作，範本強化 ③ log／panic）：
1. 範本：`pnpm build` 過；`pnpm test` 14 個檔案 81 個測試全過；`pnpm test:rust` 29 個測試全過（含 `log_policy` 4 個、`panic_log` 整合測試 1 個）；`pnpm e2e:browser` events、fake、smoke、uncaught 四個流程過；`pnpm deny`、`pnpm check` 過。
2. `pnpm tauri dev`：app 開起來，掛 log plugin 和 panic hook 的 `setup` 沒出錯；啟動時沒有東西寫 log，所以終端機上沒看到 log 行。
3. new-project 試跑（`hardening-demo --name "Hardening Demo"`）：`pnpm build` 過、`pnpm test` 72 個測試、`pnpm test:rust` 29 個測試、`pnpm e2e:browser` 四個流程、`pnpm deny` 全過；舊名稱 grep 命中 3 處都是本來就有的（同 ①）；已刪掉。
4. 植入錯誤（本機跑，不推 CI）：
   - 拿掉 `install_panic_hook()` → `panic_log` 紅：`the log should have the panic and panic-marker-…, got:`（log 是空的）。
   - `KEEP_OLD_FILES` 改 5 → `log_files_stop_at_5_mb_and_keep_2_old_files` 紅：`left: (5000000, 5) right: (5000000, 2)`。
   - `main.tsx` 不註冊 `unhandledrejection` → `e2e:browser` 的 uncaught 流程紅：`等不到 git：前端沒接住的錯誤和 Promise 拒絕都要寫進 bridge 的 log（原因：git 在 10000ms 內沒變）`。
- 沒驗到的：正式版真的寫進系統 log 資料夾、5 MB 輪替（只鎖了設定值，沒寫滿 5 MB 試）；真 app 的 e2e 不跑 uncaught 流程（`home` 是 `null`，跳過）。

2026-12-08（Opus 實作，範本強化 ④ tauri-specta）：
1. 範本：`pnpm build`、`pnpm lint`、`pnpm lint:rust` 過；`pnpm test` 14 個檔案 81 個測試全過；`pnpm test:rust` 30 個測試全過（含 `bindings_are_fresh`，`write_bindings` 是 `pnpm bindings` 專用、平常 ignored）；`pnpm e2e:browser` events、fake、smoke、uncaught 四個流程過（`events` 證明 `Greeted` 經 tauri-specta 送到畫面）。
2. new-project 試跑（`hardening-demo --name "Hardening Demo"`）：`pnpm build`、`pnpm lint` 過，`pnpm test` 72 個測試、`pnpm test:rust` 30 個測試（含 `bindings_are_fresh`）全過；產生的 `bindings.ts` 沒有舊名稱，其他舊名稱命中都是本來就有的（Home lint 訊息引用 kumiko issue、PLAN.md）；已刪掉。
3. 植入錯誤（本機）：`hello` 參數改 `u32` 不跑 `pnpm bindings` → `bindings_are_fresh` 紅；`src/` 手寫 `invoke` → `pnpm lint` 紅（`niwa/invoke-only-in-generated`，`src/ipc/` 裡手寫也紅）；`commands.hello(123)` → `tsc` 紅（TS2345）。
- 沒驗到的：`pnpm tauri dev`（真 app 的指令和事件由 CI 的 `e2e-app` 驗）。
