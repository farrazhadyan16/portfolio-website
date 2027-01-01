// Runs on the home server. Checks the site regularly and installs a fresh copy
// on Cloudflare only when something visitors can see has changed.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const MINUTES = Number(process.env.SYNC_MINUTES) || 10;
const ALERT_AFTER = 6; // failed checks in a row, about an hour
const COMMAND_TIMEOUT_MS = 5 * 60 * 1000;

const log = (text) => console.log(`${new Date().toISOString()} ${text}`);

function run(file, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [file, ...args], { cwd: ROOT, timeout: COMMAND_TIMEOUT_MS });
    let output = '';
    child.stdout.on('data', (data) => { output += data; });
    child.stderr.on('data', (data) => { output += data; });
    child.on('error', reject);
    child.on('close', (code) => (code === 0
      ? resolve(output)
      : reject(new Error(`${path.basename(file)} failed: ${output.trim().slice(-600)}`))));
  });
}

export async function fingerprint(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const names = entries.filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name)).sort();
  const hash = createHash('sha256');
  for (const name of names) {
    // The manifest lists files in download order, which changes on every run
    let data = await readFile(name);
    if (path.basename(name) === 'manifest.json') {
      const { files, ...rest } = JSON.parse(data);
      data = JSON.stringify([rest, Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1))]);
    }
    hash.update(path.relative(dir, name)).update('\0').update(data).update('\0');
  }
  return hash.digest('hex');
}

async function alert(text) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      body: new URLSearchParams({ chat_id: chat, text }),
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    log('Telegram could not be reached'); // the address holds the token, so do not log the error
  }
}

async function main() {
  process.on('SIGTERM', () => process.exit(0));
  if (!process.env.CLOUDFLARE_API_TOKEN) log('CLOUDFLARE_API_TOKEN is empty: checking only, nothing is installed');
  let installed = '';
  let failures = 0;
  for (;;) {
    await writeFile('/tmp/last-check', ''); // read by the container's health check
    try {
      await run('snapshot.mjs', []);
      const current = await fingerprint(path.join(ROOT, 'build'));
      if (current !== installed && process.env.CLOUDFLARE_API_TOKEN) {
        await run('node_modules/wrangler/bin/wrangler.js', ['deploy']);
        log('Copy updated on Cloudflare');
        installed = current;
      } else if (!installed) {
        log('Copy saved, not installed');
      }
      if (failures >= ALERT_AFTER) await alert('✅ The portfolio backup copy is updating again.');
      failures = 0;
    } catch (err) {
      failures++;
      log(`Attempt ${failures} failed: ${err.message}`);
      if (failures === ALERT_AFTER) await alert('⚠️ The portfolio backup copy has failed to update for about an hour. Check the backup-sync logs.');
    }
    await sleep(MINUTES * 60 * 1000);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
