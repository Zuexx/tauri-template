### Feature

**You own the design. Plan, review, verify.** Hand implementation to a fresh session. Stay in the lead.

Input is a confirmed spec in `docs/specs/` from `/grill-me`. No spec and the behavior is not obvious → run `/grill-me` first.

A feature that adds or changes a screen runs the **Prototype** playbook (`prototype.md`) before step 2: mockups in `design/<name>.html`, the user picks one (PLAN.md: UI effect first). The chosen mockup goes into the plan in step 4.

1. `how` over the affected subsystem.
2. `architect` for design exploration.
3. Write the throughput checkpoint as four todo items. A dimension that genuinely does not apply (single file, no fan-out) keeps its item with `n/a: <reason>` rather than being dropped:
   - **Blocking first steps.** Gates run before the rest.
   - **Independent workstreams.** Disjoint files, services, or layers can go to separate sessions. Shared writes serialize.
   - **Shared mutable state.** Default to splitting the target (the **separate-before-serializing-shared-state** principle skill). Serialize only for real invariants.
   - **Smallest safe decomposition.** If one session is best, name why.
4. Write the plan to `docs/plans/YYYY-MM-DD-<name>.md`: the architect sketch and rationale, the checkpoint, and the implementation units in order. Each unit names its file paths, the data shape and its organizing structure per **principle-model-the-domain** (a state machine over scattered booleans, a table/registry over branching, a typed model over repeated shape assumptions, chosen before any logic is written), its failing test, and its success criteria. Create the branch `feat/<name>` from main and commit the spec, the sketch, and the plan on it. Hand the plan to a fresh Sonnet session per **Sessions** (`/next-session --model sonnet --skill poteto-mode`). The handoff is mandatory: no skip-with-reason escape, and Laziness Protocol does not override it (the gain is review separation, not lines saved). The one exception is a small change of one or two files with an obvious approach, which you implement yourself and still send to a fresh review session in step 7.
5. (Implementing session.) Implement unit by unit, test first per the **tdd** skill where a cheap local test exists. Comments per **Comments**. Surgical edits, re-ground against the source for upstream-derived files. Port shared-primitive improvements to all consumers and verify each. Commit each unit. Verify on the matching surface (Non-negotiables). "Inconclusive" or wrong-surface is not a pass. Flag it.
6. (Implementing session.) Rebase into small, ordered commits. Use the **sequence-verifiable-units** principle skill, building, verifying, and committing each small unit before the next. Do not open a PR. Hand off to a fresh Opus review session (`/next-session --model opus --skill poteto-mode`).
7. (Review session, always fresh, always Opus.) Read the spec, the plan, and `git diff main...`. Rerun the verification yourself. Report only findings you reproduced. Findings → a fresh Sonnet session fixes them with consolidated scope, then a fresh review. No findings → step 8.
8. Run **Opening a PR**.

A plan too big for one implementing session splits into phases at step 4. Each phase is one session and ends green. Rewrite the checkpoint at phase boundaries.

**Reply:** what you built, what you chose and why, the throughput checkpoint, open decisions. Tables for design alternatives.
