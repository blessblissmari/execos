import type { Item } from './types';

/**
 * Simple in-memory item store.
 *
 * Yandex Cloud Functions reuse the Node process between invocations on a
 * warm container, so this acts as a best-effort cache. For durable storage,
 * back this with Yandex Object Storage (S3) or YDB — see `S3Store` below.
 */
export interface ItemStore {
  list(): Promise<Item[]>;
  add(item: Item): Promise<Item>;
  remove(id: string): Promise<boolean>;
}

export class MemoryStore implements ItemStore {
  private items: Item[] = [];

  async list(): Promise<Item[]> {
    return [...this.items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  async add(item: Item): Promise<Item> {
    this.items.unshift(item);
    return item;
  }

  async remove(id: string): Promise<boolean> {
    const before = this.items.length;
    this.items = this.items.filter((i) => i.id !== id);
    return this.items.length < before;
  }
}

let singleton: ItemStore | null = null;
export function getStore(): ItemStore {
  if (!singleton) singleton = new MemoryStore();
  return singleton;
}

export function generateId(): string {
  return `itm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
