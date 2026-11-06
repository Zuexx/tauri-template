---
name: principle-guard-the-context-window
description: "Apply when context is filling up: large outputs, long files, repeated reads, fan-out planning. Hand bulk work to a fresh session via /next-session; keep summaries in files, not raw payloads."
disable-model-invocation: true
---

# Guard the Context Window

**Why:** Context overflow degrades reasoning quality, creates compression artifacts, and halts progress.

**Pattern:**
- **Size phases and cap scope.** Limit files per phase, set turn budgets, account for mechanism costs.
- **Hand off at phase boundaries.** This project spawns no subagents. When a phase ends or context fills, write the HANDOFF.md section and continue in a fresh session with the **next-session** skill.
