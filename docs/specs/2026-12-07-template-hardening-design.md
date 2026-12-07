# 範本強化：CSP、IPC 型別、套件檢查、log／panic（2026-12-07）

日期：2026-12-07。grill-me session（Opus）。狀態：**user 已確認（2026-12-07）**。

## 為什麼做
- tauri-template 是所有 Tauri 專案的基底，通用的改進先做在範本，kumiko 再跟進。
- 所有 PR 都由 agent 自己驗、自己合，品質只能靠自動關卡。以下四類錯現在都沒有關卡擋：
  1. CSP 是 `null`（`src-tauri/tauri.conf.json`）：前端被注入的程式碼可以隨意載入、連線。
  2. IPC 型別靠手寫（`src/ipc/`）：Rust 指令改了名稱、參數或回傳型別，前端照樣編譯通過，到執行時才壞。kumiko 有 120 個指令都是這樣。
  3. 沒有套件檢查：有漏洞、授權不合或來源不明的套件進來，沒人知道。
  4. 沒有 log：app 在 user 的機器上出事，什麼紀錄都沒有。release 設了 `panic = "abort"`，panic 時程式直接結束，連痕跡都不留。

## 目標
1. 範本補上四道關卡，每道都證明「故意改壞，CI 會擋下」。
2. 用 `new-project` 開出來的新專案一開始就帶著這四道關卡。
3. kumiko 每一項都跟進。

## 預設（user 2026-12-07 全部照建議定案）
- **PR 切法**：一個缺口一個 PR，順序 ① cargo deny 和 audit → ② CSP → ③ log／panic → ④ tauri-specta。
- **kumiko 交錯跟進**：範本的某個 PR 合併後，緊接著開 kumiko 對應的 PR（範本 ① → kumiko ① → 範本 ② → ……），共 8 個 PR。kumiko 各自開 PR 照著搬，不走 `sync.ts`。只有 Home 的 lint 和 e2e harness 改動照舊用 `node lint/sync.ts` 同步。
- **證明有用的方法**：只用「植入錯誤」。每個 PR 說明附上：故意改壞，CI 變紅（附 run 連結）；改回來，CI 變綠。
- 每個 PR 都自驗自合；新增 CI job 時，一起更新分支保護的必要檢查清單。

## 行為

### ① 套件檢查
- `src-tauri/deny.toml`：
  - licenses：允許 MIT、Apache-2.0（含 `Apache-2.0 WITH LLVM-exception`）、BSD-2-Clause、BSD-3-Clause、ISC、Zlib、Unicode-3.0、CC0-1.0、MPL-2.0；GPL、LGPL、AGPL 一律擋。
  - bans：禁用的套件、重複版本的處理方式，實作時依現況設定。
  - sources：只允許 crates.io。
- CI 新增一個 job 跑 `cargo deny check licenses bans sources`，列入必要檢查。
- 漏洞檢查另開 workflow，跑 `cargo deny check advisories` 和 `pnpm audit`：
  - 什麼時候跑：每週排程一次；`Cargo.lock` 或 `pnpm-lock.yaml` 改動時也跑。
  - 不列入必要檢查，因為漏洞資料庫隨時會新增資料，同一個 commit 重跑結果可能不同。
  - 失敗時自動開 GitHub issue；同一個問題已經有開著的 issue，就更新那一個，不重複開。

### ② CSP
- 範本的 CSP 只允許 app 自己的來源和 Tauri 的 IPC，不放行 `unsafe-inline`、`unsafe-eval`，也不放行任何外部網址。開發模式需要的放行（例如 Vite 熱更新）放在 `devCsp`，實作時確認。
- Home `e2e-harness/`：
  - bridge 伺服器讀 `tauri.conf.json` 的 CSP，回應前端時帶同一個 header。
  - harness 偵測到主控台有 CSP 違規就判失敗。
  - 用 `node lint/sync.ts` 同步到範本和 kumiko。
- Windows 真 app 的 CSP 由 CI 的 `e2e-app` job 驗。
- kumiko：查程式碼列出實際會載入的外部網址（例如 GitHub 頭像），只放行那些網域，並寫進 PR 說明。不放寬到 `https:` 全部。

### ③ log／panic
- 用 tauri-plugin-log 2.x：
  - 開發時輸出到主控台，記 `debug` 以上。
  - 正式版寫進系統的 log 資料夾，記 `info` 以上。
  - 單一 log 檔最多 5 MB，最多保留 2 個舊檔。
- panic hook：panic 時先把訊息和 backtrace 寫進 log，程式才結束。`panic = "abort"` 不改。
- 前端沒接住的錯誤（`window.onerror`、`unhandledrejection`）轉送到同一個 log 檔。
- log 內容一律英文，不經過 `tr!`。
- 不把整個指令的參數直接寫進 log。

### ④ IPC 型別（tauri-specta）
- Cargo.toml 鎖死 `tauri-specta = "=2.0.0-rc.29"`；搭配的 `specta`、`specta-typescript` 版本也鎖死。
- 指令和事件都由 Rust 產生 `src/ipc/bindings.ts`：
  - 取代手寫的 `src/ipc/commands.ts` 和 `Events` 介面。
  - 事件名稱也改由產生的型別決定。`events.rs` 裡的常數能刪就刪，不能刪的部分實作時決定。
- `bindings.ts` 提交進 git。CI 重新產生一次，跟提交的版本不一樣就判失敗。
- 錯誤處理維持丟例外：tauri-specta 有設定能做到就用設定，沒有就在 `src/ipc/` 包一層薄薄的轉換，讓呼叫端照舊 `await`，失敗時丟例外。
- Home `lint/niwa/` 新增規則：`invoke` 只能出現在產生的檔案。規則要附合法和不合法的案例。範本在 ④ 打開，kumiko 在它的 ④ 打開。
- kumiko 的 120 個指令一個 PR 搬完。

## 不做
- mutation testing（cargo-mutants）、按類型統計審查發現、比較「開新專案到第一次 CI 綠燈」要多久。
- Dependabot、Renovate 這類自動更新套件的機器人；tauri-specta rc 版要升級時手動開 PR。
- 前端套件的授權檢查。
- 上傳 log、當機回報服務。
- 「打開 log 資料夾」這類 UI 入口，留給各 app 自己決定。
- ts-rs，以及「保留手寫加契約測試」的做法。

## 反目標
- log 裡不能出現密碼或 token。kumiko 的 ③ 加一個 e2e 檢查：用一個假的 token 跑完流程，再搜尋 log 檔，找到那個 token 就判失敗。
- 用 `new-project` 開出來的新專案不能壞：`pnpm build`、`pnpm test`、`pnpm test:rust` 全過，新的關卡也全過。
- 不能有偶發失敗的必要檢查：漏洞資料庫檢查不能放進必要檢查。
- CSP 不能讓 app 在 Windows 的 WebView2 上壞掉：CI 的 `e2e-app` job 要過。
- kumiko 不能留下手寫和產生兩種 IPC 寫法並存的狀態。

## 怎麼驗
- 每個 PR 都要有：
  - 植入錯誤的紀錄：故意改壞，CI 變紅；改回來，CI 變綠。附 run 連結。
  - CI 全過，必要檢查清單已經更新。
  - 用 `new-project` 產生測試專案，`pnpm build`、`pnpm test`、`pnpm test:rust` 全過，新的關卡也全過；驗完刪掉。
- 各項要植入的錯誤：
  - ①：加一個 GPL 授權的套件，或一個 git 來源的套件。
  - ②：前端加 inline script 或連到外部網址，`e2e:browser` 要報 CSP 違規。
  - ③：
    - 寫一個 Rust 測試，觸發 panic 後，log 裡要有那個 panic 訊息。
    - 寫一個 e2e 流程，前端丟出沒接住的錯誤後，log 裡要有那個錯誤。
    - kumiko 加跑上面的 token 檢查。
  - ④：
    - 改 Rust 指令的簽名但不重新產生 `bindings.ts`，CI 要失敗。
    - 在產生的檔案以外寫 `invoke`，lint 要失敗。
    - 傳錯參數型別，`tsc` 要失敗。
- Mac 跑 `pnpm e2e:browser`；Windows 真 app 由 CI 的 `e2e-app` job 跑。
