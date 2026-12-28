import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const entry = 'scripts/agent-context.mjs';
const handoff = 'docs/memory/HANDOFF.md';
const files = ['AGENTS.md', handoff, 'docs/memory/README.md', 'docs/memory/DECISIONS.md'];
const read = file => readFileSync(new URL(file, root), 'utf8');

test('tool entry points share the handoff and internal files stay outside the website', () => {
  const claude = read('CLAUDE.md').split(/\s+/);
  assert.ok(claude.includes('@AGENTS.md') && claude.includes('@' + handoff));
  assert.match(read('AGENTS.md'), /@\[.+?\]\(docs\/memory\/HANDOFF\.md\)/);
  const excluded = read('.vercelignore').split(/\r?\n/);
  for (const path of ['AGENTS.md', 'CLAUDE.md', 'docs/', 'scripts/']) {
    assert.ok(excluded.includes(path), path);
  }
  for (const file of files) {
    for (const [, link] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (!/^(https?:|#)/.test(link)) {
        assert.ok(existsSync(new URL(link, new URL(file, root))), `${file} → ${link}`);
      }
    }
  }
});

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'lad-memory-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'scripts'));
  mkdirSync(join(dir, 'docs/memory'), { recursive: true });
  for (const file of [entry, ...files]) copyFileSync(new URL(file, root), join(dir, file));
  return dir;
}

test('the local view works from another folder or without Git and reads edits on the next run', t => {
  const dir = fixture(t);
  const run = () => execFileSync(process.execPath, [join(dir, entry)], { encoding: 'utf8' });
  const initial = run();
  assert.match(initial, /沒有 Git 紀錄/);
  assert.ok(initial.includes(read(handoff).trim()));
  writeFileSync(join(dir, handoff), '更新後的進度');
  const next = run();
  assert.match(next, /更新後的進度/);
  assert.ok(!next.includes(read(handoff).trim()));
});

test('portable output only includes curated files and fails before printing an incomplete snapshot', t => {
  const dir = fixture(t);
  for (const file of ['.env.local', 'docs/memory/private.md', 'index.html']) {
    writeFileSync(join(dir, file), 'private-test-marker');
  }
  const run = () => spawnSync(process.execPath, [join(dir, entry), '--portable'], { encoding: 'utf8' });
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  for (const file of files) assert.ok(result.stdout.includes(read(file).trim()), file);
  assert.doesNotMatch(result.stdout, /private-test-marker|# 本機工作狀態/);
  rmSync(join(dir, handoff));
  const incomplete = run();
  assert.notEqual(incomplete.status, 0);
  assert.equal(incomplete.stdout, '');
});
