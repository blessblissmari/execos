import { route } from './router';
import type { HttpRequest, HttpResponse } from './types';

/**
 * Yandex Cloud Functions HTTP handler entrypoint.
 *
 * The event shape when the function is invoked via Yandex API Gateway:
 * {
 *   httpMethod: "POST",
 *   path: "/capture",
 *   headers: {...},
 *   queryStringParameters: {...},
 *   multiValueQueryStringParameters: {...},
 *   body: "<string or base64>",
 *   isBase64Encoded: boolean
 * }
 */
interface YandexEvent {
  httpMethod?: string;
  requestContext?: { httpMethod?: string };
  path?: string;
  url?: string;
  headers?: Record<string, string | undefined>;
  queryStringParameters?: Record<string, string | undefined>;
  multiValueQueryStringParameters?: Record<string, string[] | undefined>;
  body?: string;
  isBase64Encoded?: boolean;
}

function decodeBody(event: YandexEvent): unknown {
  if (!event.body) return undefined;
  let raw = event.body;
  if (event.isBase64Encoded) {
    try {
      raw = Buffer.from(raw, 'base64').toString('utf8');
    } catch {
      // fall through
    }
  }
  const ct = (event.headers?.['content-type'] ?? event.headers?.['Content-Type'] ?? '').toLowerCase();
  if (ct.includes('application/json') || raw.trim().startsWith('{') || raw.trim().startsWith('[')) {
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }
  return raw;
}

function normalizeHeaders(h?: Record<string, string | undefined>): Record<string, string | undefined> {
  if (!h) return {};
  const out: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(h)) out[k.toLowerCase()] = v;
  return out;
}

export const handler = async (event: YandexEvent = {}): Promise<HttpResponse> => {
  const req: HttpRequest = {
    method: event.httpMethod ?? event.requestContext?.httpMethod ?? 'GET',
    path: event.path ?? event.url ?? '/',
    query: event.queryStringParameters ?? event.multiValueQueryStringParameters ?? {},
    headers: normalizeHeaders(event.headers),
    body: decodeBody(event),
  };
  return route(req);
};

export default handler;
