import type { AuthSession, CaptureRequest, HttpRequest, HttpResponse, Item, ItemKind } from '../types';
import { getStore, generateId } from '../store';
import { json } from '../http';

function normalizeKind(k: unknown): ItemKind {
  const v = String(k ?? 'task').toLowerCase();
  if (v === 'note' || v === 'idea') return v;
  return 'task';
}

export async function handleCapture(req: HttpRequest, session: AuthSession): Promise<HttpResponse> {
  const body = (req.body ?? {}) as CaptureRequest;
  if (!body.content || typeof body.content !== 'string' || !body.content.trim()) {
    return json(400, { error: 'content is required' });
  }
  const item: Item = {
    id: generateId(),
    userId: session.sub,
    kind: normalizeKind(body.kind),
    content: body.content.trim(),
    tags: Array.isArray(body.tags) ? body.tags.filter((t) => typeof t === 'string') : [],
    createdAt: new Date().toISOString(),
    source: typeof body.source === 'string' ? body.source : 'web',
  };
  const saved = await getStore().add(item);
  return json(200, { item: saved });
}
