import { useCallback, useEffect, useState } from 'react';
import type { Item, ItemKind } from '../types';
import { api } from '../api';
import { QuickCapture } from './QuickCapture';
import { ItemList } from './ItemList';

const FILTERS: { id: ItemKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'task', label: 'Tasks' },
  { id: 'note', label: 'Notes' },
  { id: 'idea', label: 'Ideas' },
];

export function Inbox() {
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState<ItemKind | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { items } = await api.items(filter === 'all' ? {} : { kind: filter });
      setItems(items);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Inbox</h1>
          <div className="page-sub">Memory. Everything you capture lives here.</div>
        </div>
      </header>

      <section className="card">
        <h2 className="card-title">Capture</h2>
        <QuickCapture onCaptured={load} />
      </section>

      <section className="card">
        <div className="row-between" style={{ marginBottom: 14 }}>
          <h2 className="card-title" style={{ margin: 0 }}>
            Memory ({items.length})
          </h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`btn ${filter === f.id ? 'btn-primary' : ''}`}
                onClick={() => setFilter(f.id)}
                style={{ padding: '6px 14px', fontSize: 13 }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        {error && <div className="error-banner">{error}</div>}
        {loading ? (
          <div className="empty">Loading…</div>
        ) : (
          <ItemList items={items} emptyHint="Nothing here yet." />
        )}
      </section>
    </>
  );
}
