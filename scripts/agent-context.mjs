import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const handoff = 'docs/memory/HANDOFF.md';
const memory = [handoff, 'docs/memory/README.md', 'docs/memory/DECISIONS.md'];

function git(...args) {
  return execFileSync('git', ['--no-optional-locks', '-c', 'core.quotePath=false', ...args], {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000,
  }).trimEnd();
}

function localState() {
  // A copied folder may be inside a different repository. Never report its parent.
  if (!existsSync(new URL('.git', root))) return '這份資料夾沒有 Git 紀錄，請核對來源版本。';
  try {
    const status = git('status', '--short', '--branch');
    const recent = git('log', '-5', '--format=%h %cs %s');
    const last = git('log', '-1', '--format=%H', '--', handoff);
    const note = last
      ? `交接檔上次提交 ${last.slice(0, 7)}，之後有 ${git('rev-list', '--count', last + '..HEAD')} 筆提交。請一併核對未提交變更。`
      : '交接檔尚無提交紀錄。請核對本機變更。';
    return [status, note, recent].join('\n\n');
  } catch {
    return '無法取得完整 Git 狀態。請另行核對分支、提交與工作目錄。';
  }
}

function context(portable) {
  // Only these curated files belong in the portable version. Never walk the tree.
  const files = portable ? ['AGENTS.md', ...memory] : memory;
  const sections = files.map(file => {
    const path = fileURLToPath(new URL(file, root));
    if (realpathSync(path) !== path) throw new Error(`請檢查知識庫檔案的連結目標：${file}`);
    const content = readFileSync(path, 'utf8').trim();
    if (!content) throw new Error(`知識庫檔案為空白，請檢查 ${file}`);
    return `<!-- ${file} -->\n${content}`;
  });
  const intro = portable
    ? [
        '# 深空省省｜可攜交接',
        `匯出時間（台北） ${new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })}`,
        '下方已附專案規則、交接、索引及決策。這份快照無法證明當前工作樹或部署狀態。',
        '若無法存取專案，請依附件回答，將新進度整理為可貼回 HANDOFF.md 的段落，明列尚未實作或驗證的部分。',
      ].join('\n\n')
    : `# 本機工作狀態\n\n${localState()}`;
  return [intro, ...sections].join('\n\n---\n\n');
}

const args = process.argv.slice(2);
if (args.length > 1 || (args.length && args[0] !== '--portable')) {
  console.error('用法：node scripts/agent-context.mjs [--portable]');
  process.exitCode = 1;
} else {
  // Assemble everything before printing so a missing file cannot produce a partial handoff.
  console.log(context(args[0] === '--portable'));
}
