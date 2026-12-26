---
name: memory-bank
description: >-
  Persistent project memory and task tracking for AI coding agents. Use when starting
  a session in a project with a memory-bank/ folder, initializing a Memory Bank and
  AGENTS.md guide, capturing IDEA: notes verbatim, logging out-of-scope issues, or
  checking task status and blockers with the bundled zero-dependency Node.js CLI.
license: MIT
compatibility: Requires Node.js 18+ to run scripts/mb.mjs. Git is optional.
metadata:
  author: Koorosh Ghotb
  version: "1.0.0"
  homepage: https://kooroshghotb.dev
  repository: https://github.com/shahkoorosh/Memory-Bank-Skill
---

# Memory Bank (Cross-Agent Skill)

Maintain accurate, compact project context across session resets using an 8-file `memory-bank/` folder and the bundled zero-dependency Node.js CLI at [scripts/mb.mjs](scripts/mb.mjs).

## 1. Session Start (Cold-Start Briefing)

Whenever you enter a project containing `memory-bank/`, run:

```bash
node "<path-to-skill>/scripts/mb.mjs" start "<workspaceDir>"
```

This prints a compact briefing (max 4 KB) containing:
- Auto-computed Phase Summary from `tasks/_index.md`
- Active tasks (`In Progress`, `Blocked`, `Ready`)
- Open `ISSUES.md` entries and `blocker` alerts for active tasks
- `activeContext.md` and `feedback.md`
- `git status --short` and `git log -n 5 --oneline` drift

Rely on this briefing and load only the active task file(s). Do not read `decisionLog.md`, `ideas.md`, or `tasks/archive/` by default.

## 2. Initializing a New Project

When the user asks to initialize or set up a Memory Bank:

1. Run:
   ```bash
   node "<path-to-skill>/scripts/mb.mjs" init "<workspaceDir>" --name "<Project Name>"
   ```
   Do not pass `--force` unless the user explicitly asks to overwrite existing files.
2. Inspect the codebase (manifests, folder layout, scripts) and fill:
   - `AGENTS.md` (max 120 lines, based on [references/project-agents-template.md](references/project-agents-template.md))
   - `memory-bank/project.md` (max 250 lines): goals, users, scope, non-goals
   - `memory-bank/architecture.md` (max 250 lines): stack, patterns, boundaries
   - `memory-bank/activeContext.md` (max 40 lines): current focus and next step
3. Verify with:
   ```bash
   node "<path-to-skill>/scripts/mb.mjs" check "<workspaceDir>"
   ```
4. Report in 80% ASD-STE100 format (`What changed`, `How it was verified`, `What is next`).

## 3. Activation Scope & Tiered Workflow (`S` / `M` / `L`)

- **Inside `memory-bank/`:** Apply full `S`/`M`/`L` triage, ASD-STE100 outputs, and Senior Code Review.
- **Outside `memory-bank/`:** Keep casual Q&A and small quick fixes lightweight. Still apply full planning gates on explicit planning/design requests, and offer once to initialize `memory-bank/`.

| Tier | Scope | Required Steps |
|---|---|---|
| **`S` (Quick Fix)** | <= 2 files, clear scope, no schema/arch/security impact | Implement -> verify -> self-check -> ASD-STE100 Task Summary |
| **`M` (Standard Task)** | Single feature or multi-file change | Clarify (>96% confidence) -> Top-3 Risk Check -> ASD-STE100 Plan Gate (wait for approval) -> implement -> Senior Code Review -> verify -> ASD-STE100 Task Summary |
| **`L` (Epic / Plan / Design)** | Multi-session, schema/arch change, or explicit plan request | Use `memory-bank-plan` -> execute one atomic task at a time -> close each via `memory-bank-close` |

## 4. 8-File Routing Table

| File | Purpose | Read Cadence |
|---|---|---|
| `memory-bank/project.md` | Goals, users, scope, non-goals | On demand |
| `memory-bank/architecture.md` | Stack, patterns, boundaries (split if >250 lines) | On demand |
| `memory-bank/activeContext.md` | Cold-start pointer (max 40 lines) | Always (via `start`) |
| `memory-bank/tasks/_index.md` | Single status source + auto-computed rollups | Always (via `start`) |
| `memory-bank/tasks/{phase}/{id}-{slug}.md` | Executable task handoff packet ([template](references/task-packet-template.md)) | Active tasks only |
| `memory-bank/decisionLog.md` | Append-only ADRs (`DL-001+`) | On demand |
| `memory-bank/feedback.md` | Agent corrections & preferences (max 40 rows) | Always (via `start`) |
| `memory-bank/ideas.md` | Verbatim user backlog (`I-001+`) | On demand / new phase |
| `memory-bank/ISSUES.md` | Out-of-scope bug/gap quarantine (`ISSUE-001+`) | Task start & close |

## 5. Hard Invariants

- **`IDEA:` trigger (case-insensitive):** Capture verbatim immediately with `node "<path-to-skill>/scripts/mb.mjs" add-idea "<workspaceDir>" "<text>" --category <cat>`, reply `Logged as I-XXX.`, and continue the turn.
- **Out-of-scope issues:** Never patch silently. Log first with `mb.mjs add-issue`, then ask the user whether to fix now or defer.
- **Dependencies & blockers:** Never start a `Blocked` task or unmet dependency. Never mark a task `Done` while `ISSUES.md` has an open `blocker` belonging to it (`mb.mjs check --task <ID>`).
- **Git Checkpoint:** Record a short commit SHA (`[<TASK-ID>] <imperative summary>`, or `non-git` when no `.git` exists) before closing, then run `mb.mjs sync`.

## 6. 80% ASD-STE100 Output Standard

Apply to every **Plan Gate** and **Task Summary**:
- Use active voice only; max 20–25 words per sentence; one idea per sentence.
- Use plain direct verbs (avoid "utilize" or "perform validation of"). One term per concept. Max 3 words per noun cluster.
- Put conditions first ("If X fails, stop and report Y"). Avoid ambiguous "it", "this", or "that". Use bullets or tables for 3+ items.
- **Plan Gate headings:** `What it is` · `Impact of choices` · `End result` (wait for explicit approval).
- **Task Summary headings:** `What changed` · `How it was verified` · `What is next` (+ Commit SHA and phase `X/Y`).
