import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fingerprint } from '../sync.mjs';

test('the fingerprint ignores download order but notices changed content', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'copy-'));
  t.after(() => rm(dir, { recursive: true }));
  const save = (files, page) => Promise.all([
    writeFile(path.join(dir, 'manifest.json'), JSON.stringify({ csp: 'x', files })),
    writeFile(path.join(dir, 'page.html'), page),
  ]);
  await save({ '/a': { file: '/a' }, '/b': { file: '/b' } }, 'one');
  const first = await fingerprint(dir);
  await save({ '/b': { file: '/b' }, '/a': { file: '/a' } }, 'one');
  assert.equal(await fingerprint(dir), first);
  await save({ '/a': { file: '/a' }, '/b': { file: '/b' } }, 'two');
  assert.notEqual(await fingerprint(dir), first);
});
