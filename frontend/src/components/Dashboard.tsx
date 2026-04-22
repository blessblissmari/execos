import { useCallback, useEffect, useState } from 'react';
import type { Item, PlanResponse } from '../types';
import { api } from '../api';
import { QuickCapture } from './QuickCapture';
import { ItemList } from './ItemList';
import { NextActions } from './NextActions';

export function Dashboard() {
  const [items, setItems] = useState<Item[]>([]);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [loadingItems, setLoadingItems] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const { items } = await api.items({ limit: 10 });
      setItems(items);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  async function generatePlan() {
    setGenerating(true);
    setError(null);
    try {
      const p = await api.plan('today');
      setPlan(p);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setGenerating(false);
    }
  }

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Today</h1>
          <div className="page-sub">{today}</div>
        </div>
        <button
          className="btn btn-primary"
          onClick={generatePlan}
          disabled={generating || items.length === 0}
        >
          {generating ? 'Thinking…' : 'Generate AI plan'}
        </button>
      </header>

      <div className="grid-2">
        <div className="stack">
          <section className="card">
            <h2 className="card-title">Capture</h2>
            <QuickCapture onCaptured={loadItems} />
          </section>

          <section className="card">
            <h2 className="card-title">Recent</h2>
            {loadingItems ? (
              <div className="empty">
                <span className="skeleton" />
              </div>
            ) : (
              <ItemList items={items.slice(0, 6)} emptyHint="Capture something to get started." />
            )}
          </section>
        </div>

        <section className="card">
          <h2 className="card-title">AI Suggestions</h2>
          {error && <div className="error-banner">{error}</div>}
          {!plan && !generating && (
            <div className="empty">
              Click <b>Generate AI plan</b> to get your next actions based on everything you\'ve captured.
            </div>
          )}
          {generating && (
            <div className="empty">Reasoning over your items with YandexGPT-pro…</div>
          )}
          {plan && <NextActions plan={plan} />}
        </section>
      </div>
    </>
  );
}
