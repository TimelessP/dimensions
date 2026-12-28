import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'fs';
import { execFileSync } from 'child_process';
import os from 'os';
import path from 'path';
import { page, script, S, DEFAULTS } from './page.mjs';

test('the script parses', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'dimensions-')), file = path.join(dir, 'page.mjs');
  try { writeFileSync(file, script); execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); } finally { rmSync(dir, { recursive: true }); }
});
test('the section index matches the sections', () => {
  const index = [...page.slice(0, page.indexOf('-->')).matchAll(/§(\d+)\s+([A-Z]+)/g)].map((m) => m[1] + m[2]), found = [...page.slice(page.indexOf('-->')).matchAll(/(?:─ |<!-- )§(\d+) ([A-Z]+)/g)].map((m) => m[1] + m[2]);
  assert.deepEqual(found, index);
});
test('storage: only our own keys, and damaged settings are repaired', () => {
  assert.match(script, /const KEY = 'dimensions\/v1\/settings'/);
  for (const [, key] of script.matchAll(/localStorage\.\w+\(([^,)]+)/g)) assert.equal(key, 'KEY');
  assert.equal(S.ipd, DEFAULTS.ipd); assert.equal(S.depth, 44); assert.equal(S.place, null);
  const sw = readFileSync(new URL('../scripts/sw.template.js', import.meta.url), 'utf8');
  assert.match(sw, /key\.startsWith\('Dimensions-'\)/); assert.equal(sw.match(/caches\.delete/g).length, 1);
});
