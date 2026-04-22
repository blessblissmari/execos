import { useState } from 'react';
import type { ItemKind } from '../types';
import { api } from '../api';

interface Props {
  onCaptured?: () => void;
  compact?: boolean;
}

const KINDS: { id: ItemKind; label: string }[] = [
  { id: 'task', label: 'Task' },
  { id: 'note', label: 'Note' },
  { id: 'idea', label: 'Idea' },
];

export function QuickCapture({ onCaptured, compact }: Props) {
  const [content, setContent] = useState('');
  const [kind, setKind] = useState<ItemKind>('task');
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = content.trim();
    if (!text) return;
    setSaving(true);
    setError(null);
    try {
      const tags = tagInput
        .split(/[,\s]+/)
        .map((t) => t.replace(/^#/, '').trim())
        .filter(Boolean);
      await api.capture(text, kind, tags);
      setContent('');
      setTagInput('');
      onCaptured?.();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="stack">
      <textarea
        className="textarea"
        placeholder={compact ? 'Capture anything — task, note, idea…' : 'What\'s on your mind?'}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            void submit(e as unknown as React.FormEvent);
          }
        }}
      />
      <div className="field-row">
        <select
          className="select"
          value={kind}
          onChange={(e) => setKind(e.target.value as ItemKind)}
          style={{ flex: '0 0 140px' }}
        >
          {KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
            </option>
          ))}
        </select>
        <input
          className="input"
          placeholder="tags (comma-separated)"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={saving || !content.trim()}>
          {saving ? 'Saving…' : 'Capture'}
          <span className="kbd">⌘↵</span>
        </button>
      </div>
      {error && <div className="error-banner">{error}</div>}
    </form>
  );
}
