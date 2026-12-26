import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../ui/', import.meta.url)));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const candidate = resolve(root, `.${urlPath === '/' ? '/index.html' : urlPath}`);
    if (candidate !== root && !candidate.startsWith(root + sep)) { res.writeHead(400).end('Bad path'); return; }
    const body = await readFile(candidate);
    const ext = candidate.slice(candidate.lastIndexOf('.'));
    res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream', 'x-content-type-options': 'nosniff' });
    res.end(body);
  } catch { res.writeHead(404).end('Not found'); }
});
server.listen(1420, '127.0.0.1', () => console.log('Open Words Workbench UI at http://localhost:1420'));
