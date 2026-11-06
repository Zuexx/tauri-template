### 設計（opus）

**設計歸你，程式不歸你。** 這個 session 交出的是計畫檔，不寫正式程式。輸入是已確認的規格，輸出是 `docs/plans/YYYY-MM-DD-<名稱>-plan.md`，讓 sonnet 照著做。

1. 讀規格。規格有沒定的產品或畫面題，停下來交接 `/grill-me`（見 SKILL.md「職掌」），不要自己問。
2. 摸清受影響的部分，照 `references/how.md` 產出說明（寫進計畫檔的「現況」）。要改的是現有的歸屬或分層時，用 `git log`／`git blame` 查它為什麼長這樣，把原因當成限制條件，不要用猜的。
3. 照 `references/architect.md` 畫骨架：先寫呼叫端用法，再推出型別與函式簽名，函式本體留 `todo!()`／`throw new Error("not implemented")`。**至少想兩種結構不同的設計**，用設計紅旗檢查，選一個並寫下理由。純機械、形狀已經很明確的工作寫 `略過：<原因>`，只寫資料形狀。
4. 有事實題（行為、時間、輸出、版面算不算得下）就照 `playbooks/prototype.md` 試，結果寫進計畫檔，不要問 user。
5. 拆成小單位：每個單位是「失敗的測試 → 實作 → 提交」，寫明測哪個行為、跑哪個指令、e2e 要加哪個流程看什麼截圖。順序照 `principles/sequence-verifiable-units.md`：先減後加、先地基後功能。
6. 骨架本身可以先提交成一個提交（型別與空函式），讓 sonnet 在上面填。要提交就照 SKILL.md「不可省略」切分支。
7. `/next-session --model sonnet`，下一步寫 `/pstack 實作 docs/plans/<計畫檔>`。

**回覆：** 選了哪個設計、為什麼（替代方案用表格）、拆成哪幾個單位、還沒決定的事。
