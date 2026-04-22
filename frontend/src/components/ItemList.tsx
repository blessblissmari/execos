import type { Item } from '../types';

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
}

export function ItemList({ items, emptyHint }: { items: Item[]; emptyHint?: string }) {
  if (items.length === 0) {
    return <div className="empty">{emptyHint ?? 'Nothing captured yet.'}</div>;
  }
  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.id} className="item">
          <span className="item-kind">{item.kind}</span>
          <div className="item-body">
            <div className="item-content">{item.content}</div>
            <div className="item-meta">
              <span>{formatTime(item.createdAt)}</span>
              {item.tags.map((t) => (
                <span key={t} className="item-tag">
                  #{t}
                </span>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
