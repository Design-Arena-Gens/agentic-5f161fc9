"use client";
import { useState } from 'react';

export default function Chat({ onSubmit, messages, loading }: { onSubmit: (q: string) => void; messages: { role: 'user' | 'assistant'; content: string }[]; loading: boolean; }) {
  const [input, setInput] = useState('Suggest top AI tools for marketers');

  return (
    <div className="card chat">
      <div className="stack">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>{m.content}</div>
        ))}
      </div>
      <div className="row">
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe what you want discovered and curated…"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) onSubmit(input.trim());
          }}
        />
        <button className="button" onClick={() => input.trim() && onSubmit(input.trim())} disabled={loading}>
          {loading ? 'Searching…' : 'Discover'}
        </button>
      </div>
    </div>
  );
}
