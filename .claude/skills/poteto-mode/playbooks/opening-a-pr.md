### Opening a PR

Invoked at the end of every playbook that changes code, from the review session after it found nothing.

**Branch.** Work on `feat/<name>` (or `fix/<name>`) cut from main. Dirty branch with unrelated work: patch out, fresh branch from main, apply. Snarled branch: reset from main, redo minimally.

**Commits.** Commit liberally. Rebase into small, ordered commits before opening PRs. Each commit is a future PR: landable, ordered to tell the story. Amend when the fix belongs in a just-made commit. New commit when separable. Commit bodies don't restate the subject.

**PRs.** Reread the diff before commit and remove slop (Non-negotiables). Write every PR title, description, and commit body short and plain, then apply the **unslop** skill.

**Titles.** Conventional Commits `type(scope): subject`, no trailing period. Type such as `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, or `perf`. Scope is the area. Subject is short, imperative, and names a real symbol when one carries the change.

**Descriptions.** The PR body is a one-minute briefing, not a lab notebook, for a reviewer who has the diff. It says why the change exists, what it leaves out, what it could break, and how you proved it works. Write short, simple sentences with few identifiers, no walls of text. The body becomes the merge commit body, so keep it under about 40 lines. Use `##` headings, not bold lead-ins, in this order, and drop a section with nothing to say:

- `## Why`: the problem and approach, 1–3 short sentences. No SHAs, rebase genealogy, or "based on main" preamble.
- `## What changed`: 1–3 short bullets. Name a real symbol or path only when it carries the change. Name both sides of a rename or retarget.
- `## Scope`: always. 1–3 short items on what it covers and what it deliberately leaves out (a follow-up, a known gap). No symbols, paths, or file-by-file essay.
- `## Tradeoffs`: only rejected alternatives a reviewer would otherwise ask about. Skip when there was no real choice.
- `## Blast Radius`: 1–2 sentences on who or what it touches and why that is safe or risky. If main is red, state the cost of leaving it red.
- `## Verification`: 1–3 bullets, each a real run path and its outcome. Say which checks did not run, such as e2e on a Mac. Perf: one primary number with its unit, `before → after`.

After the sections, attach screenshots when they prove a claim. Full SHAs, file-by-file checklists, and "CLEAN" verdicts go in a linked artifact, not the body.

**Forge.** GitHub CLI (`gh`). Check `git remote -v` first. No GitHub remote → stop and ask the user whether to create one (`gh repo create`). Never create a remote or push without that answer.

**Size and stacks.** Prefer five narrow PRs to one large PR. A stack is a base-branch chain. The root PR targets main. Each child branch rebases onto its parent's exact tip and its PR targets the parent branch: create it with `gh pr create --base <parent-branch>` and retarget it with `gh pr edit <pr> --base <parent-branch>`. As a parent merges, rebase its child onto main and retarget it to main. Branch from main only for independent work. Rebase on main before substantial stack work.

**Readiness.** Open every PR ready, never as a draft: `gh pr create --base <main or parent-branch>`, without `--draft`. Run `gh pr view <number>` before you refer to PR status.

**Merge.** Opening a PR does not merge it. Post the URL and stop. Merge only when the user says so, with `gh pr merge <number> --merge --delete-branch` (a merge commit, matching the repo's `--no-ff` history). Then `git switch main && git pull`.
