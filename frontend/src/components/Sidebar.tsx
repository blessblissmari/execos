import type { View } from '../App';

interface NavDef {
  id: View;
  label: string;
  icon: string;
}

const NAV: NavDef[] = [
  { id: 'dashboard', label: 'Today', icon: '◎' },
  { id: 'inbox', label: 'Inbox', icon: '⌗' },
  { id: 'daily', label: 'Daily Plan', icon: '◷' },
  { id: 'decision', label: 'Decide', icon: '◇' },
];

export function Sidebar({ current, onChange }: { current: View; onChange: (v: View) => void }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-logo" />
        <div>
          <div className="sidebar-brand-name">ExecOS</div>
          <div className="sidebar-brand-tag">Operating System for Humans</div>
        </div>
      </div>
      {NAV.map((n) => (
        <button
          key={n.id}
          className={`nav-item ${current === n.id ? 'active' : ''}`}
          onClick={() => onChange(n.id)}
        >
          <span className="nav-icon">{n.icon}</span>
          {n.label}
        </button>
      ))}
      <div className="sidebar-footer">
        Powered by YandexGPT.
        <br />
        All AI runs server-side.
      </div>
    </aside>
  );
}
