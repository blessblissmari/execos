import type { HttpResponse } from './types';

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS ?? 'https://execos-aej.pages.dev,http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
);

export function corsHeaders(origin?: string): Record<string, string> {
  const ok = origin && (ALLOWED_ORIGINS.has(origin) || origin.endsWith('.execos-aej.pages.dev'));
  const allow = ok ? origin : 'https://execos-aej.pages.dev';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function json(
  statusCode: number,
  payload: unknown,
  extraHeaders?: Record<string, string>,
  opts?: { origin?: string; setCookie?: string },
): HttpResponse {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    ...corsHeaders(opts?.origin),
    ...(extraHeaders ?? {}),
  };
  if (opts?.setCookie) headers['Set-Cookie'] = opts.setCookie;
  return { statusCode, headers, body: JSON.stringify(payload) };
}

export function cors(origin?: string): HttpResponse {
  return {
    statusCode: 204,
    headers: { ...corsHeaders(origin) },
    body: '',
  };
}

export function redirect(location: string, origin?: string, setCookie?: string): HttpResponse {
  const headers: Record<string, string> = {
    Location: location,
    ...corsHeaders(origin),
  };
  if (setCookie) headers['Set-Cookie'] = setCookie;
  return { statusCode: 302, headers, body: '' };
}

export function notFound(path: string, origin?: string): HttpResponse {
  return json(404, { error: 'Not Found', path }, undefined, { origin });
}

export function serverError(err: unknown, origin?: string): HttpResponse {
  const message = err instanceof Error ? err.message : String(err);
  console.error('[execos] handler error:', message);
  return json(500, { error: 'Internal Server Error', message }, undefined, { origin });
}
