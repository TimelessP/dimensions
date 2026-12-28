// Serves dist/ on http://localhost:4177. Browsers only give the camera and the sensors to https or to localhost, so for a phone on
// a cable: `adb reverse tcp:4177 tcp:4177`, and then open http://localhost:4177 on the phone.
import http from 'http';
import { createReadStream, promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist'), port = +(process.argv[2] || 4177);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8' };
http.createServer(async (req, res) => {
  let file = path.join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (file !== dist && !file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
  if ((await fs.stat(file).catch(() => null))?.isDirectory()) file = path.join(file, 'index.html');
  if (!(await fs.stat(file).catch(() => null))?.isFile()) { res.writeHead(404).end('Not found'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`Dimensions is on http://localhost:${port}`));
