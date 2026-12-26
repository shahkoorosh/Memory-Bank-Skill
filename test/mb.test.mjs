import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(REPO_ROOT, 'skills');
const MB_SCRIPT = path.join(SKILLS_DIR, 'memory-bank', 'scripts', 'mb.mjs');

function makeTempDir(prefix = 'mb-skill-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function runMb(args, opts = {}) {
  return spawnSync(process.execPath, [MB_SCRIPT, ...args], {
    encoding: 'utf8',
    ...opts,
  });
}

function initGitRepo(dir) {
  execFileSync('git', ['init'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.email', 'ci@example.com'], { cwd: dir, stdio: 'ignore' });
  execFileSync('git', ['config', 'user.name', 'CI Tester'], { cwd: dir, stdio: 'ignore' });
}

test('open SKILL.md standard validation and privacy hygiene', () => {
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'assets', 'logo.png')), 'logo must exist');

  const expectedSkills = ['memory-bank', 'memory-bank-plan', 'memory-bank-close'];
  for (const skillDir of expectedSkills) {
    const skillPath = path.join(SKILLS_DIR, skillDir, 'SKILL.md');
    assert.ok(fs.existsSync(skillPath), `missing ${skillPath}`);
    const content = fs.readFileSync(skillPath, 'utf8');
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    assert.ok(fmMatch, `missing YAML frontmatter in ${skillDir}`);
    const fm = fmMatch[1];

    const nameMatch = fm.match(/^name:\s*(\S+)/m);
    assert.ok(nameMatch, `missing name in ${skillDir}`);
    assert.equal(nameMatch[1], skillDir, `name must match folder ${skillDir}`);
    assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(nameMatch[1]), `invalid name format: ${nameMatch[1]}`);
    assert.ok(nameMatch[1].length <= 64);

    assert.ok(/^description:/m.test(fm), `missing description in ${skillDir}`);
    assert.ok(/^license:\s*MIT/m.test(fm), `missing license in ${skillDir}`);
    assert.ok(/^metadata:/m.test(fm), `missing metadata in ${skillDir}`);
    assert.ok(!content.includes('exit_plan_mode'), `${skillDir} must stay cross-agent`);
  }

  // Ensure no hardcoded personal machine paths or private migration tokens leak into the repo
  const textExts = new Set(['.md', '.json', '.mjs', '.js', '.yml', '.yaml']);
  const personalPathRe = /(?:Users[\\/]+Koorosh|Koorosh[\\/]+\.gemini)/i;
  const privateMigrateRe = /(?:\bmigrate\b|v1-backup|legacy-v1)/i;
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === 'dist') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (textExts.has(path.extname(ent.name)) && full !== __filename) {
        const txt = fs.readFileSync(full, 'utf8');
        assert.ok(!personalPathRe.test(txt), `personal path found in ${full}`);
        assert.ok(!privateMigrateRe.test(txt), `private migration token found in ${full}`);
      }
    }
  };
  walk(REPO_ROOT);
});

test('start prints clean message when no memory-bank exists', () => {
  const dir = makeTempDir('mb-empty-');
  try {
    const res = runMb(['start', dir]);
    assert.equal(res.status, 0, res.stderr);
    assert.ok(res.stdout.includes('No memory-bank/ directory found'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('full cross-agent lifecycle works with spaces in path', () => {
  const root = makeTempDir('mb skill spaces ');
  const workspace = path.join(root, 'My App');
  fs.mkdirSync(workspace, { recursive: true });
  try {
    initGitRepo(workspace);

    // init
    const initRes = runMb(['init', workspace, '--name', 'My App']);
    assert.equal(initRes.status, 0, initRes.stderr);
    for (const rel of [
      'AGENTS.md',
      'memory-bank/project.md',
      'memory-bank/architecture.md',
      'memory-bank/activeContext.md',
      'memory-bank/decisionLog.md',
      'memory-bank/feedback.md',
      'memory-bank/ideas.md',
      'memory-bank/ISSUES.md',
      'memory-bank/tasks/_index.md',
    ]) {
      assert.ok(fs.existsSync(path.join(workspace, rel)), `missing ${rel}`);
    }

    // non-destructive second init
    const projPath = path.join(workspace, 'memory-bank', 'project.md');
    fs.writeFileSync(projPath, '# Keep Me\n', 'utf8');
    assert.equal(runMb(['init', workspace, '--name', 'My App']).status, 0);
    assert.equal(fs.readFileSync(projPath, 'utf8'), '# Keep Me\n');

    // sync discovers task and updates phase summary
    const task1 = path.join(workspace, 'memory-bank', 'tasks', 'E1', 'E1.F1.T1-first.md');
    fs.mkdirSync(path.dirname(task1), { recursive: true });
    fs.writeFileSync(
      task1,
      '# [E1.F1.T1] First task\n\n- **Status:** In Progress\n- **Phase:** E1\n- **Tier:** S\n- **Depends on:** -\n- **Git Checkpoint:** -\n',
      'utf8',
    );
    assert.equal(runMb(['sync', workspace]).status, 0);
    const idx1 = fs.readFileSync(path.join(workspace, 'memory-bank', 'tasks', '_index.md'), 'utf8');
    assert.ok(idx1.includes('| E1 | 0 | 1 | 0 | 0 | 0 | 1 | Active |'));

    // add-idea sequential IDs + pipe escaping
    const idea1 = runMb(['add-idea', workspace, 'Dark mode | high contrast', '--category', 'ux']);
    assert.equal(idea1.status, 0, idea1.stderr);
    assert.ok(idea1.stdout.includes('Logged as I-001.'));
    const idea2 = runMb(['add-idea', workspace, 'Second idea']);
    assert.ok(idea2.stdout.includes('Logged as I-002.'));
    const ideasTxt = fs.readFileSync(path.join(workspace, 'memory-bank', 'ideas.md'), 'utf8');
    assert.ok(ideasTxt.includes('Dark mode \\| high contrast'));

    // add-issue blocker fails check --task
    const iss1 = runMb([
      'add-issue', workspace,
      '--found', 'E1.F1.T1',
      '--belongs', 'E1.F1.T1',
      '--severity', 'blocker',
      '--title', 'Auth leak',
      '--desc', 'Out of scope bug',
    ]);
    assert.equal(iss1.status, 0, iss1.stderr);
    assert.ok(iss1.stdout.includes('Logged as ISSUE-001.'));
    const checkBlocked = runMb(['check', workspace, '--task', 'E1.F1.T1']);
    assert.equal(checkBlocked.status, 1);
    assert.ok(checkBlocked.stderr.includes('ISSUE-001'));

    // start prints briefing with active task, blocker, feedback.md, and Git Drift
    const startRes = runMb(['start', workspace]);
    assert.equal(startRes.status, 0, startRes.stderr);
    assert.ok(startRes.stdout.includes('E1.F1.T1'));
    assert.ok(startRes.stdout.includes('ISSUE-001'));
    assert.ok(startRes.stdout.includes('feedback.md'));
    assert.ok(startRes.stdout.includes('Git Drift'));

    // dependency gate
    const task2 = path.join(workspace, 'memory-bank', 'tasks', 'E1', 'E1.F1.T2-second.md');
    fs.writeFileSync(
      task2,
      '# [E1.F1.T2] Second task\n\n- **Status:** In Progress\n- **Phase:** E1\n- **Tier:** S\n- **Depends on:** E1.F1.T1\n- **Git Checkpoint:** -\n',
      'utf8',
    );
    assert.equal(runMb(['sync', workspace]).status, 0);
    const checkDep = runMb(['check', workspace, '--task', 'E1.F1.T2']);
    assert.equal(checkDep.status, 1);
    assert.ok(checkDep.stderr.includes('unmet dependency E1.F1.T1'));

    // resolve blocker, commit, record SHA, check passes
    const issuesPath = path.join(workspace, 'memory-bank', 'ISSUES.md');
    fs.writeFileSync(issuesPath, fs.readFileSync(issuesPath, 'utf8').replace('Status:** open', 'Status:** resolved'), 'utf8');
    execFileSync('git', ['add', '.'], { cwd: workspace, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', '[E1.F1.T1] First task'], { cwd: workspace, stdio: 'ignore' });
    const sha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: workspace, encoding: 'utf8' }).trim();
    fs.writeFileSync(
      task1,
      fs.readFileSync(task1, 'utf8').replace('In Progress', 'Done').replace('**Git Checkpoint:** -', `**Git Checkpoint:** ${sha}`),
      'utf8',
    );
    fs.writeFileSync(
      task2,
      fs.readFileSync(task2, 'utf8').replace('In Progress', 'Done').replace('**Git Checkpoint:** -', `**Git Checkpoint:** ${sha}`),
      'utf8',
    );
    assert.equal(runMb(['sync', workspace]).status, 0);
    assert.equal(runMb(['check', workspace]).status, 0);

    // archive phase E1
    assert.equal(runMb(['archive', workspace, 'E1']).status, 0);
    assert.ok(fs.existsSync(path.join(workspace, 'memory-bank', 'tasks', 'archive', 'E1', 'E1.F1.T1-first.md')));
    assert.equal(runMb(['check', workspace]).status, 0);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('sync warns when a Done row regresses to a non-Done status', () => {
  const dir = makeTempDir('mb-skill-reg-');
  const mbDir = path.join(dir, 'memory-bank');
  try {
    assert.equal(runMb(['init', dir, '--name', 'RegTest']).status, 0);
    const taskPath = path.join(mbDir, 'tasks', 'E1', 'E1.F1.T1-reg.md');
    fs.mkdirSync(path.dirname(taskPath), { recursive: true });
    fs.writeFileSync(
      taskPath,
      '# [E1.F1.T1] Regression test\n\n- **Status:** In Progress\n- **Phase:** E1\n- **Depends on:** -\n- **Git Checkpoint:** -\n',
      'utf8',
    );
    fs.writeFileSync(
      path.join(mbDir, 'tasks', '_index.md'),
      '# Tasks Index\n\n## Phase Summary\n\n<!-- mb:summary:start -->\n| Phase | Done | In Progress | Blocked | Ready | Other | Total | State |\n|---|---:|---:|---:|---:|---:|---:|---|\n| E1 | 1 | 0 | 0 | 0 | 0 | 1 | Complete |\n<!-- mb:summary:end -->\n\n## Tasks\n\n| ID | Title | Phase | Status | Depends On | File |\n|---|---|---|---|---|---|\n| E1.F1.T1 | Regression test | E1 | Done | - | tasks/E1/E1.F1.T1-reg.md |\n',
      'utf8',
    );
    const res = runMb(['sync', dir]);
    assert.equal(res.status, 0, res.stderr);
    assert.ok(res.stdout.includes('WARN: Task E1.F1.T1 regressed from "Done"'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('check --task scopes Git Checkpoint validation and aligns 1500-char limits', () => {
  const dir = makeTempDir('mb-skill-limits-');
  const mbDir = path.join(dir, 'memory-bank');
  try {
    initGitRepo(dir);
    assert.equal(runMb(['init', dir, '--name', 'LimitsTest']).status, 0);

    const t1 = path.join(mbDir, 'tasks', 'E1', 'E1.F1.T1-done-no-sha.md');
    const t2 = path.join(mbDir, 'tasks', 'E1', 'E1.F1.T2-active.md');
    fs.mkdirSync(path.dirname(t1), { recursive: true });
    fs.writeFileSync(
      t1,
      '# [E1.F1.T1] Historical done task\n\n- **Status:** Done\n- **Phase:** E1\n- **Depends on:** -\n- **Git Checkpoint:** -\n',
      'utf8',
    );
    fs.writeFileSync(
      t2,
      '# [E1.F1.T2] Current task\n\n- **Status:** In Progress\n- **Phase:** E1\n- **Depends on:** -\n- **Git Checkpoint:** -\n',
      'utf8',
    );
    assert.equal(runMb(['sync', dir]).status, 0);

    const fullCheck = runMb(['check', dir]);
    assert.equal(fullCheck.status, 1);
    assert.ok(fullCheck.stderr.includes('E1.F1.T1'));

    const scopedCheck = runMb(['check', dir, '--task', 'E1.F1.T2']);
    assert.equal(scopedCheck.status, 0, scopedCheck.stderr);

    const longLine = 'Context detail '.repeat(72); // ~1080 chars
    fs.writeFileSync(path.join(mbDir, 'activeContext.md'), `# Active Context\n\n${longLine}END_MARKER\n`, 'utf8');
    const checkOk = runMb(['check', dir, '--task', 'E1.F1.T2']);
    assert.equal(checkOk.status, 0, checkOk.stderr);
    assert.ok(!checkOk.stdout.includes('chars (session briefing truncates'));

    const startRes = runMb(['start', dir]);
    assert.equal(startRes.status, 0, startRes.stderr);
    assert.ok(startRes.stdout.includes('END_MARKER'), 'activeContext.md under 1500 chars should not be truncated');

    fs.writeFileSync(path.join(mbDir, 'activeContext.md'), `# Active Context\n\n${'a'.repeat(1600)}\n`, 'utf8');
    fs.writeFileSync(path.join(mbDir, 'feedback.md'), `# Feedback\n\n| Date | Type | Note | Context |\n|---|---|---|---|\n| 2026-01-01 | note | ${'f'.repeat(1600)} | - |\n`, 'utf8');
    const checkWarn = runMb(['check', dir, '--task', 'E1.F1.T2']);
    assert.equal(checkWarn.status, 0, checkWarn.stderr);
    assert.ok(checkWarn.stdout.includes('activeContext.md has'));
    assert.ok(checkWarn.stdout.includes('feedback.md has'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
