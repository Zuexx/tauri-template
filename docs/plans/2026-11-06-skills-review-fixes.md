# 修上游技能審查的 7 個發現

目標：讓 grill-me → 規格 → poteto-mode Feature → 審查 → PR 的流程沒有斷點，改動只限「不派子代理」「Claude Code 名稱」「本專案驗證方式」。範本本身的改動，分支 `feat/skills-review-fixes`，做完 `--no-ff` 合回 main，不開 PR（TEMPLATE.md）。

資料形狀：純文字技能檔。每個單位是「一個檔案裡的一處替換」，舊字串照抄、新字串照下面寫。全部是 `.claude/skills/` 底下的 Markdown，不動程式碼。

不碰：上游原樣搬入、這次沒列到的檔案；`PLAN.md`、`TEMPLATE.md`、`README.md`；劇本步驟編號（PLAN.md 用編號引用 Feature 各步）。

## 單位（一個單位一個提交）

### 1. Feature 第 6 步要有人做（`poteto-mode/playbooks/feature.md`）
PLAN.md 把第 5–6 步給 Sonnet，所以交接移到第 6 步最後。
- 第 5 步刪掉結尾這句：` Do not open a PR. Hand off to a fresh Opus review session (`/next-session --model opus --skill poteto-mode`).`
- 第 6 步開頭加 `(Implementing session.) `，結尾加：` Do not open a PR. Hand off to a fresh Opus review session (`/next-session --model opus --skill poteto-mode`).`

### 2. 介面先出小樣（同一個檔案）
在 `Input is a confirmed spec …` 那段後面加一段（不加新步驟，編號不變）：

```
A feature that adds or changes a screen runs the **Prototype** playbook (`prototype.md`) before step 2: mockups in `design/<name>.html`, the user picks one (PLAN.md: UI effect first). The chosen mockup goes into the plan in step 4.
```

同一個單位也把規格與計畫提交到分支：第 4 步的 `Create the branch `feat/<name>` from main.` 換成 `Create the branch `feat/<name>` from main and commit the spec, the sketch, and the plan on it.`

### 3. Prototype 截圖矛盾（`poteto-mode/playbooks/prototype.md` 第 11 行）
還原上游意思（上游是 `screenshot each variant via the control skill and drive the interaction`）：
- 舊：`For a visual decision, open each variant and drive the interaction. The user cannot send screenshots from this Mac, so each variant must explain itself on the page.`
- 新：`For a visual decision, screenshot each variant and drive the interaction.`

### 4. build-the-lever 描述殘留子代理（`principle-build-the-lever/SKILL.md` 第 3 行）
- 舊：`(codemod, script, generator, or a skill your subagents follow)`
- 新：`(codemod, script, or generator)`

### 5. 自主規則與「審查沒發現就開 PR」衝突（`poteto-mode/SKILL.md` 第 85 行）
- 舊：整行 `**Always pause** for irreversible or outward-facing writes: pushing, opening or merging a PR when the user has not asked for it in this task, creating a remote repository, force-push, deploys, releases, data deletion, messages to other people.`
- 新：`**Always pause** for irreversible or outward-facing writes: merging a PR before the user says so, creating a remote repository, force-push, deploys, releases, data deletion, messages to other people. Pushing a branch and opening its PR proceed without asking only in **Opening a PR**, after a fresh review session found nothing. Anywhere else, pause first.`

### 6. 還原超出範圍的改動
- `poteto-mode/playbooks/opening-a-pr.md` 的 **Size** 段整段換成（還原上游的 stacked PR，只留 `gh`）：
  `**Size and stacks.** Prefer five narrow PRs to one large PR. A stack is a base-branch chain. The root PR targets main. Each child branch rebases onto its parent's exact tip and its PR targets the parent branch: create it with `gh pr create --base <parent-branch>` and retarget it with `gh pr edit <pr> --base <parent-branch>`. As a parent merges, rebase its child onto main and retarget it to main. Branch from main only for independent work. Rebase on main before substantial stack work.`
- 同檔 **Readiness** 段：`gh pr create --base main` 換成 `gh pr create --base <main or parent-branch>`。
- 同檔 **Titles** 段刪掉 ` Write the subject in the language the repo's history uses.`
- `benchmark-checklist/SKILL.md` 第 17 行刪掉 ` (`sysctl -n hw.ncpu` on macOS)`。
- `typescript-best-practices/SKILL.md`：保留拿掉 `disable-model-invocation`（故意的，讓 `paths` 自動套用），在 frontmatter 後面、`# TypeScript best practices` 前面加一行註記，格式比照其他改編檔：
  `<!-- 改編自 cursor/plugins@2776ddd pstack/skills/typescript-best-practices（MIT，見 ../LICENSES/pstack-MIT.txt）。改動：拿掉 disable-model-invocation，讓 paths 在讀寫 .ts/.tsx 時自動套用。 -->`

### 7. `/grill-me` 沒有局部更新規格（`poteto-mode/SKILL.md` 第 27 行）
- 舊：`goes back to `/grill-me`, which updates only that part of the spec.`
- 新：`goes back to `/grill-me` for that question, and its answer updates the spec in `docs/specs/`.`

## 驗證（每個單位後跑，全部做完再跑一次）

```bash
S=.claude/skills
grep -n 'Implementing session' $S/poteto-mode/playbooks/feature.md          # 第 5、6 步各一筆
grep -c 'Hand off to a fresh Opus review' $S/poteto-mode/playbooks/feature.md  # 1，且在第 6 步
grep -n 'design/<name>.html' $S/poteto-mode/playbooks/feature.md           # 1 筆
grep -c 'cannot send screenshots' $S/poteto-mode/playbooks/prototype.md    # 0
grep -c 'subagents' $S/principle-build-the-lever/SKILL.md                  # 0
grep -c 'when the user has not asked' $S/poteto-mode/SKILL.md              # 0
grep -c 'only that part of the spec' $S/poteto-mode/SKILL.md               # 0
grep -c 'sysctl' $S/benchmark-checklist/SKILL.md                           # 0
grep -c 'language the repo' $S/poteto-mode/playbooks/opening-a-pr.md       # 0
grep -n 'gh pr edit <pr> --base' $S/poteto-mode/playbooks/opening-a-pr.md  # 1 筆
grep -rn '—' $S | grep -v LICENSES                                          # 0 筆（改之前也是 0）
pnpm test                                                                   # 全過（new-project.test.ts 引用 poteto-mode/SKILL.md）
```

最後對上游比一次，確認除了這 7 項之外沒有多改：`git diff main... -- .claude/skills` 只出現上面列的行。
