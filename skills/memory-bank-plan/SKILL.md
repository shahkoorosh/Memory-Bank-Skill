---
name: memory-bank-plan
description: >-
  Structured planning, risk assessment, and task decomposition workflow for AI coding
  agents. Use when asked to plan or design a feature, architect a change, start a new
  Epic or phase, or break complex work into executable Memory Bank task packets with
  96%+ confidence checks, ranked Risk Matrix, and 80% ASD-STE100 approval gates.
license: MIT
compatibility: Requires Node.js 18+ and the companion memory-bank skill.
metadata:
  author: Koorosh Ghotb
  version: "1.0.0"
  homepage: https://kooroshghotb.dev
  repository: https://github.com/shahkoorosh/Memory-Bank-Skill
---

# Memory Bank Planning (`memory-bank-plan`)

Convert any complex feature, Epic, or design request into verified, atomic task handoff packets before editing code.

## Steps

1. **Load project context:**
   - If `memory-bank/` exists, run `node "../memory-bank/scripts/mb.mjs" start "<workspaceDir>"` (or inspect `tasks/_index.md`, `activeContext.md`, and `feedback.md`).
   - For a new phase or Epic, check `memory-bank/ideas.md` for `Captured`, `Under Consideration`, or `Someday` items that belong in scope.
   - If no `memory-bank/` exists yet on a multi-task project, offer once to initialize it with the `memory-bank` skill.

2. **Stage 1 — Reach >96% Confidence:**
   - Do NOT draft the plan until you understand requirements, scope, constraints, edge cases, and non-goals with >96% confidence.
   - Ask concise, uncertainty-driven questions grounded in the actual codebase. Do not ask filler questions.

3. **Stage 2 — Draft Plan & Ranked Risk Matrix:**
   - Outline the technical approach and explicit non-goals.
   - Identify product and implementation risks.
   - Rank every risk strictly from **most risky to least risky**, each with:
     - Risk description and impact
     - Concrete mitigation and risk-reduction strategy

4. **Stage 3 — 80% ASD-STE100 Pre-Implementation Gate:**
   - Present these three exact headings using active voice, max 20–25 words/sentence, direct verbs, conditions first, and bullets/tables for 3+ items:
     - **What it is**
     - **Impact of choices**
     - **End result**
   - **STOP and wait for explicit user approval.** Do not edit code or create task files before approval.

5. **Stage 4 — Decompose & Materialize Task Packets (after approval):**
   - Assign permanent IDs: `E{n}.F{n}.T{n}` (Epic -> Feature -> Task). Never reuse or renumber IDs.
   - Create one file per task at `memory-bank/tasks/{phase}/{id}-{slug}.md` using [../memory-bank/references/task-packet-template.md](../memory-bank/references/task-packet-template.md).
   - Every task packet must include:
     - `Goal`, `Out of Scope`, `Files to Read First`, `Acceptance Criteria`, and executable `Verification` (`Command` + `Expected`).
   - Update `memory-bank/activeContext.md` (max 40 lines), then sync and validate:
     ```bash
     node "../memory-bank/scripts/mb.mjs" sync "<workspaceDir>"
     node "../memory-bank/scripts/mb.mjs" check "<workspaceDir>"
     ```

6. **Stage 5 — Atomic Task Execution Loop:**
   - Execute **one atomic task at a time** (if your host agent supports subagents or delegated workers, assign one task packet per worker).
   - After each task completes, run `memory-bank-close` to verify diffs, run Senior Code Review, checkpoint, and sync before moving to the next `Ready` task.
   - Pause only when a user decision, unmet dependency, blocker, or out-of-scope `ISSUES.md` call is needed — or when all planned tasks are `Done`.
