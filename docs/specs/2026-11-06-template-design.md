# tauri-template 規格（2026-11-06）

## 目標
user 要快速開新的原型專案，技術棧和開發方式都跟 Kumiko（`~/Documents/labs/ai-projects/kumiko`）一樣。範本放在 `~/Documents/labs/ai-projects/tauri-template`，有自己的 git（只在本機 `git init`，不建遠端、不推送）。

用法：`node ~/Documents/labs/ai-projects/tauri-template/scripts/new-project.mjs <目標資料夾> --name "<顯示名稱>"`，產生一個能直接 `pnpm tauri dev` 的新專案。

## 原則
- 範本本身要能跑：在範本資料夾 `pnpm install && pnpm build && pnpm test && pnpm test:rust` 全部通過，`pnpm tauri dev` 開得出視窗。
- 名稱一律用 `tauri-template` 系列的真實值，不用 `{{佔位}}`。new-project 腳本負責換掉這些名稱（見下面的「換名表」）。
- 從 Kumiko **複製來改**，不要自己重寫：Kumiko 的檔案已經在 Windows＋Mac 上驗過。只留通用的部分，Git／GitHub／ADO／PR／自動更新等 Kumiko 專屬的東西全部拿掉。
- 介面文字和註解都用繁體中文，跟 Kumiko 一樣。

## 內容

### 前端（從 Kumiko 複製）
- `package.json`：版號 `0.1.0-beta.0`。scripts 跟 Kumiko 一樣（dev、build、preview、tauri、test、test:rust、release、e2e）。dependencies 只留 react、react-dom、@tauri-apps/api、@tauri-apps/plugin-opener、@tauri-apps/plugin-dialog、@fontsource/noto-sans-tc；devDependencies 跟 Kumiko 一樣。用 pnpm 裝，產生 `pnpm-lock.yaml`。
- `index.html`、`vite.config.ts`、`tsconfig.json`、`tsconfig.node.json`：直接複製（title 改成 Tauri Template）。
- `src/main.tsx`：第一個 import `./localeInit`，再載入字型和樣式、render `<App />`。拿掉 Kumiko 的 `migrateKeys`。
- `src/App.tsx`：一個簡單的示範頁，用來證明各部分接好了：
  - 標題（app 名稱）＋一行說明。
  - 輸入名字的欄位＋按鈕，呼叫後端指令 `hello`，顯示回傳的字串（後端用 `trf!` 組，所以會跟著介面語言換）。
  - 右上角 🌐 語言選單（跟系統／繁體中文／English），用 `lang.ts` 的 `LANG_ORDER`、`langLabel`、`switchLang`。
  - 所有介面文字都包 `tr()`，`src/locales/en.ts` 都有英文。
- `src/i18n.ts`、`src/localeInit.ts`、`src/lang.ts`、`src/locales/en.ts`：從 Kumiko 複製。localStorage 的鍵前綴從 `kumiko.` 改成一個常數 `src/storageKey.ts`：`export const PREFIX = "tauri-template.";`，i18n.ts 用 `${PREFIX}lang`。en.ts 只留範本用到的句子。
- 測試：`src/i18n.test.ts`、`src/lang.test.ts`、`src/i18n.coverage.test.ts` 從 Kumiko 複製，刪掉測 Kumiko 專屬內容的案例，確認全過。另寫一個 `src/hello.test.ts` 示範純邏輯測試（例如把 App 裡「名字去掉空白、空的時候不送出」抽成 `src/hello.ts` 的純函式來測）。
- 樣式：`src/styles/app.css`，用 CSS 變數定義淺色／深色（`prefers-color-scheme`），全介面字型 Noto Sans TC（內文 500、粗體 700，跟 Kumiko 一樣）。不搬 Kumiko 的六套主題。
- vitest 設定照 Kumiko（看 Kumiko 的 vite.config.ts／package.json 有沒有另外的 vitest 設定，jsdom 有用到就保留）。

### 後端（從 Kumiko 複製）
- `src-tauri/Cargo.toml`：package 名稱 `tauri-template`，lib 名稱 `tauri_template_lib`，版號 `0.1.0-beta.0`，edition 2024。dependencies 只留 tauri、tauri-plugin-opener、tauri-plugin-dialog、serde、serde_json。`[profile.release]` 照抄。不要 updater。
- `src-tauri/tauri.conf.json`：productName `Tauri Template`、identifier `dev.zuexx.tauritemplate`、視窗 1200×800（min 800×560）、`bundle.targets` `["app","dmg","nsis"]`、nsis 設定照抄（currentUser、English＋TradChinese）。拿掉 `createUpdaterArtifacts` 和 `plugins.updater`。
- `src-tauri/capabilities/default.json`：core、opener、dialog 的 default。
- `src-tauri/src/lib.rs`：最上面 `#[macro_use] mod i18n;`，`mod commands;`，`#[cfg(test)] mod commands_tests;`；註冊 opener、dialog 外掛與 `i18n::set_locale`、`commands::hello`。不要 Kumiko 的 mac 自訂選單。
- `src-tauri/src/i18n.rs`：照抄。
- `src-tauri/src/commands.rs`：`hello(name: String) -> Result<String, String>`，名字空的回 `Err(tr!("請輸入名字", "Please enter a name").into())`，否則 `Ok(trf!("你好，{name}！", "Hello, {name}!"))`。
- `src-tauri/src/commands_tests.rs`：測上面兩種情況（測試不切全域語言，一律中文）。
- `src-tauri/src/main.rs`、`build.rs`：照抄，改 lib 名稱。
- 圖示：用 create-tauri-app 的預設圖示（在 scratchpad 跑 `pnpm create tauri-app` 產生一個專案，複製它的 `src-tauri/icons/`）。不要用 Kumiko 的圖示。README 寫怎麼用 `pnpm tauri icon <1024px.png>` 換。

### 發版與 CI（從 Kumiko 複製）
- `scripts/release.ts`、`scripts/version.ts`、`scripts/version.test.ts`：照抄，但
  - `cargo update -p kumiko` 改成從 Cargo.toml 讀 `[package] name`，不要寫死。
  - 最後印的 Actions 網址從 `git remote get-url origin` 算；沒有 origin 就不印網址。
  - vitest 要跑得到 `scripts/version.test.ts`（照 Kumiko 的設定）。
- `.github/workflows/test.yml`：照抄。
- `.github/workflows/release.yml`：照抄，拿掉 `TAURI_SIGNING_PRIVATE_KEY*` 兩行環境變數；releaseName 用 `Tauri Template ${{ github.ref_name }}`；heredoc 分隔字 `KUMIKO_NOTES_EOF` 改成 `NOTES_EOF`。
- `docs/release-notes-header.md`：通用的「第一次安裝」說明（Mac 用 .dmg、Windows 用 -setup.exe、Mac 第一次開要右鍵→打開、Windows SmartScreen 按「仍要執行」）。拿掉 Kumiko 的 Git 需求。

### e2e（從 Kumiko 複製）
- `e2e/run.ts`、`e2e/wd.ts`、`e2e/expect.ts`、`e2e/tauri.e2e.conf.json`（identifier `dev.zuexx.tauritemplate.e2e`、productName `Tauri Template E2E`）。
- 拿掉 `e2e/repo.ts`（Git 專用）。run.ts 裡 `ROOT` 改成自己定義的暫存目錄 `join(tmpdir(), "tauri-template-e2e")`；App 執行檔名稱從 Cargo.toml 的 package name 算；`open()` 改成只清設定、設語言為 zh、重新載入（沒有儲存庫分頁）；`prefs()` 等 `#root > *`；localStorage 鍵用 `tauri-template.` 前綴。
- `e2e/flows/smoke.ts`：開 app → 截圖 → 輸入名字按按鈕 → 檢查回傳的中文 → 用 🌐 切英文 → 檢查介面變英文、再按一次按鈕回英文 → 截圖。
- e2e 只能在 Windows 跑（要 msedgedriver；Mac 的 WKWebView 沒有 WebDriver）。README 寫清楚怎麼裝 tauri-driver 和 msedgedriver（照 Kumiko README 或 HANDOFF 裡的說明）。在這台 Mac 上不用跑 e2e，但 `tsc` 要能通過（看 Kumiko 的 tsconfig 有沒有包含 e2e；沒有就不管）。

### 開發流程文件
- `PLAN.md`：Kumiko PLAN.md 的「開發規則」整段照搬（TDD、feat 分支 `--no-ff`、觀感改動要截圖、工作流程 grill-me → next-session → pstack、e2e 實測），加上「最高原則」（先放一句 UI 效果優先、先出小樣讓 user 選，user 之後自己改）、「技術路線」（Tauri 2＋React＋TypeScript＋Vite＋pnpm）、空的「目前進度」「下一階段」。開頭 `# Tauri Template`。
- `HANDOFF.md`：`# Tauri Template 交接`，下面一段空的 `## 下一個 session` 格式範例（照 next-session SKILL.md 的格式，內容寫「新專案，還沒開始。先用 /grill-me 問 user 要做什麼。」）。
- `README.md`：怎麼裝（Node 24、pnpm 11、Rust stable）、`pnpm tauri dev`、測試指令、發版（`pnpm release`，推 tag 觸發 GitHub Actions 打包）、e2e（只有 Windows）、換圖示、資料夾結構。
- `design/`：放一個 `README.md` 說明這裡放 HTML 小樣（一個檔案多個方案，讓 user 選）。
- `docs/specs/`、`docs/plans/`：各放 `.gitkeep`。
- `.claude/skills/grill-me`、`pstack`（含 playbooks）、`next-session`（含 scripts）：從 Kumiko 複製，把「Kumiko」改成通用的說法（「這個專案」，或讀 PLAN.md 的標題）。next-session SKILL.md 的「`# Kumiko 交接` 標題下」改成「最上面的 `# … 交接` 標題下」。檢查 grill-me、pstack 裡有沒有寫死 Kumiko 專屬的東西（例如 git 儲存庫、某個檔名），改成通用的。
- `.gitignore`、`.vscode/extensions.json`：照抄 Kumiko。

### new-project 腳本：`scripts/new-project.mjs`
- 用法：`node scripts/new-project.mjs <目標資料夾> --name "<顯示名稱>" [--id <identifier>] [--no-install]`
  - slug＝目標資料夾的名字（小寫、只能 a-z0-9-，不合格就停下來說明）。
  - identifier 預設 `dev.zuexx.<slug 去掉 ->`。
- 目標資料夾已存在且不是空的 → 停止，不覆寫任何東西。
- 複製範本，但跳過：`.git`、`node_modules`、`dist`、`src-tauri/target`、`src-tauri/gen`、`e2e/.bin`、`e2e/out`、`docs/specs/*`、`docs/plans/*`（保留空資料夾＋.gitkeep）、`TEMPLATE.md`、`scripts/new-project.mjs` 本身、`scripts/new-project.test.ts`。
- 換名表（所有文字檔都換，二進位檔不動；長的先換）：
  - `tauri_template_lib` → `<slug 的 - 換成 _>_lib`
  - `dev.zuexx.tauritemplate` → identifier
  - `Tauri Template` → 顯示名稱
  - `tauri-template` → slug
- `package.json`、`Cargo.toml` 的版號設回 `0.1.0-beta.0`。
- 然後在目標資料夾 `git init -b main`、`pnpm install`（除非 `--no-install`）、`git add -A`、`git commit -m "從 tauri-template 建立"`。
- 最後印出下一步：`cd <資料夾> && pnpm tauri dev`，以及「開 claude 後用 /grill-me 開始」。
- 換名邏輯寫成純函式（`renameText(text, names)`、`shouldCopy(relPath)`），`scripts/new-project.test.ts` 用 vitest 測（vitest 要能跑到 `scripts/*.test.ts`，`.mjs` 匯出給 `.test.ts` 用沒問題的話就這樣，不行就把純函式放 `scripts/newProject.ts`，用 `node` 直接跑 .ts，跟 release.ts 一樣）。

### `TEMPLATE.md`（只給範本自己，不會複製到新專案）
- 範本的用途、new-project 用法、怎麼維護（Kumiko 有通用的改進時，手動搬過來；搬完跑一次驗收）。

## 驗收（全部要做，結果寫進交接）
1. 在範本資料夾：`pnpm install`、`pnpm build`、`pnpm test`、`pnpm test:rust` 全過，記下測試數。
2. `pnpm tauri dev` 開得起來（背景跑，看到 Rust 編譯完成、視窗程序啟動就算數，然後關掉）。
3. 用 new-project 產生一個 scratchpad 裡的測試專案（例如 `<scratchpad>/demo-app --name "Demo App"`）：確認 `grep -ri "tauri-template\|tauri_template\|Tauri Template\|kumiko" ` 在新專案（排除 node_modules、pnpm-lock.yaml）找不到東西；在新專案跑 `pnpm build && pnpm test && pnpm test:rust` 全過。驗完刪掉測試專案。
4. 在範本資料夾也 grep 一次 `kumiko`／`Kumiko`，只能出現在 TEMPLATE.md（說明來源）和這份規格。
5. 範本 `git init -b main`，提交（提交訊息用中文）。不建遠端、不推送。

## 不做
- 自動更新（user 11/06 決定不放進範本）。
- Kumiko 的主題系統、分頁、設定頁、指令面板等功能。
- 程式碼簽章。
