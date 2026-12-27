// 내 컴퓨터(또는 클라우드 작업 공간)에서만 보이는 확인용 사이트: http://localhost:8788
//   python build.py 다음에  node tools/devserver.mjs
// Cloudflare 로그인 없이 돈다: AI 연결은 빼고, 저장소(KV·D1)는 실제가 아닌 임시 공간을 쓴다.
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), W = path.join(tmpdir(), 'fire-portfolio-dev');
rmSync(W, { recursive: true, force: true }); mkdirSync(W, { recursive: true });
for (const d of ['dist', 'functions']) cpSync(path.join(ROOT, d), path.join(W, d), { recursive: true });
cpSync(path.join(ROOT, 'worker'), path.join(W, 'worker'), { recursive: true, filter: (s) => !s.includes('.wrangler') && !s.includes('node_modules') });
mkdirSync(path.join(W, 'assets')); for (const f of ['game-core.js', 'game-market.js', 'game-pace.js', 'game-season.js', 'game-life.js', 'game-book.js']) cpSync(path.join(ROOT, 'assets', f), path.join(W, 'assets', f)); // 서버 체결이 화면과 같은 계산 파일을 쓴다
const GAME = '\n[[d1_databases]]\nbinding = "GAME"\ndatabase_name = "game-local"\ndatabase_id = "00000000-0000-0000-0000-000000000000"\n'; // 내 컴퓨터 안의 임시 저장소
writeFileSync(path.join(W, 'wrangler.toml'), readFileSync(path.join(ROOT, 'wrangler.toml'), 'utf8').replace(/\r/g, '').replace(/\[ai\]\nbinding = "AI"\n/, '').split('\n[env.')[0].replace(/\[\[d1_databases\]\]\nbinding = "GAME"\n[^\n]*\n[^\n]*\n/, '') + GAME);
writeFileSync(path.join(W, '.dev.vars'), `ADMIN_KEY=local-test\nGAME_LAB=${process.env.FP_LAB === '0' ? 0 : 1}\n`); // 이 PC 안에서만 쓰는 시험용 키(/admin 화면 확인용) — 실제 키와 무관
const cmd = 'npx -y wrangler@4.156.2 pages dev --port 8788 --ip 127.0.0.1 --log-level warn --show-interactive-dev-session=false';
spawn(cmd, { cwd: W, shell: true, stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }).on('exit', (c) => process.exit(c ?? 0));
