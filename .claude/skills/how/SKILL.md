---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models."
disable-model-invocation: true
---

# How

<!-- 改編自 cursor/plugins@2776ddd pstack/skills/how（MIT）。原版派探索與解說子代理，這裡改成同一個 session 自己做。 -->

Explore the codebase to answer "how does X work?" questions. Produce architectural explanations at the level of a senior engineer onboarding onto a subsystem, enough to build a working mental model, not so much that it reads like annotated source code.

Do the exploring and the explaining yourself. No subagents. If the repo has a `.codegraph/` index, start with `codegraph explore`.

## 1. Assess complexity

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

- **Simple** (a single module, a small utility, a narrow question such as "how does function X work"): explore and explain in one pass, in the shape `references/explainer-prompt.md` gives. Go to step 4.
- **Complex** (a subsystem spanning multiple files or services, a cross-cutting feature, a full architectural overview): go to step 2.

When in doubt, take the simple path.

## 2. Explore (complex only)

Decompose the question into 2 to 4 angles, each a distinct slice of the subsystem. Explore them one at a time. After each angle, write its notes in the shape `references/explorer-prompt.md` gives, then drop the raw file contents from your working set and keep only the notes. When the notes outgrow the session, write them to a file and continue in a fresh session per the **next-session** skill.

## 3. Synthesize (complex only)

Once every angle has notes, reconcile them per `references/explainer-prompt.md`: merge overlaps, settle contradictions by checking the code, and write one explanation.

## 4. Present

Present the explanation.

## Output format

The explanation uses the sections defined in `references/explainer-prompt.md`, dropping any that do not apply: Overview, Key Concepts, How It Works, Where Things Live, Gotchas.
