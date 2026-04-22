import type { AuthSession, HttpRequest, HttpResponse } from './types';
import { handleCapture } from './handlers/capture';
import { handleItems } from './handlers/items';
import { handlePlan } from './handlers/plan';
import { handleDecide } from './handlers/decide';
import { handleDaily } from './handlers/daily';
import {
  handleAuthLogout,
  handleAuthMe,
  handleYandexCallback,
  handleYandexStart,
} from './handlers/auth';
import { cors, json, notFound, serverError } from './http';
import { mcp } from './mcp/adapter';
import {
  createSession,
  newAnonId,
  readSession,
  sessionCookie,
  signJWT,
} from './auth';
import { loadConfig } from './config';

function normalizePath(p: string): string {
  if (!p) return '/';
  let out = p.trim();
  if (!out.startsWith('/')) out = '/' + out;
  if (out.length > 1 && out.endsWith('/')) out = out.slice(0, -1);
  return out;
}

function originOf(req: HttpRequest): string | undefined {
  const o = req.headers.origin ?? req.headers.Origin;
  return typeof o === 'string' ? o : undefined;
}

function ensureSession(req: HttpRequest): { session: AuthSession; setCookie?: string } {
  const cfg = loadConfig();
  const existing = readSession(req, cfg.session.secret);
  if (existing) return { session: existing };
  const session = createSession(newAnonId(), 'anon');
  const token = signJWT(session as unknown as Record<string, unknown>, cfg.session.secret);
  return { session, setCookie: sessionCookie(token) };
}

function attachCookie(res: HttpResponse, setCookie?: string): HttpResponse {
  if (!setCookie) return res;
  const existing = res.headers?.['Set-Cookie'];
  const headers = { ...(res.headers ?? {}) };
  if (existing) {
    headers['Set-Cookie'] = existing;
    return { ...res, headers };
  }
  headers['Set-Cookie'] = setCookie;
  return { ...res, headers };
}

export async function route(req: HttpRequest): Promise<HttpResponse> {
  const method = (req.method || 'GET').toUpperCase();
  const path = normalizePath(req.path || '/');
  const origin = originOf(req);

  if (method === 'OPTIONS') return cors(origin);

  try {
    if (method === 'GET' && (path === '/' || path === '/health')) {
      return json(200, { ok: true, service: 'execos', time: new Date().toISOString() }, undefined, { origin });
    }

    // Auth routes (no session required)
    if (method === 'GET' && path === '/auth/yandex/start') return await handleYandexStart(req);
    if (method === 'GET' && path === '/auth/yandex/callback') return await handleYandexCallback(req);
    if (method === 'GET' && path === '/auth/me') return await handleAuthMe(req);
    if (method === 'POST' && path === '/auth/logout') return await handleAuthLogout(req);

    // All other routes auto-create an anonymous session if needed.
    const { session, setCookie } = ensureSession(req);

    if (method === 'POST' && path === '/capture') return attachCookie(await handleCapture(req, session), setCookie);
    if (method === 'GET' && path === '/items') return attachCookie(await handleItems(req, session), setCookie);
    if (method === 'POST' && path === '/plan') return attachCookie(await handlePlan(req, session), setCookie);
    if (method === 'POST' && path === '/decide') return attachCookie(await handleDecide(req, session), setCookie);
    if (method === 'POST' && path === '/daily') return attachCookie(await handleDaily(req, session), setCookie);

    if (method === 'GET' && path === '/agent/tools') {
      return attachCookie(
        json(200, { enabled: mcp.enabled(), tools: await mcp.discoverTools() }, undefined, { origin }),
        setCookie,
      );
    }
    if (method === 'POST' && path === '/agent/execute') {
      const body = (req.body ?? {}) as { name?: string; input?: Record<string, unknown> };
      if (!body.name) return json(400, { error: 'name is required' }, undefined, { origin });
      const result = await mcp.executeTool(body.name, body.input ?? {});
      return attachCookie(json(result.ok ? 200 : 400, result, undefined, { origin }), setCookie);
    }

    return notFound(path, origin);
  } catch (err) {
    return serverError(err, origin);
  }
}
