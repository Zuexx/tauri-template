### 合回 main

每個會改程式的劇本最後都走這裡。本機合回不用問；推送到 GitHub、開 PR 一定先問 user。

1. 只合審查過的分支（`/pstack 審查` 沒有留下發現，或發現已修完且沒改到設計）。
2. 提交小而有順序，每個提交單獨成立。修錯時失敗的測試在前、修法在後。跟上一個提交是同一件事就 amend，可以分開就新提交。提交內文不要重複標題。
3. 提交標題用 `type(範圍): 主旨`，type 是 `feat`、`fix`、`refactor`、`test`、`docs`、`chore`、`perf`；主旨簡短，有具體的符號就點名。沿用這個專案的語言（中文）。
4. `pnpm build && pnpm test && pnpm test:rust` 全過，記下數字。
5. `git checkout main && git merge --no-ff <分支>`。合併提交的內文像給審查者的一分鐘簡報：為什麼做、範圍（做了與刻意沒做的）、可能影響到誰、怎麼驗的（指令與結果、沒驗到的）。
6. 更新 PLAN.md 進度，HANDOFF.md 的下一步，然後照 SKILL.md「收尾」。
