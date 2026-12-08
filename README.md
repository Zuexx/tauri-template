# Tauri Template

用 Tauri 2 ＋ React ＋ TypeScript 快速開新原型專案的起點：介面中英切換、前後端測試、e2e 實測、CI 都接好了。

## 需要
- [Node.js](https://nodejs.org/) 24 與 [pnpm](https://pnpm.io/) 11
- [Rust](https://rustup.rs/)（stable）
- macOS：Xcode 命令列工具；Windows：Microsoft C++ Build Tools 與 WebView2（Windows 11 已內建）

## 啟動

```bash
pnpm install
pnpm tauri dev
```

## 常用指令

| 指令 | 用途 |
| --- | --- |
| `pnpm tauri dev` | 開發模式啟動（前端熱更新） |
| `pnpm tauri build` | 在本機打包安裝檔 |
| `pnpm build` | 型別檢查＋前端建置 |
| `pnpm test` | 前端單元測試（vitest） |
| `pnpm test:rust` | 後端測試（cargo test） |
| `pnpm lint` | ESLint 和 Rust 註解檢查（規則從 Home 的 `lint/niwa/` 同步過來，不要直接改） |
| `pnpm lint:rust` | clippy，警告就算失敗 |
| `pnpm deny` | cargo-deny 檢查 Rust 套件的授權、禁用套件、來源（設定在 `src-tauri/deny.toml`；要先 `cargo install cargo-deny --locked`，不在 `pnpm check` 裡） |
| `pnpm check` | tsc、lint、前端測試、clippy 全部跑一次；pre-commit 會跑它 |
| `pnpm e2e:browser [流程] [--no-build]` | 用瀏覽器＋真的 Rust 後端跑自動化流程（Mac、Windows） |
| `pnpm e2e [流程] [--no-build]` | 在真的 app 裡跑自動化流程（只有 Windows） |

## CI

推到 main 或開 PR 時，`.github/workflows/test.yml` 會在 Windows 與 Mac 跑 `pnpm build`、`pnpm lint:rust`、`pnpm test`、`pnpm test:rust`、`pnpm e2e:browser`，`pnpm lint` 和「release build 編不進 bridge」只在 Mac 跑；`e2e-app` job 在 Windows 用真的 app 跑 `pnpm e2e`。`deny` job 在 Ubuntu 跑 `pnpm deny` 同樣的檢查，是 PR 的必要檢查。

`.github/workflows/audit.yml` 檢查漏洞：`cargo deny check advisories` 和 `pnpm audit`。每週一 01:00（UTC）排程跑，`Cargo.lock` 或 `pnpm-lock.yaml` 改動時也跑，也能手動觸發。漏洞資料庫隨時會變，所以不是必要檢查。排程、main、手動觸發的失敗會開 `dependency-audit` 標籤的 issue；同一個 job 已有開著的 issue，就在那個 issue 留言附 run 連結，不重複開。PR 上只會紅，不開 issue。

## e2e

同一份流程（`e2e/flows/*.ts`，預設匯出 `async (ctx) => {…}`）有兩種跑法：

| | `pnpm e2e:browser` | `pnpm e2e` |
| --- | --- | --- |
| 平台 | Mac、Windows、CI | 只有 Windows（Mac 的 WKWebView 沒有 WebDriver）；CI 的 `e2e-app` job 會跑 |
| 前端 | Playwright 的 Chromium，`window.__TAURI_INTERNALS__` 換成接 bridge 的版本 | 真的 app（WebView2） |
| 後端 | `src-tauri/src/bin/bridge/`：真的 Rust 指令，用 Tauri 的 mock runtime 跑，資料放在暫存的 home | 真的 app |
| 截圖 | `e2e/out-browser/<流程>/` | `e2e/out/<流程>/` |

- `e2e:browser` 第一次要先 `pnpm exec playwright-core install chromium-headless-shell`。
- `pnpm e2e` 要 `cargo install tauri-driver --locked`，再把和 WebView2 **同版本**的 `msedgedriver.exe` 放到 `e2e/.bin/`。測試版用另一個 identifier（`tauri.e2e.conf.json`）編到 `src-tauri/target/e2e`。
- 原生的東西（選單、檔案對話框、視窗）瀏覽器模式碰不到：bridge 的 `native_only` 列的指令會直接回錯，對話框和 opener 由瀏覽器端假裝。
- `ctx.fake(指令, 值)` 讓某個指令回假資料（`{ $reject: 錯誤 }` 讓它失敗），只在瀏覽器模式有效，真 app 模式會自動跳過那個流程。等 git 或檔案變化用 `ctx.untilGit`，等畫面用 `s.wait`。
- 範例：`smoke`（兩種模式）、`events`（後端指令送出事件、畫面收到，兩種模式）、`fake`（只有瀏覽器模式）。
- `e2e/` 裡帶 `@generated` 檔頭的檔案和 `src-tauri/src/bin/bridge/server.rs`、`server_tests.rs` 從 Home 的 `e2e-harness/` 同步過來，不要直接改；`e2e/app.ts`、`e2e/flows/`、`bridge/main.rs` 是這個專案自己的。
- `feature = "bridge"` 只給 e2e 用，`lib.rs` 的 `compile_error!` 擋住它進正式版。

## CSP

`src-tauri/tauri.conf.json` 的 `app.security.csp` 只放行 app 自己的來源和 Tauri 的 IPC：沒有 `unsafe-inline`、`unsafe-eval`，也沒有任何外部網址。`vite.config.ts` 的 `assetsInlineLimit: 0` 讓 Vite 不把小檔案轉成 `data:` URL，所以 `img-src`、`font-src` 不用放行 `data:`。

- 要載入外部資源時，只把那個網域加進對應的指令，例如頭像 `"img-src": "'self' asset: http://asset.localhost https://avatars.githubusercontent.com"`、外部 API `"connect-src": "'self' ipc: http://ipc.localhost https://api.example.com"`。不要放寬成整個 `https:`。Rust 端（reqwest 等）發的請求不受 CSP 管。
- 誰會擋：`pnpm e2e:browser` 的 bridge 把同一份 CSP 帶在 `index.html` 的回應上，流程跑完頁面有任何 CSP 違規就判失敗，訊息列出被擋的指令和網址。正式 app（含 CI 的 `e2e-app`）由 Tauri 自己套用。
- 差別：Tauri 打包時會替 `index.html` 裡寫死的 inline `<script>`、`<style>` 算雜湊加進 CSP，所以這類 inline 在正式 app 照樣會跑，**只有 `e2e:browser` 擋得到**。程式執行時才插進來的 inline script 和外部網址，兩邊都擋。
- 桌面版 `pnpm tauri dev` 直接載入 Vite 的開發伺服器，不經過 Tauri 的協定，所以開發模式**沒有** CSP（Tauri 的 `devCsp` 只在手機版開發模式生效，範本不設）。CSP 有沒有擋到東西，看 `pnpm e2e:browser`。

## log

`src-tauri/src/logging.rs` 用 tauri-plugin-log，在 `setup` 裡掛上：

| 情境 | 等級 | 寫到哪裡 |
|---|---|---|
| 開發（`pnpm tauri dev`） | debug 以上 | 終端機 |
| 正式版 | info 以上 | 系統的 log 資料夾：macOS `~/Library/Logs/<identifier>/`、Windows `%LOCALAPPDATA%\<identifier>\logs\`，檔名是 `<productName>.log` |
| `e2e:browser` 的 bridge、測試 | debug 以上 | `<--home>/logs/`，不碰開發者真的資料夾 |

- 單一檔案最多 5 MB，滿了改名封存，最多留 2 個舊檔。
- panic 時先把訊息和 backtrace 寫進 log，程式才結束（release 仍是 `panic = "abort"`）。
- 前端沒接住的錯誤（`error`、`unhandledrejection`）由 `src/main.tsx` 經 `report_frontend_error` 指令寫進同一個 log，target 是 `frontend`。Promise 拒絕的值如果是一般物件（不是 `Error`），只記類型，不記內容，因為它可能帶 token 或指令參數。
- log 一律英文，不經過 `tr`／`tr!`。不要把整個指令的參數寫進 log（可能有密碼或 token），只記需要的欄位。
- 範本沒有「打開 log 資料夾」的介面，各 app 自己決定要不要做。

## 換圖示

目前用 create-tauri-app 的預設圖示。準備一張 1024×1024 的 PNG：

```bash
pnpm tauri icon path/to/icon.png
```

## 資料夾結構

```
src/                 前端：React 19 + TypeScript
  App.tsx            示範頁
  i18n.ts, lang.ts   介面語言（tr("中文") 查 locales/en.ts，用法見 docs/i18n.md）
  ipc/               呼叫後端的唯一入口（invoke 只能寫在這裡）
  hooks/             useEffect 和計時器只能寫在這裡
  uncaught.ts        把沒接住的錯誤寫成英文，送進後端 log
  *.ts / *.test.ts   純邏輯與測試
src-tauri/src/       後端：Rust
  commands.rs        後端指令（tr!／trf! 讓訊息跟著語言）
  events.rs          後端送給前端的事件名稱
  logging.rs         log 設定和 panic hook（見「log」）
  bin/bridge/        e2e:browser 用的後端伺服器
  *_tests.rs         後端測試
e2e/                 端對端實測：flows/ 每個功能一個流程，app.ts 是這個 app 的設定
design/              介面 HTML 小樣
docs/specs, plans    規格與計畫
lint/niwa/           從 Home 同步的 lint 規則（不要直接改）
.claude/skills/      （移到 Home：../.claude/skills/）
PLAN.md, HANDOFF.md  開發規則與交接
```
