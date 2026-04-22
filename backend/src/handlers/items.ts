import type { AuthSession, HttpRequest, HttpResponse } from '../types';
import { getStore } from '../store';
import { json } from '../http';

export async function handleItems(req: HttpRequest, session: AuthSession): Promise<HttpResponse> {
  const all = await getStore().list(session.sub);
  const q = req.query ?? {};
  const kind = typeof q.kind === 'string' ? q.kind : undefined;
  const tag = typeof q.tag === 'string' ? q.tag : undefined;
  const limit = typeof q.limit === 'string' ? parseInt(q.limit, 10) : undefined;

  let items = all;
  if (kind) items = items.filter((i) => i.kind === kind);
  if (tag) items = items.filter((i) => i.tags.includes(tag));
  if (typeof limit === 'number' && !Number.isNaN(limit)) items = items.slice(0, limit);

  return json(200, { items, total: items.length });
}
