import type { HttpResponse } from './types';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};

export function json(statusCode: number, payload: unknown, extraHeaders?: Record<string, string>): HttpResponse {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
      ...(extraHeaders ?? {}),
    },
    body: JSON.stringify(payload),
  };
}

export function cors(): HttpResponse {
  return {
    statusCode: 204,
    headers: { ...CORS_HEADERS },
    body: '',
  };
}

export function notFound(path: string): HttpResponse {
  return json(404, { error: 'Not Found', path });
}

export function serverError(err: unknown): HttpResponse {
  const message = err instanceof Error ? err.message : String(err);
  console.error('[execos] handler error:', message);
  return json(500, { error: 'Internal Server Error', message });
}
