import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Inbox } from './components/Inbox';
import { Decision } from './components/Decision';
import { DailyPlan } from './components/DailyPlan';

export type View = 'dashboard' | 'inbox' | 'decision' | 'daily';

export default function App() {
  const [view, setView] = useState<View>('dashboard');

  return (
    <div className="app">
      <Sidebar current={view} onChange={setView} />
      <main className="main">
        {view === 'dashboard' && <Dashboard />}
        {view === 'inbox' && <Inbox />}
        {view === 'decision' && <Decision />}
        {view === 'daily' && <DailyPlan />}
      </main>
    </div>
  );
}
