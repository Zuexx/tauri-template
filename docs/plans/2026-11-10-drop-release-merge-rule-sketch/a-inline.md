# 候選 A：就地改，CI 一句話併進常用指令

## Problem
發版相關檔案要整組刪掉，但 README 的「## 發布」段落裡夾著唯一一句講 test.yml 的話。TEMPLATE.md 的合併規則和實際做法（PR #1）不一致。限制：new-project 會把 README 複製到新專案，`scripts/` 刪完只剩範本專用的三個檔案，新專案不會有 `scripts/`。

## Usage（讀者看到的）
新專案的 README：
```
| `pnpm e2e [流程] [--no-build]` | 在真的 app 裡跑自動化流程（只有 Windows） |

推到 main 或開 PR 時，GitHub Actions（`.github/workflows/test.yml`）會在 Windows 與 Mac 跑 `pnpm build`、`pnpm test`、`pnpm test:rust`。
```
TEMPLATE.md「怎麼維護」：
```
- 範本自己的改動也照 PLAN.md 的流程：從 main 切 `feat/<名稱>`，開 PR（`gh pr create`），user 說合才合（`gh pr merge --merge`）。
- 範本不帶發版。新專案要發版時，從 Kumiko 抄 ……
```

## Shape
資料形狀：一張「發版檔案清單」（5 個檔案＋1 個 package.json 指令）。它是唯一的真相來源：刪除單位照它刪，TEMPLATE.md 的「從 Kumiko 抄」照它列，驗收 grep 照它找。CI 那句併到常用指令表下面，不另開段落。

## Tradeoffs accepted
- 我們接受 CI 說明藏在指令表下方，換來 README 少一個只有一句話的段落。

## Alternatives considered
- 保留檔案、只在 `newProject.ts` 的 SKIP_FILES 排除：範本自己仍帶沒驗過的發版流程，違反規格目標 1。
