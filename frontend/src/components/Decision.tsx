import { useState } from 'react';
import type { DecideResponse } from '../types';
import { api } from '../api';

export function Decision() {
  const [decision, setDecision] = useState('');
  const [context, setContext] = useState('');
  const [options, setOptions] = useState('');
  const [result, setResult] = useState<DecideResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!decision.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const opts = options
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const out = await api.decide(decision.trim(), context.trim() || undefined, opts.length ? opts : undefined);
      setResult(out);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1 className="page-title">Decide</h1>
          <div className="page-sub">Describe the decision — get pros, cons, risks, and a recommendation.</div>
        </div>
      </header>

      <section className="card">
        <form onSubmit={submit} className="stack">
          <div>
            <label className="card-title">Decision</label>
            <textarea
              className="textarea"
              placeholder="e.g. Should I raise a seed round now or bootstrap for 6 more months?"
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
            />
          </div>
          <div>
            <label className="card-title">Context (optional)</label>
            <textarea
              className="textarea"
              placeholder="Relevant background, constraints, stakes…"
              value={context}
              onChange={(e) => setContext(e.target.value)}
            />
          </div>
          <div>
            <label className="card-title">Options (optional, one per line)</label>
            <textarea
              className="textarea"
              placeholder={'Raise now\nBootstrap 6 more months\nRaise a smaller angel round'}
              value={options}
              onChange={(e) => setOptions(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary" disabled={loading || !decision.trim()}>
              {loading ? 'Analyzing…' : 'Analyze with YandexGPT'}
            </button>
          </div>
          {error && <div className="error-banner">{error}</div>}
        </form>
      </section>

      {result && (
        <section className="card">
          <h2 className="card-title">Result</h2>
          <div className="row-between">
            <div style={{ fontSize: 15, fontWeight: 600 }}>{result.decision}</div>
            <span className={`badge-conf ${result.confidence}`}>{result.confidence} confidence</span>
          </div>

          <div className="grid-2" style={{ marginTop: 16 }}>
            <div>
              <div className="ai-section-title">Pros</div>
              <ul className="bullet-list">
                {result.pros.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="ai-section-title">Cons</div>
              <ul className="bullet-list">
                {result.cons.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="ai-section-title">Risks</div>
          <ul className="bullet-list">
            {result.risks.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>

          <div className="divider" />
          <div className="ai-section-title">Recommended action</div>
          <div style={{ fontSize: 15, lineHeight: 1.55 }}>{result.recommendation}</div>
        </section>
      )}
    </>
  );
}
