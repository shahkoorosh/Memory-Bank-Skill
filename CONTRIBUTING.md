# Contributing to Memory-Bank-Skill

Thank you for contributing to the cross-agent Memory Bank `SKILL.md` pack.

## Standards
- Keep skill packages self-contained and compatible with the `SKILL.md` standard across Claude Code, Cursor, Copilot, Codex, Windsurf, and other supported agents.
- Keep the CLI zero-dependency (Node.js built-ins only).
- Follow the 80% ASD-STE100 standard (active voice, short sentences, plain direct verbs).
- Avoid personal paths, private tokens, or platform-specific assumptions.

## Running Tests

Run the full test suite before opening a Pull Request:

```bash
node --test test/mb.test.mjs
```

CI runs this suite across `ubuntu-latest`, `macos-latest`, and `windows-latest` on Node.js 18, 20, and 22.

## Pull Request Checklist
1. Create a focused branch from `main`.
2. Add or update tests in `test/mb.test.mjs` for CLI or schema changes.
3. Confirm `node --test test/mb.test.mjs` passes locally.
4. Keep your PR description concise: what changed, why, and how it was verified.
