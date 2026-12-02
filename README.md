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
| `pnpm check` | tsc、lint、前端測試、clippy 全部跑一次；pre-commit 會跑它 |
| `pnpm e2e [流程] [--no-build]` | 在真的 app 裡跑自動化流程（只有 Windows） |

## CI

推到 main 或開 PR 時，`.github/workflows/test.yml` 會在 Windows 與 Mac 跑 `pnpm build`、`pnpm lint:rust`、`pnpm test`、`pnpm test:rust`，`pnpm lint` 只在 Mac 跑。e2e 不在 CI 跑。

## e2e（只有 Windows）

Mac 的 WKWebView 沒有 WebDriver，所以 e2e 只能在 Windows 跑。

1. `cargo install tauri-driver --locked`
2. 下載和 WebView2 **同版本**的 Edge WebDriver：`https://msedgedriver.microsoft.com/<版本>/edgedriver_win64.zip`，把 `msedgedriver.exe` 放到 `e2e/.bin/`。
3. `pnpm e2e`（`--no-build` 跳過編譯；可指定流程名稱，例如 `pnpm e2e smoke`）。

測試版用另一個 identifier（`tauri.e2e.conf.json`）編譯到 `src-tauri/target/e2e`，設定與 WebView 資料和平常用的分開。截圖與記錄在 `e2e/out/<流程>/`。每個功能在 `e2e/flows/` 加一個流程檔（預設匯出 `async (ctx) => {…}`）。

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
  *.ts / *.test.ts   純邏輯與測試
src-tauri/src/       後端：Rust
  commands.rs        後端指令（tr!／trf! 讓訊息跟著語言）
  *_tests.rs         後端測試
e2e/                 端對端實測：run.ts 執行器，flows/ 每個功能一個流程
design/              介面 HTML 小樣
docs/specs, plans    規格與計畫
lint/niwa/           從 Home 同步的 lint 規則（不要直接改）
.claude/skills/      （移到 Home：../.claude/skills/）
PLAN.md, HANDOFF.md  開發規則與交接
```
