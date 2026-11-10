# 候選 B：CI 與發版各開獨立段落

## Problem
同候選 A。

## Usage（讀者看到的）
新專案的 README，在「## e2e」前面：
```
## CI

推到 main 或開 PR 時，`.github/workflows/test.yml` 會在 Windows 與 Mac 跑型別檢查、前端與後端測試。e2e 不在 CI 跑。
```
TEMPLATE.md 新增一段：
```
## 發版（範本不帶）
新專案要發版時，從 Kumiko 抄這些檔案：……
```

## Shape
同一張發版檔案清單。README 與 TEMPLATE.md 各用一個標題段落承接，和現有「## e2e」「## 換圖示」同層，目錄掃一眼就找得到。

## Tradeoffs accepted
- 我們接受多兩個短段落，換來標題就能找到 CI 與發版的說明。

## Alternatives considered
- 在 README 留一段「發版請見 Kumiko」：README 會複製到新專案，Kumiko 路徑是 user 本機的，新專案的讀者用不到，也會讓驗收 grep `kumiko` 失敗。
