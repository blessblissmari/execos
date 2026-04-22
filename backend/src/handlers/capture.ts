import type { CaptureRequest, Item, ItemKind, HttpResponse } from '../types';
import { getStore, generateId } from '../store';
import { json } from '../http';

function normalizeKind(k: unknown): ItemKind {
  const v = String(k ?? 'task').toLowerCase();
  if (v === 'note' || v === 'idea') return v;
  return 'task';
}

export async function handleCapture(body: unknown): Promise<HttpResponse> {
  const req = (body ?? {}) as CaptureRequest;
  if (!req.content || typeof req.content !== 'string' || !req.content.trim()) {
    return json(400, { error: 'content is required' });
  }
  const item: Item = {
    id: generateId(),
    kind: normalizeKind(req.kind),
    content: req.content.trim(),
    tags: Array.isArray(req.tags) ? req.tags.filter((t) => typeof t === 'string') : [],
    createdAt: new Date().toISOString(),
    source: typeof req.source === 'string' ? req.source : 'web',
  };
  const saved = await getStore().add(item);
  return json(200, { item: saved });
}
