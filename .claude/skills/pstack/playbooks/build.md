### 實作（sonnet）

**照計畫做，計畫是合約。** 輸入是 `docs/plans/` 的計畫檔（小改動可以直接是規格檔），輸出是一個審查前的分支。

1. 讀計畫檔和它指向的規格。只有規格沒有計畫時，在待辦第一項寫出資料形狀（`principles/model-the-domain.md`）。計畫裡有沒定的產品或畫面題，停下來交接 `/grill-me`。
2. 切 `feat/<名稱>`（計畫已經切好就接著用）。
3. 照計畫的單位一次做一個：寫失敗的測試並跑一次確認**因為對的原因失敗** → 實作到通過 → 提交。測試照 `principles/test-behavior-not-implementation.md`。不要因為實作錯就改測試，也不要放寬既有的斷言。
4. 偏離骨架時照 `references/architect.md`「實作時」處理：小偏離寫進交接；出現換掉設計的訊號就停，交回 opus `/pstack 設計`。
5. 不是一眼看完的重複修改，先手做一個學會做法，再寫腳本做其餘的（`principles/build-the-lever.md`）。
6. 在 `e2e/flows/` 加計畫寫的流程。能跑 `pnpm e2e` 就跑並看截圖；跑不了就寫明「沒在真 app 驗過」，列進驗收清單。
7. 整理提交：小而有順序，每個提交單獨成立，順序讀起來像論證（先減、後地基、再功能）。
8. `pnpm build && pnpm test && pnpm test:rust` 全過，記下數字。**不合回 main。**
9. 更新 HANDOFF.md，`/next-session --model opus`，下一步寫 `/pstack 審查 feat/<名稱>`。

**修審查發現（審查交回來時）：** 每個發現先把重現寫成會失敗的測試並提交，再修並提交。修法只動到那個發現就照 `playbooks/merge.md` 合回；修法改到設計或範圍變大，再交一次 `/pstack 審查`。

**回覆：** 做了什麼、偏離計畫的地方與原因、怎麼驗的（附數字）、還沒驗的事。
