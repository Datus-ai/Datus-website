import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { requestGuide } from '../../server/whitepaper.mjs';

const route = '/resources/semantic-layer-whitepaper/';
const localHosts = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i;
const localAddresses = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

async function submit(req, res) {
  const body = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) return res.writeHead(413).end();
    body.push(chunk);
  }
  const request = new Request('http://' + req.headers.host + '/api/whitepaper/', {
    method: 'POST', body: Buffer.concat(body),
    headers: { origin: req.headers.origin || '', 'content-type': req.headers['content-type'] || '' },
  });
  const result = await requestGuide(request, () =>
    readFile(join(homedir(), '.config', 'buttondown', 'datusai-api-key'), 'utf8'));
  res.writeHead(result.status, Object.fromEntries(result.headers));
  res.end(await result.text());
}

export function whitepaperPreview() {
  function install(server) {
    const enabled = process.env.DATUS_WHITEPAPER_LIVE === '1';
    server.middlewares.use((req, res, next) => {
      const path = (req.url || '/').split('?')[0];
      const live = enabled && localHosts.test(req.headers.host || '') &&
        localAddresses.has(req.socket.remoteAddress);
      if (path.endsWith(route) || path.endsWith(route + 'index.html')) {
        res.setHeader('Content-Security-Policy', "form-action 'self'");
      }
      if (path === '/api/whitepaper/') {
        if (!live || req.method !== 'POST') return res.writeHead(403).end();
        return submit(req, res).catch(() => res.writeHead(503).end());
      }
      if (!path.startsWith('/__guide-preview/')) return next();
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      if (path === '/__guide-preview/mode' && req.method === 'GET') {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ live }));
        return;
      }
      res.writeHead(410).end();
    });
  }
  return { name: 'whitepaper-preview', configureServer: install, configurePreviewServer: install };
}
