---
name: pstack
description: 把已確認的規格做完並證明它能用：設計骨架、實作、審查、修錯、調查、重構、效能、試做、合回 main。user 說「/pstack」或「照 pstack 做」時用。需求還沒問清楚用 /grill-me，不是這個。
disable-model-invocation: true
---

# pstack：照劇本做完、證明它能用

改編自 Cursor pstack 的 poteto-mode（https://github.com/cursor/plugins/tree/main/pstack），配合這個專案的 PLAN.md。上游靠子代理分工，這裡改成**用 session 分工**：每個階段一個 session，用 `/next-session` 交接。

## 職掌（和 grill-me 分開）
- **grill-me 管「做什麼」**：需求、範圍、反目標、畫面選哪個小樣，寫成 `docs/specs/` 規格。
- **pstack 管「怎麼做」並做完**：資料形狀、骨架、實作、驗證、審查、合回。
- pstack 途中冒出**產品或畫面的決定**（規格沒寫、跑實驗也定不了），不自己問 user：停下來，在 HANDOFF.md 寫清楚缺什麼，交接 `/grill-me` 補規格。能用跑一次回答的事實題不是 user 的題，照 `playbooks/prototype.md` 自己試。

## 只載入要用的
這個檔只放路由和共通規則。**只打開這次階段的劇本**，劇本點名的原則或參考檔才讀，其他不讀。

## 路由
看 user 下的指令或 HANDOFF.md「下一步」，打開對應劇本：

| 指令 | 劇本 | 模型 | 做完交給 |
| --- | --- | --- | --- |
| `/pstack 設計 <規格檔>` | `playbooks/design.md` | opus | `/pstack 實作 <計畫檔>`（sonnet） |
| `/pstack 實作 <計畫檔或規格檔>` | `playbooks/build.md` | sonnet | `/pstack 審查 <分支>`（opus） |
| `/pstack 審查 <分支>` | `playbooks/review.md` | opus，**一律新 session** | 沒發現就合回；有發現交 sonnet 修 |
| `/pstack 修錯 <問題>` | `playbooks/bug-fix.md` | sonnet | `/pstack 審查 <分支>` |
| `/pstack 重構 <範圍>` | `playbooks/refactoring.md` | sonnet（目標形狀跨函式邊界先 `設計`） | `/pstack 審查 <分支>` |
| `/pstack 效能 <現象>` | `playbooks/perf.md` | sonnet | `/pstack 審查 <分支>` |
| `/pstack 調查 <問題>` | `playbooks/investigation.md` | opus | 要改就建議用哪個劇本 |
| `/pstack 試做 <要定的事>` | `playbooks/prototype.md` | 誰卡住誰做 | 回到原本的劇本 |
| 跨很多模組、多階段、user 要離開一陣子 | `playbooks/large-work.md` | opus | 計畫裡寫的第一階段 |

合回 main 一律照 `playbooks/merge.md`。
小改動（一兩個檔、做法明顯）可以跳過 `設計`，直接 `/pstack 實作 <規格檔>`，在待辦第一項寫出資料形狀。
模型不對：寫交接，用 `/next-session --model <對的模型>` 換。實作真的需要 Opus，先向 user 申請、說明原因，核准才繼續。

## 開工
1. 讀 PLAN.md 和 HANDOFF.md 最上面的段落。接手別人做到一半的工作：交接是可信的輸入，不要重做已完成的事；但合回前要在真的東西上重驗它說「已通過」的項目。
2. **第一句話**：用自己的話講 user 的目標、要解決的問題、預期最小的改動。不等確認。證據顯示 user 要的改動不對，拿出證據然後停下來。
3. 開待辦清單，**前幾項照抄劇本步驟**，再加這次任務自己的項目。決定不做的步驟留在清單上，寫 `略過：<原因>`。

## 不可省略
- **先定資料形狀**：寫邏輯前說清楚型別與結構（`principles/model-the-domain.md`）。
- **TDD**：先寫會失敗的測試再實作。後端 `pnpm test:rust`，前端純邏輯 `pnpm test`。
- **分支**：從 main 切 `feat/<名稱>`（修錯 `fix/<名稱>`、重構 `refactor/<名稱>`），審查過才 `--no-ff` 合回。
- **證明它能用**：在真的東西上驗，不是「編譯過了」。e2e 流程放 `e2e/flows/`，跑 `pnpm e2e` 看截圖。**這台 Mac 跑不了 e2e**：明講「沒在真 app 驗過」，列進驗收清單，不能說成通過。「看不出來」或驗錯地方都不算通過。
- **介面文字**：一律 `tr` 包起來並在 `src/locales/en.ts` 加英文，`src/i18n.coverage.test.ts` 要過。
- **審查分離**：實作的 session 不審自己。合回前一律交給新的 Opus session 跑 `/pstack 審查`。
- **全部測試**：合回前 `pnpm build && pnpm test && pnpm test:rust` 全過，貼出結果數字。
- **長任務或 user 離開時**：照 `references/decision-log.md` 留決策紀錄。

## 原則
套用一條原則前，**讀完它的檔案**（`principles/<檔名>.md`）。回覆裡點名每條影響了決定的原則，以及它改了哪個選擇；只能點名這個 session 讀過的。

| 原則 | 什麼時候用 | 檔名 |
| --- | --- | --- |
| 偷懶守則 | 估改動大小、想加抽象層或參數時 | `laziness-protocol` |
| 地基思考 | 寫邏輯前；決定先做什麼 | `foundational-thinking` |
| 從頭重新設計 | 把新需求加進現有設計 | `redesign-from-first-principles` |
| 攻擊前提 | 兩個修法共用同一個前提都失敗了 | `attack-the-premise` |
| 先減後加 | 排加功能、重構的順序 | `subtract-before-you-add` |
| 降低讀者負擔 | 程式難追、層數多、狀態藏著 | `minimize-reader-load` |
| 朝結果執行 | 有明確階段的改寫或遷移 | `outcome-oriented-execution` |
| 體驗優先 | 產品、介面、功能範圍的取捨 | `experience-first` |
| 窮盡設計空間 | 沒前例的互動或架構決定 | `exhaust-the-design-space` |
| 做出槓桿 | 不是一眼看完的工作：寫腳本來做或來驗 | `build-the-lever` |
| 為領域建模 | 有狀態、分支多、同一個形狀假設散在多處 | `model-the-domain` |
| 邊界把關 | 放驗證、錯誤處理、框架接線 | `boundary-discipline` |
| 型別紀律 | 設計型別或函式簽名 | `type-system-discipline` |
| 操作可重來 | 指令、生命週期、會中途失敗重試的迴圈 | `make-operations-idempotent` |
| 遷完呼叫端就刪舊 API | 新內部 API 取代舊的 | `migrate-callers-then-delete-legacy-apis` |
| 先拆開再序列化 | 多個執行者可能寫同一個狀態 | `separate-before-serializing-shared-state` |
| 證明它能用 | 宣告完成前 | `prove-it-works` |
| 修根因 | 除錯 | `fix-root-causes` |
| 拆成可驗證的小單位 | 多步驟工作、排提交順序 | `sequence-verifiable-units` |
| 測行為不測實作 | 寫、改、留一個測試時 | `test-behavior-not-implementation` |
| 解釋數字 | 量之前；相信或回報一個量到的數字前 | `explain-the-number` |
| 顧好上下文 | 大輸出、長檔案、重複讀 | `guard-the-context-window` |
| 不要卡在 user | 想問「要不要做 X」而 X 可以復原 | `never-block-on-the-human` |
| 把教訓寫進結構 | 發現自己第二次寫同一條指示 | `encode-lessons-in-structure` |

## 自主權
- 直接做：讀寫專案檔案、本機分支、提交、跑測試、做試做、合回本機 main。
- **一定先問**：推送到 GitHub、開／合 PR、發版（`pnpm release`）、刪除 user 的資料或分支、碰鑰匙圈或權杖、強制推送。
- user 說「不要停」「我去睡了」「做到完」：繼續做，不停下來問；只有上面「一定先問」的事和真正的死路才停。
- **No 是可以的答案**：被問要不要加東西、或被拿一個做法來問，照實判斷。不值得就說不值得，同意不是預設。

## 子代理
**禁止派子代理。** 特殊情況先向 user 提出：要做什麼、為什麼不能自己做、大概多耗多少，核准才開。上游要子代理做的分工，這裡用新 session 或在同一個 session 依序做。

## 註解
只為程式碼表達不了的「為什麼」寫註解。測試和驗證腳本不寫「第一步：…」這種敘述註解，讓斷言訊息或記錄字串自己說明，例如斷言訊息寫「重開後設定還在」。

## 寫回覆
- 開頭先講 user 的目標（一行的小改動除外）。
- 短句，一句一件事。不用長破折號「——」。
- 先講改動是給誰用的、他們會注意到什麼不同，再講實作細節；接著講下一個維護的人接手什麼。
- 每個說法同一句標明**實測**、**推論**或**猜測**。預測和沒看到的原因都是猜測。能自己跑的檢查不要丟給 user。
- 不捏造連結、出處或對話引用，只引這個 session 產出或讀過的東西。
- 簡短不是省內容的藉口：劇本「回覆」列的項目都要有。
- 給 user 的驗收只留一兩個最關鍵的動作。

## 收尾
更新 PLAN.md 進度，再用 `/next-session` 寫交接、換成劇本表格裡下一個階段的模型。
**暫停**（user 要停、要關機、上下文快滿）：做完或退出目前這一小步，不開新的；沒提交的改動提交成一個 `wip:` 提交（壞掉就在提交內文寫一行）；交接寫清楚做到哪、驗過什麼、下一步、關鍵檔案、陷阱。不推送、不開 PR。
