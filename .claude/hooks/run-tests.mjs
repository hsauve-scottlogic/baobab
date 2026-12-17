// Claude Code hook: run the test suites at the end of a turn in which Claude changed code.
//
//   node run-tests.mjs mark   (PostToolUse on Write|Edit) records which suites an edited file affects
//   node run-tests.mjs run    (Stop) runs those suites; on failure exits 2 so Claude sees the output and fixes it
//
// Markers live in the OS temp dir, keyed by session, so nothing is written to the repo.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';

const mode = process.argv[2];
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const marker = join(tmpdir(), `baobab-tests-${input.session_id || 'default'}.json`);

const readMarker = () => (existsSync(marker) ? JSON.parse(readFileSync(marker, 'utf8')) : {});

if (mode === 'mark') {
  const file = input.tool_response?.filePath || input.tool_input?.file_path;
  if (!file) process.exit(0);
  const rel = relative(projectDir, file).split(sep).join('/');
  const suites = readMarker();
  if (/^src\/.*\.(ts|html|scss)$/.test(rel)) suites.app = true;
  if (/^supabase\/(migrations\/.*\.sql|seed\.sql|tests\/.*)$/.test(rel)) suites.db = true;
  if (Object.keys(suites).length) writeFileSync(marker, JSON.stringify(suites));
  process.exit(0);
}

if (mode === 'run') {
  const suites = readMarker();
  rmSync(marker, { force: true }); // further edits while fixing set it again
  const commands = [];
  if (suites.app) commands.push('npx ng test --watch=false');
  if (suites.db) commands.push('npm run test:db');

  for (const cmd of commands) {
    try {
      execSync(cmd, {
        cwd: projectDir,
        stdio: 'pipe',
        env: { ...process.env, CI: 'true', NO_COLOR: '1' },
      });
    } catch (err) {
      const output = `${err.stdout || ''}${err.stderr || ''}`.slice(-6000);
      process.stderr.write(
        `Tests failed after your code changes (\`${cmd}\`). Fix the code (or the test, if the behaviour change was intended and asked for), then finish.\n\n${output}`,
      );
      process.exit(2);
    }
  }
  if (commands.length) {
    process.stdout.write(JSON.stringify({ systemMessage: `Tests passed: ${commands.join(', ')}` }));
  }
}
