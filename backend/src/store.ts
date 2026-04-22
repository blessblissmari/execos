import type { Item } from './types';

/**
 * Per-user in-memory item store.
 *
 * Yandex Cloud Functions reuse the Node process between invocations on a
 * warm container, so this acts as a best-effort cache. Cold starts lose data.
 * For durable storage, back this with Yandex Object Storage (S3) or YDB.
 */
export interface ItemStore {
  list(userId: string): Promise<Item[]>;
  add(item: Item): Promise<Item>;
  remove(userId: string, id: string): Promise<boolean>;
}

export class MemoryStore implements ItemStore {
  private items: Item[] = [];

  async list(userId: string): Promise<Item[]> {
    return this.items
      .filter((i) => i.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  async add(item: Item): Promise<Item> {
    this.items.unshift(item);
    return item;
  }

  async remove(userId: string, id: string): Promise<boolean> {
    const before = this.items.length;
    this.items = this.items.filter((i) => !(i.id === id && i.userId === userId));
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
