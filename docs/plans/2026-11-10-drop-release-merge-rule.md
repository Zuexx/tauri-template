# 拿掉發版、統一合併規則、補驗收紀錄

目標：範本與它產生的新專案都不再帶發版流程；範本自己的改動也開 PR、user 說合才合；驗收紀錄反映現況。規格 `docs/specs/2026-11-10-drop-release-merge-rule-design.md`（user 已確認）。分支 `feat/drop-release-merge-rule`。

## 資料形狀
一張「發版檔案清單」，是刪除、TEMPLATE.md 的「從 Kumiko 抄」、驗收 grep 三處的唯一來源：

| 項目 | 處理 |
| --- | --- |
| `.github/workflows/release.yml` | 刪 |
| `scripts/release.ts` | 刪 |
| `scripts/version.ts` | 刪 |
| `scripts/version.test.ts` | 刪 |
| `docs/release-notes-header.md` | 刪 |
| `package.json` 的 `"release"` 指令 | 刪 |

保留不動：`pnpm tauri build`、`tauri.conf.json` 的 bundle、`Cargo.toml` 的 `[profile.release]`、`src-tauri/src/main.rs` 的註解、版號 `0.1.0-beta.0`、`docs/specs/2026-11-06-template-design.md`、`docs/plans/2026-11-06-skills-review-fixes.md`、`.claude/skills/`、`scripts/newProject.ts`。

## 設計（候選見 `2026-11-10-drop-release-merge-rule-sketch/`）

| 候選 | README 的 CI 說明 | TEMPLATE.md 的發版說明 |
| --- | --- | --- |
| A 就地改 | 常用指令表下方一句 | 「怎麼維護」一條 |
| B 獨立段落 | 新增「## CI」段 | 新增「## 發版（範本不帶）」段 |

採用：README 用 B，TEMPLATE.md 用 A。
- README 會複製到新專案，讀者是新專案的開發者。「## CI」和「## e2e」同層，看標題就找得到，也順便講清楚 e2e 不在 CI 跑。
- TEMPLATE.md 只給範本維護者，本來就短，「從 Kumiko 抄」屬於維護動作，放在「怎麼維護」最順。
- 不採用：保留檔案只在 `SKIP_FILES` 排除（範本自己仍帶沒驗過的流程，違反目標 1）；README 留「發版見 Kumiko」（新專案讀者用不到本機路徑，也會讓驗收 grep `kumiko` 失敗）。

## 吞吐檢查點
- **先擋的步驟。** 單位 1 先做，`pnpm test` 必須在刪檔後仍全過，其他單位才往下。
- **獨立工作線。** n/a：全部約 6 個檔案、幾十行，一個 session 做完。
- **共用可變狀態。** n/a：只有一個 session 寫這個分支。
- **最小安全拆法。** 一個 Sonnet session、4 個單位、每個單位一個提交。拆更多 session 的交接成本比改動本身大。

## 單位（一個單位一個提交）

### 1. 刪發版檔案
- `scripts/new-project.test.ts:29`：「一般檔案都複製」清單裡的 `"scripts/release.ts"` 換成 `"e2e/run.ts"`。先改這個，跑 `pnpm test` 確認仍過（這一行換掉後仍是通過的測試，沒有便宜的失敗測試可先寫，因為改動是刪除）。
- `git rm` 清單裡的 5 個檔案；`package.json` 刪 `"release": "node scripts/release.ts",` 那行。
- 成功條件：`pnpm build`、`pnpm test`（version.test.ts 不見，其餘全過）、`pnpm test:rust` 全過。
- 提交：`chore: 範本拿掉發版流程`

### 2. README.md
- 第 3 行「CI 與發版流程都接好了」改成「CI 都接好了」。
- 常用指令表刪 `pnpm release` 那行，`pnpm tauri build` 保留。
- 刪「## 發布」整段（標題、程式碼區塊、說明段落）。
- 在「## e2e（只有 Windows）」前面加：
  ```
  ## CI

  推到 main 或開 PR 時，`.github/workflows/test.yml` 會在 Windows 與 Mac 跑 `pnpm build`、`pnpm test`、`pnpm test:rust`。e2e 不在 CI 跑。
  ```
- 資料夾結構刪 `scripts/             release.ts 發版腳本` 那行。
- 成功條件：`grep -n "release\|發布\|發版" README.md` 沒有結果（`pnpm tauri build` 的說明是「在本機打包安裝檔」，不含 release 字樣）。
- 提交：`docs(readme): 拿掉發版說明，CI 獨立一段`

### 3. TEMPLATE.md 規則
- 第 4 行「e2e、CI 與發版、grill-me……不含自動更新。」改成「e2e、CI、grill-me……不含發版與自動更新。」
- 「怎麼維護」第一條的 `（i18n、release、e2e、CI、技能）` 改成 `（i18n、e2e、CI、技能）`。
- 「怎麼維護」最後一條（`--no-ff`、不開 PR）整條換成：
  `- 範本自己的改動也照 PLAN.md 的流程：從 main 切 `feat/<名稱>`，開 PR（`gh pr create`），user 說合才合（`gh pr merge --merge`）。`
- 「怎麼維護」再加一條：
  `- 範本不帶發版。新專案要發版時，從 Kumiko 抄 `.github/workflows/release.yml`、`scripts/release.ts`、`scripts/version.ts`、`scripts/version.test.ts`、`docs/release-notes-header.md`，並在 `package.json` 加 `"release": "node scripts/release.ts"`。`
- 成功條件：`grep -n "no-ff\|不開 PR" TEMPLATE.md` 沒有結果。
- 提交：`docs(template): 範本改動也開 PR，發版改成從 Kumiko 抄`

### 4. 驗收與紀錄
照規格「怎麼驗」1–4 跑，結果寫進 TEMPLATE.md「驗收紀錄」，新增「2026-11-10（Sonnet 實作）：」一筆，格式比照 2026-11-06 那筆：
1. 範本 `pnpm install`、`pnpm build`、`pnpm test`（記檔案數與測試數）、`pnpm test:rust` 結果。
2. `pnpm tauri dev`：開起來後用 `screencapture` 截中文、英文各一張（切語言用 app 內的切換），放 scratchpad，交給審查 session 與 user 看。只記「有沒有壞」，看到觀感問題記下來不修。截不到（例如沒有螢幕錄製權限）就照實寫。
3. new-project 試跑：`node scripts/new-project.mjs <scratchpad>/demo-app --name "Demo App"`，在新專案 grep `tauri-template|tauri_template|Tauri Template|kumiko`（排除 node_modules、pnpm-lock.yaml）找不到；確認新專案沒有 `scripts/`、沒有 `release.yml`；新專案 `pnpm build && pnpm test && pnpm test:rust` 全過；驗完刪掉。
4. 範本 grep：
   ```bash
   grep -rnI "release" --exclude-dir={node_modules,target,dist,.git,specs,plans,skills} --exclude=pnpm-lock.yaml .
   # 只能剩 src-tauri/Cargo.toml 的 [profile.release]、src-tauri/src/main.rs 的註解、TEMPLATE.md 新加的「從 Kumiko 抄」那條與驗收紀錄
   grep -rnI "version\.ts\|release-notes" --exclude-dir={node_modules,target,dist,.git,specs,plans,skills} --exclude=pnpm-lock.yaml .
   # 只能剩 TEMPLATE.md「從 Kumiko 抄」那條
   grep -rnI "kumiko" -i --exclude-dir={node_modules,target,dist,.git} --exclude=pnpm-lock.yaml .
   # 只能出現在 TEMPLATE.md 與 docs/specs/、docs/plans/
   ```
   規格第 4 點沒算到 TEMPLATE.md 自己會列檔名，這裡照實際補上。HANDOFF.md 的交接段落提到這些名稱，不算（開 PR 前會還原）。
- 紀錄也寫：test.yml 已在 GitHub 跑過，run 42741423962（main，PR #1 合併後）macos-latest、windows-latest 都通過；本次 PR 的 run 編號留「（開 PR 後補）」，開 PR 的 session 補上；沒驗到的：e2e（這台 Mac 跑不了）。
- 2026-11-06 那筆不改，舊紀錄照舊，新紀錄寫現況。
- 提交：`docs(template): 補 2026-11-10 驗收紀錄`

## 不碰
- 介面觀感（候選 C 另議）。
- 沒有 e2e 流程要加（不碰 app 行為）。
- HANDOFF.md 的交接段落不提交；開 PR 前 `git checkout main -- HANDOFF.md` 還原成範本起始內容。
