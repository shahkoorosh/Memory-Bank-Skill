<p align="center">
  <img src="assets/logo.png" width="120" alt="Memory Bank Logo" />
</p>

<h1 align="center">Memory Bank Skill</h1>

<p align="center">
  Cross-agent persistent project memory, tiered <code>S</code>/<code>M</code>/<code>L</code> planning and review gates, 80% ASD-STE100 outputs, and a zero-dependency Node.js CLI — built on the open <code>SKILL.md</code> standard for <strong>Claude Code · Cursor · GitHub Copilot · Codex · Windsurf · Antigravity · 20+ AI agents</strong>.
</p>

<p align="center">
  <a href="https://github.com/shahkoorosh/Memory-Bank-Skill/actions/workflows/ci.yml"><img src="https://github.com/shahkoorosh/Memory-Bank-Skill/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/SKILL.md-Open%20Standard-111111?style=flat-square" alt="Open SKILL.md Standard" />
  <img src="https://img.shields.io/badge/version-1.0.0-FFC799?style=flat-square&labelColor=1a1b1d" alt="Version 1.0.0" />
  <img src="https://img.shields.io/badge/Node.js-18%2B%20(zero%20deps)-339933?style=flat-square" alt="Node.js 18+ zero dependencies" />
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT License" />
</p>

---

## What's Included (3 Modular Skills)

| Skill | Purpose |
|---|---|
| **`memory-bank`** | Core project memory skill: cold-start briefing (`mb.mjs start`), scaffolding (`init`), 8-file routing table, `IDEA:` verbatim capture, out-of-scope `ISSUES.md` quarantine, blocker & checkpoint gates, and bundled zero-dependency CLI (`scripts/mb.mjs`). |
| **`memory-bank-plan`** | Structured planning & task decomposition: >96% confidence interview, ranked Risk Matrix (riskiest first + mitigations), 80% ASD-STE100 Pre-Implementation Gate, and executable task packets. |
| **`memory-bank-close`** | Strict task completion: prioritized Senior Engineering Code Review, executable verification, open-blocker gate, Git Checkpoint SHA commit, rollup sync, feedback extraction, phase archiving, and 80% ASD-STE100 Task Summary. |

---

## Installation

### Universal (`npx skills`)
```bash
npx skills add shahkoorosh/Memory-Bank-Skill
```

### Agensi.io
Download the ready-to-upload skill pack ZIP from the [latest GitHub Release](https://github.com/shahkoorosh/Memory-Bank-Skill/releases/latest) or install directly from Agensi.io.

### Manual Install
Clone the repo and copy the three folders inside `skills/` into your agent's skills directory:
- **Claude Code:** `~/.claude/skills/` (or `.claude/skills/` in a repo)
- **Cursor:** `~/.cursor/skills/` (or `.cursor/skills/` in a repo)
- **Open Standard / Multi-Agent:** `~/.agents/skills/` (or `.agents/skills/` in a repo)

```bash
git clone https://github.com/shahkoorosh/Memory-Bank-Skill.git
cp -r Memory-Bank-Skill/skills/* ~/.agents/skills/
```

> **Using Google Antigravity?** Check out the companion native plugin [**Memory Bank for Antigravity**](https://github.com/shahkoorosh/Memory-Bank), which wraps these workflows with an automatic `SessionStart` hook and an always-on Smart Hybrid kernel.

### Requirements
- **Node.js 18+** (uses only built-in `node:fs`, `node:path`, `node:child_process`, `node:url`)
- **Git** (optional — falls back cleanly to `non-git` checkpoints when a workspace has no `.git`)

---

## Quick Start

1. **Initialize a project** (ask your agent *"Initialize Memory Bank for this project"* or run):
   ```bash
   node skills/memory-bank/scripts/mb.mjs init /path/to/project --name "My App"
   ```
2. **Start any session with one compact command:**
   ```bash
   node skills/memory-bank/scripts/mb.mjs start /path/to/project
   ```
3. **Plan complex work** with `memory-bank-plan` (>96% confidence → ranked Risk Matrix → ASD-STE100 Plan Gate → atomic task packets).
4. **Capture ideas anytime:** Prefix any thought with `IDEA:` — logged verbatim to `memory-bank/ideas.md` as `I-001+` without derailing the task.
5. **Close tasks cleanly** with `memory-bank-close` (Senior Code Review → verification → blocker gate → Git Checkpoint → sync → ASD-STE100 Task Summary).

---

## See It in Action

### 1. Cold-Start Briefing (`mb.mjs start`)
```text
[Memory Bank Context — My App]

## Phase Summary
| Phase | Done | In Progress | Blocked | Ready | Other | Total | State  |
|-------|-----:|------------:|--------:|------:|------:|------:|--------|
| E1    |    2 |           1 |       0 |     1 |     0 |     4 | Active |

## Active Tasks
- [E1.F1.T3] Session token refresh (In Progress) — tasks/E1/E1.F1.T3-token-refresh.md

## Open Issues / Blockers
- [ISSUE-002] (blocker) belongs to E1.F1.T3: Handle expired refresh cookie

## Git Drift
status:
M src/auth/session.ts
recent commits:
a1b2c3d [E1.F1.T2] Add login route
```

### 2. Auto-Computed `tasks/_index.md`
`mb.mjs sync` updates the summary block automatically between `<!-- mb:summary:start -->` and `<!-- mb:summary:end -->` markers. Rendered preview:

| Phase | Done | In Progress | Blocked | Ready | Other | Total | State |
|---|---:|---:|---:|---:|---:|---:|---|
| E1 | 2 | 1 | 0 | 1 | 0 | 4 | Active |

| ID | Title | Phase | Status | Depends On | File |
|---|---|---|---|---|---|
| E1.F1.T1 | Auth schema | E1 | Done | - | `tasks/E1/E1.F1.T1-schema.md` |
| E1.F1.T2 | Login route | E1 | Done | E1.F1.T1 | `tasks/E1/E1.F1.T2-login.md` |
| E1.F1.T3 | Session token refresh | E1 | In Progress | E1.F1.T2 | `tasks/E1/E1.F1.T3-token-refresh.md` |

### 3. 80% ASD-STE100 Task Summary
> **What changed**
> We added refresh-token rotation in `src/auth/session.ts`. Commit: `d4e5f6a`.
>
> **How it was verified**
> - `npm test -- session` passed (12/12 tests).
> - Senior Code Review found 0 critical issues and 1 minor edge case (fixed).
> - `mb.mjs check --task E1.F1.T3` passed with 0 blockers.
>
> **What is next**
> - Phase `E1` progress: `3/4` tasks done.
> - Next `Ready` task: `E1.F2.T1` (route guards).

---

## Workflow Architecture

### Tiered Triage (`S` / `M` / `L`)

| Tier | Scope | Workflow |
|---|---|---|
| **`S` (Quick Fix)** | ≤ 2 files, clear scope, no schema/arch/security impact | Implement → verify → self-check → ASD-STE100 Task Summary |
| **`M` (Standard Task)** | Single feature or multi-file change | Clarify (>96% confidence) → Top-3 Risk Check → ASD-STE100 Plan Gate (wait for approval) → implement → Senior Code Review → verify → ASD-STE100 Task Summary |
| **`L` (Epic / Plan / Design)** | Multi-session, schema/arch change, or explicit plan request | `memory-bank-plan` → atomic task packets → `memory-bank-close` per task |

### 8-File Memory Bank Layout

```text
memory-bank/
├── project.md            # Scope, goals, users, non-goals (on demand)
├── architecture.md       # Stack, patterns, boundaries (split if >250 lines)
├── activeContext.md      # Cold-start pointer (max 40 lines)
├── decisionLog.md        # Append-only ADRs (DL-001+, on demand)
├── feedback.md           # Agent corrections & preferences (always read, max 40 rows)
├── ideas.md              # Verbatim user backlog (I-001+, on demand)
├── ISSUES.md             # Out-of-scope bug/gap quarantine (ISSUE-001+)
└── tasks/
    ├── _index.md         # Single status source + auto-computed phase summary
    ├── E1/
    │   └── E1.F1.T1-slug.md
    └── archive/
        └── E0/
```

---

## CLI Reference (`skills/memory-bank/scripts/mb.mjs`)

| Command | Purpose |
|---|---|
| `start <dir>` | Prints compact cold-start briefing (Phase Summary, active tasks, open blockers, `activeContext.md`, `feedback.md`, and git drift, max 4 KB). |
| `init <dir> [--name "..."] [--force]` | Scaffolds the 8-file `memory-bank/` layout and lean project `AGENTS.md`. |
| `sync <dir>` | Discovers unindexed active tasks, reconciles statuses into `tasks/_index.md`, and recomputes phase summary counts. |
| `check <dir> [--task <ID>]` | Enforces ID uniqueness, status parity, open `blocker` gate in `ISSUES.md`, dependency checks, and Git Checkpoint SHA on `Done` tasks. Exits `1` on errors. |
| `add-idea <dir> "<text>" [--category <cat>]` | Appends a permanent sequential `I-NNN` entry verbatim to `ideas.md` (escapes `|` in table cells). |
| `add-issue <dir> --found <ID> --belongs <ID> --severity <level> --title "..." --desc "..."` | Logs an out-of-scope `ISSUE-NNN` entry (`blocker`, `should-fix`, or `nice-to-have`). |
| `archive <dir> <phase>` | Moves a completed phase to `tasks/archive/<phase>/` and collapses it in `tasks/_index.md`. |

---

## Running Tests

Zero external dependencies — runs with Node's built-in `node:test` runner across Ubuntu, macOS, and Windows (Node 18, 20, and 22):

```bash
node --test test/mb.test.mjs
```

---

## Repository Structure

```text
Memory-Bank-Skill/
├── assets/
│   └── logo.png                               # 512×512 transparent MB monogram
├── skills/
│   ├── memory-bank/
│   │   ├── SKILL.md                           # Core skill (start, init, invariants, ASD-STE100)
│   │   ├── scripts/
│   │   │   └── mb.mjs                         # Zero-dependency Node.js CLI
│   │   └── references/
│   │       ├── project-agents-template.md     # Lean project AGENTS.md template (<= 120 lines)
│   │       └── task-packet-template.md        # Executable task handoff packet template
│   ├── memory-bank-plan/
│   │   └── SKILL.md                           # Planning, risk matrix & decomposition skill
│   └── memory-bank-close/
│       └── SKILL.md                           # Review, verify, checkpoint & archive skill
├── test/
│   └── mb.test.mjs                            # Zero-dependency cross-OS test suite
├── .github/workflows/
│   └── ci.yml                                 # Ubuntu/macOS/Windows × Node 18/20/22 CI
├── LICENSE                                    # MIT License
└── README.md
```

---

## Author

**Koorosh Ghotb**
- Website: [kooroshghotb.dev](https://kooroshghotb.dev)
- Repository: [github.com/shahkoorosh/Memory-Bank-Skill](https://github.com/shahkoorosh/Memory-Bank-Skill)
- Companion Antigravity Plugin: [github.com/shahkoorosh/Memory-Bank](https://github.com/shahkoorosh/Memory-Bank)

## License

Released under the [MIT License](LICENSE).
