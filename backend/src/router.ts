import type { HttpRequest, HttpResponse } from './types';
import { handleCapture } from './handlers/capture';
import { handleItems } from './handlers/items';
import { handlePlan } from './handlers/plan';
import { handleDecide } from './handlers/decide';
import { handleDaily } from './handlers/daily';
import { cors, json, notFound, serverError } from './http';
import { mcp } from './mcp/adapter';

function normalizePath(p: string): string {
  if (!p) return '/';
  let out = p.trim();
  if (!out.startsWith('/')) out = '/' + out;
  if (out.length > 1 && out.endsWith('/')) out = out.slice(0, -1);
  return out;
}

export async function route(req: HttpRequest): Promise<HttpResponse> {
  const method = (req.method || 'GET').toUpperCase();
  const path = normalizePath(req.path || '/');

  if (method === 'OPTIONS') return cors();

  try {
    if (method === 'GET' && (path === '/' || path === '/health')) {
      return json(200, { ok: true, service: 'execos', time: new Date().toISOString() });
    }
    if (method === 'POST' && path === '/capture') return await handleCapture(req.body);
    if (method === 'GET' && path === '/items') return await handleItems(req);
    if (method === 'POST' && path === '/plan') return await handlePlan(req.body);
    if (method === 'POST' && path === '/decide') return await handleDecide(req.body);
    if (method === 'POST' && path === '/daily') return await handleDaily(req.body);

    if (method === 'GET' && path === '/agent/tools') {
      return json(200, { enabled: mcp.enabled(), tools: await mcp.discoverTools() });
    }
    if (method === 'POST' && path === '/agent/execute') {
      const body = (req.body ?? {}) as { name?: string; input?: Record<string, unknown> };
      if (!body.name) return json(400, { error: 'name is required' });
      const result = await mcp.executeTool(body.name, body.input ?? {});
      return json(result.ok ? 200 : 400, result);
    }

    return notFound(path);
  } catch (err) {
    return serverError(err);
  }
}
