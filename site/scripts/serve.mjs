// Máy chủ xem thử dist/ trên máy: node scripts/serve.mjs [cổng]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] || process.env.PORT || 4321);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.txt': 'text/plain', '.xml': 'application/xml' };
createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.includes('..')) { res.writeHead(400).end(); return; }
  let f = join(dist, p);
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); } catch { f = join(dist, '404.html'); res.statusCode = 404; }
  try { const body = await readFile(f); res.setHeader('Content-Type', types[extname(f)] || 'application/octet-stream'); res.end(body); }
  catch { res.writeHead(404).end('404'); }
}).listen(port, '127.0.0.1', () => console.log(`Xem thử: http://127.0.0.1:${port}/`));
