# 拿掉發版、統一合併規則、補驗收紀錄（2026-11-10）

## 為什麼做
- 範本是 clone／new-project 來用的，新專案是原型，預設不需要打包安裝檔。發版流程（release.yml、`pnpm release`）從來沒跑過，留著只是沒驗過的負擔。
- TEMPLATE.md 寫「範本自己的改動不開 PR、`--no-ff` 合回 main」，但 PR #1 實際開了 PR。文件和做法不一致。
- 範本推上 GitHub 後，test.yml 已經在 Mac 與 Windows 跑過，但驗收紀錄還寫著「CI 沒推到 GitHub 跑過」「App 畫面沒親眼看過」。

## 目標
1. 範本與它產生的新專案都不再帶發版流程。
2. 範本自己的改動和新專案走同一套：開 PR，user 說合才合。
3. 驗收紀錄反映現況。

## 不做
- 不改介面觀感（另議）。
- 不改版號格式：`0.1.0-beta.0` 與 new-project「版號歸 0.1.0-beta.0」照舊。
- 不改舊規格 `docs/specs/2026-11-06-template-design.md`、舊計畫 `docs/plans/`。
- 不加 `workflow_dispatch`、不打測試標籤、不驗任何安裝檔。
- 不動 `pnpm tauri build`、`tauri.conf.json` 的 bundle 設定、`Cargo.toml` 的 `[profile.release]`。

## 反目標
- new-project 產生的新專案不能壞：`pnpm build && pnpm test && pnpm test:rust` 要全過。
- 不留指向已刪檔案的文字或指令（README、TEMPLATE.md、package.json）。

## 行為

### 刪除
- `.github/workflows/release.yml`
- `scripts/release.ts`、`scripts/version.ts`、`scripts/version.test.ts`
- `docs/release-notes-header.md`

### 修改
- `package.json`：拿掉 `"release"` 指令。
- `README.md`（會複製到新專案）：
  - 第 3 行「CI 與發版流程都接好了」→ 只說 CI。
  - 指令表拿掉 `pnpm release` 那行；`pnpm tauri build`（在本機打包安裝檔）保留。
  - 刪掉「## 發布」整段；原本段末「推到 main 或開 PR 時，`test.yml` 會在 Windows 與 Mac 跑測試」這句要保留到別處（例如常用指令表下方或獨立一小段 CI）。
  - 資料夾結構拿掉 `scripts/  release.ts 發版腳本` 那行（刪完後新專案沒有 `scripts/`，new-project 的三個檔案本來就不複製）。
- `TEMPLATE.md`（只給範本）：
  - 第 4 行「CI 與發版」→「CI」，並註明不含發版與自動更新。
  - 「怎麼維護」搬移清單拿掉 `release`；加一句：新專案要發版時，從 Kumiko 抄 `.github/workflows/release.yml`、`scripts/release.ts`、`scripts/version.ts`（＋`version.test.ts`、`docs/release-notes-header.md`）。
  - 「範本自己的改動：從 main 切分支，做完用 `--no-ff` 合回 main，不開 PR……」改成：範本自己的改動也照 PLAN.md 流程開 PR（`gh pr create`），user 說合才合（`gh pr merge --merge`）。
  - 「驗收紀錄」追加 2026-11-10 一筆（見「怎麼驗」）。
- `scripts/new-project.test.ts:29`：「一般檔案都複製」的例子 `scripts/release.ts` 換成仍存在的檔案，例如 `e2e/run.ts`。

## 怎麼驗
1. `pnpm test` 全過（version.test.ts 已刪，其餘含 new-project.test.ts 通過）；`pnpm build`、`pnpm test:rust` 全過。
2. 重跑 TEMPLATE.md 驗收五項：new-project 產生測試專案，grep 舊名稱與 kumiko 找不到，新專案 `pnpm build && pnpm test && pnpm test:rust` 全過，驗完刪掉。
3. `pnpm tauri dev` 截圖中文、英文各一張給 user 看；只確認沒壞，看到問題記下來不修。
4. grep `release`（排除 node_modules、pnpm-lock.yaml、target、dist、`docs/specs`、`docs/plans`、`.claude/skills`）只剩：README 的 `pnpm tauri build` 說明（如有）、`src-tauri/Cargo.toml` 的 `[profile.release]`、`src-tauri/src/main.rs` 的註解。grep `version.ts|release-notes` 同範圍找不到。
5. PR 上的 test.yml 在 macos-latest 與 windows-latest 都過。
6. 驗收紀錄寫入：
   - test.yml 已在 GitHub 跑過：run 42741423962（main，PR #1 合併後）Mac、Windows 都通過；本次 PR 的 run 編號也記上。
   - `pnpm tauri dev` 截圖已給 user 看（結果）。
   - 驗收五項結果。
   - 沒驗到的：e2e（這台 Mac 跑不了）。
- 沒有 e2e 流程要加（不碰 app 行為）。

## 流程
- 分支 `feat/drop-release-merge-rule`，規格與計畫提交到分支。
- 開 PR 前 `git checkout HANDOFF.md` 還原成範本起始內容。
