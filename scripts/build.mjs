// Builds dist/: the page, its pictures, hand tracking (from node_modules and vendor/) and a service worker, so the installed app
// needs no network. package.json holds the one and only version number.
//   node scripts/build.mjs          build
//   node scripts/build.mjs --clean  remove dist/
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), dist = path.join(root, 'dist');
await fs.rm(dist, { recursive: true, force: true });
if (process.argv.includes('--clean')) { console.log('Removed dist/'); process.exit(0); }
const read = (...p) => fs.readFile(path.join(root, ...p), 'utf8');
const { version } = JSON.parse(await read('package.json'));

/* 1. the page. It has to ask nobody else for anything */
const page = await read('index.html');
const outside = [...page.matchAll(/(?:\bsrc=|\bimport\(|\bfrom\s*|\burl\(|\bfetch\(|<link\b(?![^>]*rel="canonical")[^>]*\bhref=)\s*["'`]?(https?:\/\/[^"'`)\s>]+)/g)].map((m) => m[1]);
if (outside.length) throw new Error(`index.html loads from elsewhere, which breaks offline use: ${outside.join(', ')}`);
const mark = '<span id="version">the unbuilt version</span>';
if (!page.includes(mark)) throw new Error('index.html has lost the place where its version goes');
await fs.mkdir(dist, { recursive: true });
await fs.writeFile(path.join(dist, 'index.html'), page.replace(mark, `<span id="version">version ${version}</span>`));
for (const f of ['manifest.webmanifest', 'LICENSE']) await fs.copyFile(path.join(root, f), path.join(dist, f));
await fs.cp(path.join(root, 'assets'), path.join(dist, 'assets'), { recursive: true });

/* 2. hand tracking, with its licence */
const pkg = path.join(root, 'node_modules/@mediapipe/tasks-vision'), hands = path.join(dist, 'assets/vendor/mediapipe');
const { version: handsVersion } = JSON.parse(await fs.readFile(path.join(pkg, 'package.json'), 'utf8').catch(() => { throw new Error('MediaPipe is missing: run npm install first'); }));
await fs.mkdir(path.join(hands, 'wasm'), { recursive: true });
for (const [from, to] of [['vision_bundle.mjs'], ['wasm/vision_wasm_module_internal.js'], ['wasm/vision_wasm_module_internal.wasm'], ['LICENSE', 'LICENSE.txt'], ['NOTICE', 'NOTICE.txt']]) await fs.copyFile(path.join(pkg, from), path.join(hands, to || from));
await fs.copyFile(path.join(root, 'vendor/hand_landmarker.task'), path.join(hands, 'hand_landmarker.task'));

/* 3. the service worker: everything but hand tracking is fetched at once */
const list = [];
for (const e of await fs.readdir(dist, { withFileTypes: true, recursive: true })) {
  const rel = path.relative(dist, path.join(e.parentPath, e.name)).split(path.sep).join('/');
  if (e.isFile() && !rel.startsWith('assets/vendor/') && !rel.includes('social-preview')) list.push(`./${rel}`);
}
list.sort();
const sw = (await read('scripts/sw.template.js')).replaceAll('__APP_VERSION__', version).replace('__HANDS_VERSION__', handsVersion).replace('__PRECACHE_LIST__', JSON.stringify(list, null, 2));
await fs.writeFile(path.join(dist, 'sw.js'), sw);
console.log(`Built Dimensions v${version}: ${list.length} files precached, hand tracking ${handsVersion} on demand`);
