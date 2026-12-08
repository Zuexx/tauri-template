# 範本強化 實作計畫（2026-12-07）

規格：`docs/specs/2026-12-07-template-hardening-design.md`（user 已確認，不再改設計）。規劃 session：Opus。

## 總覽

| 順序 | PR | repo | 新 CI job | 必要檢查變動 | Home 改動（先合、再 sync） |
|---|---|---|---|---|---|
| 1 | 範本 ① 套件檢查 | tauri-template | `deny`（test.yml）、`audit.yml`（不必要） | 加 `deny` | 無 |
| 2 | kumiko ① | kumiko | 同上 | 加 `deny` | 無 |
| 3 | 範本 ② CSP | tauri-template | 無 | 無 | H② harness：bridge 帶 CSP header、偵測違規 |
| 4 | kumiko ② | kumiko | 無 | 無 | （H② 已在步驟 3 同步） |
| 5 | 範本 ③ log／panic | tauri-template | 無 | 無 | H③ harness：`BaseCtx.home` |
| 6 | kumiko ③ | kumiko | 無 | 無 | （同上） |
| 7 | 範本 ④ tauri-specta | tauri-template | 無（新鮮度檢查在 `test:rust`） | 無 | H④ lint：`invoke-only-in-generated` 與 config 開關 |
| 8 | kumiko ④ | kumiko | 無 | 無 | （同上，kumiko 有 `bindings.ts` 後自動切過去） |

### 每個 PR 共通流程
1. 從 main 開 worktree：`<repo>/.claude/worktrees/<名稱>`，分支 `feat/hardening-<n>-<名稱>`（例：`feat/hardening-1-deny`）。
2. 照下面的單位一個一個做：先寫失敗的測試或植入錯誤 → 實作到通過 → 提交。
3. 本機：`pnpm build && pnpm test && pnpm test:rust && pnpm e2e:browser` 全過，貼數字。
4. 植入錯誤證明：每種錯各推一個 commit 上 PR 分支，確認 CI 紅（記 run 連結），再 `git revert` 推上去確認綠（記 run 連結）。紅綠 run 連結全寫進 PR 說明。植入的 commit 留在歷史裡沒關係，最後 PR 用 `--merge` 合。
5. 範本 PR 額外：用 new-project 開測試專案（`node scripts/new-project.mjs /private/tmp/<scratch>/hardening-demo --name "Hardening Demo"`），`pnpm build`、`pnpm test`、`pnpm test:rust` 和這個 PR 的新關卡全過，驗完刪掉；結果寫進 PR 說明和 TEMPLATE.md「驗收紀錄」。
6. 拷問改動：①（設定檔＋CI）屬小改動，實作者自審並寫明理由；②③④ 跨函式邊界、改 harness，必須 `/next-session --task review` 開獨立審查 session。
7. CI 全過、必要檢查清單已更新，`gh pr merge <n> --merge --repo Zuexx/<repo>`（單獨一條指令）。合完確認 `gh pr view <n> --json state` 是 `MERGED` 再刪分支和 worktree。
8. 範本 PR 合完立刻開 kumiko 對應的 PR（同一個 session 有餘力就接著做，不夠就 `/next-session` 交接）。

### Home 改動怎麼同步
- Home 在 `~/Documents/labs/ai-projects`，沒有 CI；檢查是 `pnpm check`（含 `node lint/sync.ts --check`，比對兩個子 repo 的 **main**）。
- Home 改動先在 Home 開分支、PR、合併；接著 `node lint/sync.ts <範本 worktree>` 把檔案帶進範本 PR，並 **同時** 開 kumiko 的 `chore/sync-<名稱>` 小 PR 同步（前例 kumiko #32）。這樣 Home 的 `--check` 不會因為 kumiko 落後而紅。
- 因此每個 Home 改動都必須「對還沒跟進的 repo 無害」：H② 在 CSP 是 `null` 時不送 header；H③ 只加欄位；H④ 靠 `src/ipc/bindings.ts` 存不存在決定規則（見 ④ 的設計比較）。

### 本機工具
- cargo-deny：`cargo install cargo-deny --locked`（這台 Mac 還沒裝，裝一次就好）。跑法：`cargo deny --manifest-path src-tauri/Cargo.toml check licenses bans sources`；漏洞：`... check advisories`。
- 範本 `package.json` 加 `"deny": "cargo deny --manifest-path src-tauri/Cargo.toml check licenses bans sources"`，README 指令表一起更新。不放進 `pnpm check`（pre-commit 要求每台機器都裝 cargo-deny 太重；CI 有 `deny` job 擋）。

---

## ① 套件檢查（範本）

現況（2026-12-07 用 `cargo metadata` 查）：452 個套件全來自 crates.io；授權都落在規格允許清單內（OR 表示式至少一個選項在清單裡）；自己的 crate 沒寫 license。

### 單位
1. **`src-tauri/deny.toml`**
   - `[licenses]`：`allow` 照規格清單；`confidence-threshold = 0.93`；`[licenses.private] ignore = true`（自己的 crate 不檢查，new-project 換名後一樣成立）。Cargo.toml 加 `publish = false` 讓 private 判斷成立。
   - `[bans]`：`multiple-versions = "warn"`（tauri 樹本來就有很多重複版本，deny 會一直紅、又不是我們能修的）；`wildcards = "deny"`、`allow-wildcard-paths = true`；`deny = [{ crate = "openssl-sys", reason = "用 rustls" }, { crate = "openssl", reason = "用 rustls" }]`，實作時先 `cargo tree -i openssl-sys` 確認範本和 kumiko 都沒有。
   - `[sources]`：`unknown-registry = "deny"`、`unknown-git = "deny"`、`allow-registry = ["https://github.com/rust-lang/crates.io-index"]`。
   - 驗：本機跑 `pnpm deny` 綠。
2. **CI `deny` job**（test.yml）：ubuntu-latest，`EmbarkStudios/cargo-deny-action@v2`，`manifest-path: src-tauri/Cargo.toml`，`command: check licenses bans sources`。推上去確認綠後，更新分支保護：
   ```bash
   gh api -X PATCH repos/Zuexx/tauri-template/branches/main/protection/required_status_checks \
     -f 'contexts[]=test (macos-latest)' -f 'contexts[]=test (windows-latest)' -f 'contexts[]=e2e-app' -f 'contexts[]=deny'
   ```
   合併前用 `gh api repos/Zuexx/tauri-template/branches/main/protection --jq .required_status_checks.contexts` 確認。
3. **`.github/workflows/audit.yml`**（不列必要檢查）
   - 觸發：`schedule`（每週一 01:00 UTC）、`push` 到 main 且 `paths: [src-tauri/Cargo.lock, pnpm-lock.yaml]`、`pull_request` 同樣 paths、`workflow_dispatch`。
   - 兩個 job：`advisories`（cargo-deny-action `check advisories`）、`pnpm-audit`（`pnpm audit`，含 dev 套件）。
   - `report` job：`needs` 兩者、`if: failure() && github.event_name != 'pull_request'`，`permissions: issues: write`。用 `gh issue list --label dependency-audit --state open --search "<job 名> in:title"` 找開著的 issue：有就 `gh issue comment` 附 run 連結，沒有就 `gh issue create --label dependency-audit --title "依賴漏洞：<job 名>"`。label 不存在時先 `gh label create ... || true`。
   - PR 上只會紅不會開 issue（PR 不能拿 issues 寫權限，也不該為還沒合的東西開 issue）。
4. **文件**：README 的 CI 段和指令表、TEMPLATE.md 驗收加一項「`pnpm deny` 過」。

### 植入錯誤（各一個 commit，CI 紅 → revert 綠）
| 植入 | 預期紅的檢查 |
|---|---|
| 加一個 GPL 授權的 crate（實作時用 crates.io API 找一個純 `GPL-3.0` 的小 crate） | `deny`（licenses） |
| 加 git 來源：`semver = { git = "https://github.com/dtolnay/semver" }` | `deny`（sources） |
| 在分支上 `workflow_dispatch` audit.yml，同時釘一個有公告的舊版（Rust：`smallvec = "=1.6.0"`，RUSTSEC-2021-0003；npm：`lodash@4.17.20`） | `advisories`、`pnpm-audit` 紅，且開了 issue；再 dispatch 一次，只在同一個 issue 加留言、沒開新的。驗完關掉 issue |

### new-project 驗
`deny.toml` 會跟著複製（不在 `SKIP_FILES`），新專案跑 `pnpm deny` 要綠（確認 `licenses.private` 對換名後的 crate 有效）。

## ① kumiko

- 抄範本的 `deny.toml`、`deny` job、`audit.yml`、`pnpm deny`。
- 已知授權差異：`webpki-roots`、`webpki-root-certs` 是 `CDLA-Permissive-2.0`，不在清單。用 `[[licenses.exceptions]]` 只對這兩個 crate 放行，**不**加進全域 allow；PR 說明寫明理由（Mozilla 憑證清單的資料授權，寬鬆型）。其他（`ring` 的 `Apache-2.0 AND ISC`、`ryu` 的 `Apache-2.0 OR BSL-1.0`）都在清單內。
- kumiko 有 `release.yml`，不動。
- 分支保護加 `deny`（同上指令，repo 換 `Zuexx/kumiko`）。
- 植入錯誤同範本的前兩項；audit 的 issue 流程範本驗過，kumiko 只要 dispatch 一次確認綠。

---

## ② CSP（範本）

### 資料形狀
- `tauri.conf.json`：
  ```json
  "security": {
    "csp": {
      "default-src": "'self'",
      "script-src": "'self'",
      "style-src": "'self'",
      "img-src": "'self' asset: http://asset.localhost",
      "font-src": "'self'",
      "connect-src": "'self' ipc: http://ipc.localhost",
      "object-src": "'none'",
      "base-uri": "'none'",
      "form-action": "'none'",
      "frame-ancestors": "'none'"
    },
    "devCsp": { …同上，另外 "connect-src" 加 "ws://localhost:1420"，"style-src" 加 "'unsafe-inline'"（Vite 開發模式用 <style> 注入 CSS） }
  }
  ```
  `devCsp` 的實際需求在單位 1 用 `pnpm tauri dev`（1420 被佔就換 1430 埠，見 HANDOFF 舊注意事項）看主控台確認，只加真的需要的。
- `vite.config.ts` 設 `build.assetsInlineLimit: 0`：Vite 會把小於 4 KB 的資源轉成 `data:` URL，關掉就不用放行 `data:`。
- bridge 的 CSP：純函式 `fn bridge_csp(csp: &tauri::utils::config::Csp) -> String`。把 Tauri 設定轉成 header 字串：保留所有指令，確保 `connect-src` 有 `'self'`（bridge 的 `/invoke`、`/events` 都在同一個來源，這是 bridge 版的「IPC」）。CSP 是 `null` 時不送 header。

### 設計比較
| 問題 | 做法 A | 做法 B | 選 |
|---|---|---|---|
| bridge 從哪拿 CSP | 從 `App.context()` 的 `config().app.security.csp` 讀（`generate_context!` 已內嵌設定） | 執行時讀 `src-tauri/tauri.conf.json` 檔案再解析 | **A**：不用多傳路徑、跟 app 編進去的設定一定一致；B 多一個檔案路徑參數和 JSON 解析 |
| 怎麼偵測違規 | `addInitScript` 掛 `securitypolicyviolation` 監聽，記到 `window.__cspViolations`，每個流程結束時 harness 讀出來，非空就判失敗 | `page.on("console")` 用正則比對 Chromium 的錯誤文字 | **A**：結構化資料（指令、被擋的網址），不依賴瀏覽器文字和語系；init script 不受 CSP 限制 |
- 真 app（`pnpm e2e`，WebView2）不加違規偵測：init script 拿不到最早的違規，半套偵測不如不做（偷懶守則）。WebView2 上 CSP 有沒有讓 app 壞掉，由 `e2e-app` 照常跑流程驗。

### Home 改動 H②（先做、先合）
1. `e2e-harness/rust/server.rs`：加 `bridge_csp`（＋ Rust 單元測試：null → 無 header；指令保留；`connect-src` 補 `'self'`；已經有 `'self'` 不重複），`serve_file` 回應 HTML 時帶 `Content-Security-Policy`。
2. `e2e-harness/ts/browser/shim.ts` 或 `pw.ts`：init script 掛監聽；`PwDriver` 加 `cspViolations(): Promise<string[]>`。
3. `e2e-harness/ts/harness.ts`：每個流程結束後若 driver 有 `cspViolations` 且非空，該流程判失敗，訊息列出被擋的指令和網址。`harness.test.ts` 加案例：假 driver 回一筆違規 → 流程失敗；回空 → 通過。
4. Home `pnpm check` 過、開 PR、合併。
5. 同步：`node lint/sync.ts <範本 ② worktree>`，並開 kumiko `chore/sync-bridge-csp` PR（kumiko CSP 還是 `null`，不送 header，行為不變）。

### 範本單位
1. 同步 H② 的檔案；`src-tauri/tests/bridge.rs` 加測試：GET `/` 的回應有 CSP header，內容等於 `bridge_csp(設定)`。
2. 改 `tauri.conf.json` 的 `csp`／`devCsp`、`vite.config.ts` 的 `assetsInlineLimit`。`pnpm e2e:browser` 全綠且沒有違規；`pnpm tauri dev` 開起來主控台沒有 CSP 錯誤。
3. `e2e/tauri.e2e.conf.json` 如果有覆寫 `app`，確認 CSP 沒被蓋掉（`e2eTauriConfig` 只帶 `windows`，要測）。
4. 文件：README 加「CSP」小段：要放行外部網域時改哪裡。

### 植入錯誤
| 植入 | 預期紅的檢查 |
|---|---|
| `index.html` 加 `<script>console.log(1)</script>` | `test (macos-latest)`、`test (windows-latest)` 的 `pnpm e2e:browser`（違規：script-src） |
| `App.tsx` 載入外部圖片 `<img src="https://example.com/x.png">` | 同上（違規：img-src） |
另外確認 `e2e-app` 在嚴格 CSP 下是綠的（Windows WebView2 沒壞）。

## ② kumiko
- 同步 H② 已在上一步做完。
- 查外部網址：`grep -rn "https\?://" src`、`src/components/Avatar.tsx`、`CommitGraph.tsx`、`AccountsSection.tsx`、markdown 渲染（`markdown.dom.test.ts` 相關的元件）。目前看到的是 GitHub 與 Azure DevOps 頭像；實際網域（例如 `avatars.githubusercontent.com`、`dev.azure.com`）以程式碼為準，只放進 `img-src`，寫進 PR 說明。Rust 端的 reqwest 不受 CSP 影響，不用放行。
- 風險：markdown 裡外部圖片（README 圖）會被擋。照規格不放寬，PR 說明和 user 驗收清單寫明「markdown 外部圖片不顯示」。
- 植入錯誤：同範本兩項，再加一項「頭像改成沒放行的網域」要紅。

---

## ③ log／panic（範本）

### 資料形狀
```rust
pub enum LogPlacement { Standard, Folder(PathBuf) }

struct LogPolicy {
    level: log::LevelFilter,
    console: bool,
    file: Option<FileSink>,
}
enum FileSink { LogDir, Folder(PathBuf) }

const MAX_FILE_BYTES: u128 = 5_000_000;
const KEEP_OLD_FILES: usize = 2;

fn log_policy(debug: bool, placement: LogPlacement) -> LogPolicy
```
| 情境 | level | console | file |
|---|---|---|---|
| 開發（`debug_assertions`，Standard） | Debug | 是 | 無 |
| 正式版（Standard） | Info | 否 | LogDir |
| bridge、測試（Folder） | Debug | 否 | Folder |
`LogPolicy` 轉成 `tauri_plugin_log::Builder`：`max_file_size(MAX_FILE_BYTES)`、`rotation_strategy(RotationStrategy::KeepSome(KEEP_OLD_FILES))`（實作時確認 2.10 有 `KeepSome`；沒有就停下來回報，不要改規格）。

### 設計比較
| 問題 | 做法 A | 做法 B | 選 |
|---|---|---|---|
| 設定怎麼寫 | 純函式 `log_policy` 產表格，再轉 Builder | 直接在 `run()` 串 Builder | **A**：可以單元測試 5 MB、2 個、level；B 只能靠手動看 |
| 前端錯誤怎麼送進 log | 自己的指令 `report_frontend_error(message, stack)`，Rust 端 `log::error!(target: "frontend", …)` | 裝 `@tauri-apps/plugin-log` 前端套件，呼叫它的 `error()` | **A**：bridge 照一般指令就能跑（B 要讓 bridge 轉送 `plugin:log|log` 還要加 capability）；④ 時自動產生型別；少一個 npm 套件 |
| bridge 的 log 放哪 | bridge 的 `setup` 傳 `LogPlacement::Folder(<--home>/logs)` | 讓 Tauri 用預設 log 資料夾 | **A**：Windows 的預設資料夾用系統 API 拿，不吃 `USERPROFILE`，B 會寫進 CI 和開發者真的 AppData |

- plugin 在 `setup` 裡用 `app.plugin(...)` 掛（bridge 也呼叫 `setup`，不用改 harness 的 `App` 結構）。lib 加 `pub fn setup_with(app, LogPlacement)`，`setup` = `setup_with(app, Standard)`；bridge 的 `main.rs` 傳 `|app| setup_with(app, LogPlacement::Folder(PathBuf::from(env::var_os("HOME")?).join("logs")))`（`isolate_env` 已把 HOME 設成 `--home`）。
- panic hook：`install_panic_hook()` 在 logger 掛好之後呼叫；hook 先 `log::error!("panic: {info}\n{}", Backtrace::force_capture())`、`log::logger().flush()`，再呼叫原本的 hook。`panic = "abort"` 不改。
- 前端：`src/uncaught.ts` 放純函式 `describeUncaught(event)`（把 `ErrorEvent`／`PromiseRejectionEvent` 轉成英文字串，含 stack），vitest 測；`src/main.tsx` 註冊 `window` 的 `error`、`unhandledrejection` 監聽，呼叫 `src/ipc/commands.ts` 的 `reportFrontendError`。訊息固定英文，不經 `tr`。
- 「不整包記錄指令參數」：範本只記 panic、前端錯誤和自己寫的 `log::` 呼叫，不加記錄所有指令的 middleware。

### Home 改動 H③
- `BaseCtx` 加 `home: string | null`（瀏覽器模式是 bridge 的 `--home`；真 app 模式 `null`）。`harness.test.ts` 更新。合併後同步範本，並開 kumiko `chore/sync-ctx-home` PR（只加欄位，無害）。

### 範本單位
1. `log_policy` 和測試（`commands_tests.rs` 或新 `log_tests.rs`）：三種情境的表格斷言。
2. 掛 plugin（Cargo.toml `tauri-plugin-log = "2.10"`、`log = "0.4"`），`setup_with`、bridge `main.rs` 改傳 Folder。
3. panic hook：整合測試 `src-tauri/tests/panic_log.rs`（`required-features = ["bridge"]`，用 `tauri::test::mock_builder`）：`setup_with(Folder(tmp))`、安裝 hook、`catch_unwind(|| panic!("panic-marker-<隨機>"))`，讀 log 檔要有 marker 和 `panic:`。獨立測試檔是因為全域 logger 一個行程只能設一次。
4. `report_frontend_error` 指令＋`describeUncaught`＋註冊。
5. e2e 流程 `e2e/flows/uncaught.ts`：`home` 是 `null` 就 `skip("只有瀏覽器模式能讀 bridge 的 log")`；用 `s.exec` 丟 `setTimeout(() => { throw new Error("uncaught-marker-<隨機>") })` 和一個沒接住的 `Promise.reject`，用 `untilGit`（看 `<home>/logs/*.log`）等到兩個 marker 都出現。
6. 文件：README 加「log」小段（正式版 log 在哪個資料夾、大小上限）。

### 植入錯誤
| 植入 | 預期紅 |
|---|---|
| 拿掉 `install_panic_hook()` 呼叫 | `test:rust`（panic_log） |
| `KEEP_OLD_FILES` 改 5 | `test:rust`（log_policy） |
| `main.tsx` 不註冊 `unhandledrejection` | `e2e:browser`（uncaught 流程） |

## ③ kumiko
- 照搬 log／panic／前端錯誤轉送；kumiko 自己的 `lib.rs` setup 接 `setup_with`。
- 反目標 e2e：`e2e/flows/log-no-token.ts`。先 `grep -rn "token" src-tauri/src` 列出所有收 token 的指令，流程用假 token（`ghp_FAKE<隨機>`）走過每個能在瀏覽器模式跑的（鑰匙圈是 `native_only`，就從 UI 送到 Rust 前那一段走），最後讀 `<home>/logs/*.log`，找到假 token 就失敗。
- 植入錯誤：在某個收 token 的指令加 `log::info!("{token}")`，流程要紅。

---

## ④ tauri-specta（範本）

已查（rc.29 原始碼）：`ErrorHandlingMode::Throw` 是預設，失敗會讓 promise reject，型別直接是 `T` → **不用**在 `src/ipc/` 包一層。搭配版本：`specta = "=2.0.0-rc.28"`、`specta-typescript = "=0.0.15"`（rc.29 自己鎖 specta rc.28）。產生的檔案 `import { invoke as __TAURI_INVOKE } from "@tauri-apps/api/core"`，內文有 `/** Commands */` 這類註解。

### 資料形狀
- Cargo.toml：`tauri-specta = { version = "=2.0.0-rc.29", features = ["derive", "typescript"] }`、`specta`、`specta-typescript` 同樣用 `=` 鎖。
- `src-tauri/src/ipc.rs`：`pub fn specta_builder<R: Runtime>() -> tauri_specta::Builder<R>`，`collect_commands![i18n::set_locale, commands::hello, commands::report_frontend_error]`、`collect_events![events::Greeted]`、`error_handling(Throw)` 明寫、header `// @generated by tauri-specta — 改 Rust 後跑 pnpm bindings`。
- `invoke_handler()` 改回傳 `specta_builder().invoke_handler()`；`setup_with` 裡 `specta_builder().mount_events(app)`。
- 事件：`#[derive(Serialize, Deserialize, Clone, specta::Type, tauri_specta::Event)] pub struct Greeted(pub String);`，`hello` 改 `Greeted(reply).emit(&app)`。`events.rs` 刪 `GREETED` 常數；`ALL` 保留（bridge 要知道轉送哪些事件），改成 `&[<Greeted as tauri_specta::Event>::NAME]`。
- 前端：刪 `src/ipc/commands.ts` 和 `Events` 介面；呼叫端改用 `bindings.ts` 的 `commands.hello(...)`、`events.greeted.listen(...)`。`src/ipc/events.ts` 若只剩轉手就刪。

### 設計比較
| 問題 | 做法 A | 做法 B | 選 |
|---|---|---|---|
| 怎麼產生、怎麼查過期 | Rust 測試 `bindings_are_fresh`：匯出到暫存檔，跟提交的 `src/ipc/bindings.ts` 比，不同就失敗並提示 `pnpm bindings`；`UPDATE_BINDINGS=1` 時改成寫入。`pnpm bindings` = `UPDATE_BINDINGS=1 cargo test … bindings_are_fresh` | 照官方範例在 debug 的 `run()` 匯出，CI 另跑一次再 `git diff --exit-code` | **A**：已經在必要檢查 `test:rust` 裡，不用新 job、不用改分支保護；B 每次 `tauri dev` 都改檔、CI 要多一個會開 app 的步驟 |
| invoke 規則怎麼「各 repo 在自己的 ④ 打開」 | Home `config.ts` 載入時看 `src/ipc/bindings.ts` 存不存在：存在 → `niwa/invoke-only-in-generated` 套在所有 `src/**`，`invoke-in-ipc-dir` 關掉；不存在 → 照舊 | 每個 repo 放一個不同步的 `lint.local.ts` 開關 | **A**：開關就是「有沒有產生的檔案」，不會忘記開、也不會開了沒檔案；kumiko 在 H④ 同步後行為不變，它的 ④ 加了 `bindings.ts` 自動切過去。B 多一種不同步的檔案、要記得改 |

### Home 改動 H④
1. 新規則 `lint/niwa/rules/invoke-only-in-generated.ts`：沿用 `forbiddenAccessListener` 的目標（`invoke`、`__TAURI_INTERNALS__`），但檔案第一行是 `// @generated by tauri-specta` 時不檢查。錯誤訊息寫根本原因怎麼修：「在 Rust 指令加 `#[specta::specta]` 並放進 `specta_builder`，跑 `pnpm bindings`，改用 `commands.<名稱>`」。
2. 測試 `lint/tests/invoke-only-in-generated.test.ts`：合法（產生的檔案裡的 invoke；呼叫 `commands.x()`）、不合法（`src/ipc/foo.ts` 的 invoke、`window.__TAURI_INTERNALS__.invoke`、別名 import）。
3. `config.ts`：依 `bindings.ts` 存在與否切換（路徑以 eslint 的 cwd，也就是 repo 根目錄為準），並讓 `no-comments` 忽略 `src/ipc/bindings.ts`（產生的註解不是我們寫的）。`lint/tests/config.test.ts` 鎖住兩種狀態的規則套用範圍。改壞檢查：把開關反過來，測試要紅。
4. 確認 `linterOptions.noInlineConfig` 遇到產生檔案若有 `/* eslint-disable */` 只是警告、不讓 `pnpm lint` 失敗；會失敗就用 specta-typescript 的 header 設定蓋掉預設檔頭。
5. Home `pnpm check` 過、PR、合併；同步範本 ④ worktree，並開 kumiko `chore/sync-invoke-generated` PR（kumiko 沒有 `bindings.ts`，規則不變）。

### 範本單位
1. 鎖版本、`specta_builder`、`bindings_are_fresh` 測試（先紅：檔案不存在）→ `pnpm bindings` 產生 → 綠。
2. 指令加 `#[specta::specta]`，`invoke_handler`／`mount_events` 接上；`Greeted` 事件，`events.rs` 改寫；bridge 的事件轉送照常（`events` e2e 流程要綠）。
3. 前端改用 `bindings.ts`，刪手寫的 `commands.ts`、`Events`；同步 H④ 後 `pnpm lint` 綠。
4. `package.json` 加 `"bindings"`；README「資料夾結構」與 ipc 說明、`docs/` 有提到手寫 ipc 的地方一起改。
5. new-project：產生的 `bindings.ts` 不含舊名稱（驗收第 3 項的 grep）；新專案 `bindings_are_fresh` 綠。

### 植入錯誤
| 植入 | 預期紅 |
|---|---|
| `hello` 參數 `name: String` 改 `name: u32`，不跑 `pnpm bindings` | `test:rust`（bindings_are_fresh） |
| `src/App.tsx` 直接 `import { invoke } from "@tauri-apps/api/core"` 呼叫 | `pnpm lint`（mac 的 `test`） |
| `commands.hello(123)` | `pnpm build`（tsc） |

## ④ kumiko
- 120 個指令一個 PR，但分模組各自提交（每個提交：該模組的型別 `derive(specta::Type)`、指令加 `#[specta::specta]`、呼叫端改用 `commands.x`、刪 `api.ts` 對應函式），最後一個提交刪 `api.ts`，確保結束時沒有手寫 invoke（反目標：不能兩種並存；H④ 規則在 `bindings.ts` 出現後就會擋手寫 invoke。所以中間的提交 lint 會紅，要用 `git commit --no-verify` 過 pre-commit；推上 CI 前全部搬完、最後一個提交 `pnpm check` 全綠）。
- 已知風險：specta-typescript 預設拒絕 `u64`／`i64`（BigInt）。實作前 `grep -rn "u64\|i64\|usize" src-tauri/src` 列出跨 IPC 的欄位，逐個決定 `#[specta(type = specta_typescript::Number)]`（數值不會超過 2^53；原本寫 `f64` 是錯的，會匯出成 `number | null`）或改字串，寫進 PR 說明。
- 植入錯誤同範本三項。

---

## 交接
- 本計畫合併後：`/next-session --repo tauri-template --task impl --name "範本強化 ① 套件檢查 實作"`，下一步 `/pstack 實作 docs/plans/2026-12-07-template-hardening.md`，從範本 ① 開始。
- 每個 PR 合完更新本 repo（或 kumiko）的 PLAN.md「目前進度」和 HANDOFF.md。
- 實作時發現計畫有問題：停下來寫進 HANDOFF.md，不要默默改設計。
