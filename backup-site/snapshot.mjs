// Saves a copy of the public site into build/. It reads only what visitors can
// already see. If anything is missing it stops, and the previous copy is kept.
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = process.env.SITE_URL || 'https://farrazhadyan.my.id';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const NEW = path.join(ROOT, 'build.new');
const FINAL = path.join(ROOT, 'build');
const files = {};
let csp = '';

async function get(pathname) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(SITE + pathname, { signal: AbortSignal.timeout(30000), redirect: 'error' });
      if (res.headers.get('x-served-by') === 'backup') throw new Error('the server is down, this is already the copy');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { res, body: Buffer.from(await res.arrayBuffer()) };
    } catch (err) {
      if (attempt === 3) throw new Error(`${pathname}: ${err.message}`, { cause: err });
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

async function save(pathname, file, type, body) {
  const target = path.join(NEW, 'site', file);
  if (!target.startsWith(path.join(NEW, 'site') + path.sep)) throw new Error(`Unsafe path: ${pathname}`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, body);
  files[pathname] = { file, type };
}

async function saveAsset(pathname) {
  if (files[pathname]) return '';
  files[pathname] = {}; // reserved, so parallel downloads do not repeat it
  const { res, body } = await get(pathname);
  const type = res.headers.get('content-type') || 'application/octet-stream';
  if (type.startsWith('text/html')) throw new Error(`${pathname}: got a page instead of a file`);
  await save(pathname, pathname, type, body);
  return /javascript|css/.test(type) ? body.toString('utf8') : '';
}

// Scripts name the other chunks they load as "assets/name.js" or "./name.js"
async function saveBundle(pathname) {
  const text = await saveAsset(pathname);
  const names = [...text.matchAll(/["'`(](?:\.?\/)?(?:assets\/)?([\w.-]+-[\w-]{8}\.(?:js|css|woff2?|png|svg|webp))["'`)]/g)];
  const next = [...new Set(names.map((m) => `/assets/${m[1]}`))].filter((p) => !files[p]);
  await Promise.all(next.map(saveBundle));
}

async function getJson(name) {
  const { body } = await get(`/api/${name}`);
  return JSON.parse(body.toString('utf8'));
}

await rm(NEW, { recursive: true, force: true });

const home = await get('/');
const html = home.body.toString('utf8');
csp = home.res.headers.get('content-security-policy') || '';
if (!html.includes('id="root"')) throw new Error('The home page looks wrong');
await save('/', '/index.html', 'text/html; charset=utf-8', html);

const linked = [...html.matchAll(/(?:src|href)="(\/[^"/][^"]*)"/g)].map((m) => m[1]);
await Promise.all([...new Set(linked)].map((p) => (p.startsWith('/assets/') ? saveBundle(p) : saveAsset(p))));
await Promise.all(['/robots.txt', '/sitemap.xml', '/og-image.png'].map(saveAsset));

const names = ['bio', 'projects', 'experiences', 'skills', 'contact'];
const [bio, projects, experiences, skills, contact] = await Promise.all(names.map(getJson));
for (const [name, list] of Object.entries({ projects, experiences, skills })) {
  if (!Array.isArray(list) || list.length === 0) throw new Error(`No ${name} found`);
}
if (!bio.full_name || !contact.email) throw new Error('Bio or contact is incomplete');

const uploads = [bio.avatar_url, bio.resume_url, ...projects.flatMap((p) => [p.image_url, ...(p.media_urls || '').split(',')])]
  .map((u) => (u || '').trim())
  .filter((u) => u.startsWith('/uploads/'));
// The query string is a cache version, so ask for it but store the plain path
const byPath = new Map(uploads.map((u) => [u.split('?')[0], u]));
await Promise.all([...byPath].map(async ([pathname, full]) => {
  const { res, body } = await get(full);
  await save(pathname, pathname, res.headers.get('content-type') || 'application/octet-stream', body);
}));

// The live links run on the same home server, so they are down whenever this copy is shown
for (const project of projects) {
  if (!project.live_url) continue;
  const kind = project.live_url.includes('demo') ? 'demo' : 'website';
  project.live_url = '';
  project.description = `${project.description} The live ${kind} is temporarily offline.`;
}
contact.description = `${(contact.description || '').replace(/\s*Send me an email or use the form\.?/, '')} The form is temporarily offline, so please send me an email.`.trim();

for (const [name, data] of Object.entries({ bio, projects, experiences, skills, contact })) {
  await save(`/api/${name}`, `/_api/${name}.json`, 'application/json; charset=utf-8', JSON.stringify(data));
}

await writeFile(path.join(NEW, 'manifest.json'), JSON.stringify({ email: contact.email, csp, files }, null, 1));
await rm(FINAL, { recursive: true, force: true });
await rename(NEW, FINAL);
console.log(`Saved ${Object.keys(files).length} files from ${SITE}`);
