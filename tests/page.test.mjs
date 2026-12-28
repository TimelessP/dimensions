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
  assert.match(script, /const BOX = 'dimensions\/v1\/', KEY = BOX \+ 'settings'/);
  for (const [, key] of script.matchAll(/localStorage\.\w+\(([^,)]+)/g)) assert.ok(['KEY', 'BOX + name'].includes(key), key);
  assert.equal(S.ipd, DEFAULTS.ipd); assert.equal(S.depth, 44); assert.equal(S.place, null);
  const sw = readFileSync(new URL('../scripts/sw.template.js', import.meta.url), 'utf8');
  assert.match(sw, /key\.startsWith\('Dimensions-'\)/); assert.equal(sw.match(/caches\.delete/g).length, 1);
});

test('every place has a card and stands in exactly one theme', () => {
  const places = script.match(/const PLACES = \[([^\]]+)\]/)[1].split(','), cards = script.match(/const CARDS = \[([\s\S]*?)\n\];/)[1].match(/\['[^']+', '[^']+', [\d.]+, [\d.]+\]/g);
  const halls = [...script.match(/const HALLS = \[([\s\S]*?)\n\];/)[1].matchAll(/, (\d+), \[([\d, ]+)\]\]/g)], listed = halls.flatMap((h) => h[2].split(',').map(Number));
  assert.equal(cards.length, places.length); assert.equal(halls.length, 6);
  assert.deepEqual([...listed].sort((a, b) => a - b), places.map((_, i) => i));
});

test('nothing on the front page can be changed by scrolling past it, and there is a reset', () => {
  assert.doesNotMatch(page, /type: 'range'|type="range"/);
  assert.match(page, /Reset to defaults/);
});
