---
name: memory-bank-close
description: >-
  Verify, review, checkpoint, and close completed tasks inside a Memory Bank project.
  Use when finishing implementation work, conducting a prioritized Senior Engineering
  Code Review, enforcing open-blocker checks, creating Git Checkpoint commits, syncing
  tasks/_index.md rollups, logging feedback, or archiving a completed phase.
license: MIT
compatibility: Requires Node.js 18+ and the companion memory-bank skill. Git is optional.
metadata:
  author: Koorosh Ghotb
  version: "1.0.0"
  homepage: https://kooroshghotb.dev
  repository: https://github.com/shahkoorosh/Memory-Bank-Skill
---

# Memory Bank Close & Review (`memory-bank-close`)

Verify every task strictly, enforce blocker and checkpoint gates, sync rollups, and report outcomes clearly in 80% ASD-STE100 format.

## Steps

1. **Senior Engineering Code Review:**
   - Inspect actual modified files and `git diff` (never rely on a summary alone).
   - Identify bugs, inconsistent logic, missing edge cases, security risks, and inefficiencies.
   - Prioritize findings strictly from **most critical to least critical**.
   - Fix all critical and major findings before closing the task.

2. **Run Verification:**
   - Execute the exact `Verification` command from the task packet (or the project test/build command).
   - Confirm output matches expected results.

3. **Run Blocker & Dependency Gate:**
   ```bash
   node "../memory-bank/scripts/mb.mjs" check "<workspaceDir>" --task <TASK-ID>
   ```
   - Never mark a task `Done` while `ISSUES.md` has an open `blocker` belonging to `<TASK-ID>`.
   - Resolve or ask the user to reassign any open blocker first.

4. **Create Git Checkpoint:**
   - If `.git` exists, commit only the scoped files for this task:
     ```bash
     git commit -m "[<TASK-ID>] <imperative summary>"
     ```
   - Record the short commit SHA (7–40 hex chars) in `- **Git Checkpoint:**` inside the task file.
   - If no `.git` exists, set `- **Git Checkpoint:** non-git`.

5. **Update Memory Bank State:**
   - In the task file: set `- **Status:** Done`, check completed `Acceptance Criteria`, update `Files Touched`, and append a dated `Session Log` entry.
   - Update `memory-bank/activeContext.md` (max 40 lines) for a cold start.
   - Log nontrivial architectural choices or deviations in `memory-bank/decisionLog.md` (`DL-NNN`).
   - Extract durable corrections or preferences into `memory-bank/feedback.md` (consolidate to `memory-bank/tasks/archive/feedback-archive.md` if >40 rows).
   - Sync and validate:
     ```bash
     node "../memory-bank/scripts/mb.mjs" sync "<workspaceDir>"
     node "../memory-bank/scripts/mb.mjs" check "<workspaceDir>"
     ```

6. **Archive Completed Phase (when all tasks in the phase are `Done` or `Cancelled`):**
   ```bash
   node "../memory-bank/scripts/mb.mjs" archive "<workspaceDir>" <PHASE>
   ```

7. **Emit 80% ASD-STE100 Task Summary:**
   Use active voice, max 20–25 words/sentence, direct verbs, conditions first, and these exact headings:
   - **What changed**
   - **How it was verified** (include Senior Code Review outcome and Commit SHA)
   - **What is next** (include phase `X/Y` count)
