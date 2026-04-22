/**
 * Minimal local dev server that mounts the same router used by Yandex
 * Cloud Functions. Useful for running the backend alongside the Vite
 * frontend during development.
 *
 *   npm run dev --workspace=backend
 *
 * Listens on PORT (default 8787).
 */
import { createServer, IncomingMessage, ServerResponse } from 'http';
import { URL } from 'url';
import { route } from './router';
import type { HttpRequest } from './types';

const PORT = parseInt(process.env.PORT ?? '8787', 10);

async function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    const rawBody = await readBody(req);
    const headers: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(req.headers)) {
      headers[k.toLowerCase()] = Array.isArray(v) ? v.join(',') : v;
    }
    let parsed: unknown = undefined;
    if (rawBody) {
      const ct = (headers['content-type'] ?? '').toLowerCase();
      if (ct.includes('application/json') || rawBody.trim().startsWith('{') || rawBody.trim().startsWith('[')) {
        try {
          parsed = JSON.parse(rawBody);
        } catch {
          parsed = rawBody;
        }
      } else {
        parsed = rawBody;
      }
    }
    const query: Record<string, string> = {};
    url.searchParams.forEach((v, k) => {
      query[k] = v;
    });
    const httpReq: HttpRequest = {
      method: req.method ?? 'GET',
      path: url.pathname,
      query,
      headers,
      body: parsed,
    };
    const out = await route(httpReq);
    res.statusCode = out.statusCode;
    for (const [k, v] of Object.entries(out.headers ?? {})) res.setHeader(k, v);
    res.end(out.body);
  } catch (e) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Internal Server Error', message: (e as Error).message }));
  }
});

server.listen(PORT, () => {
  console.log(`[execos] local dev server listening on http://localhost:${PORT}`);
});
