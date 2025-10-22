"use client";

import { useState } from 'react';
import Chat from '@/components/Chat';
import CardSwiper from '@/components/CardSwiper';
import ShareLink from '@/components/ShareLink';
import { ContentItem } from '@/lib/types';

export default function HomePage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [selected, setSelected] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);

  async function onQuerySubmit(query: string) {
    setLoading(true);
    setMessages((m) => [...m, { role: 'user', content: query }]);
    setMessages((m) => [...m, { role: 'assistant', content: 'Discovering content across sources…' }]);
    try {
      const res = await fetch('/api/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      if (!res.ok) throw new Error('Failed');
      const data = (await res.json()) as { items: ContentItem[] };
      setItems(data.items);
      setSelected([]);
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: `Found ${data.items.length} candidates. Swipe right to keep, left to skip.` }
      ]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: 'Something went wrong. Try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  function handleAccept(item: ContentItem) {
    setSelected((s) => (s.find((x) => x.id === item.id) ? s : [...s, item]));
  }
  function handleReject(_item: ContentItem) {}

  return (
    <div className="stack">
      <Chat onSubmit={onQuerySubmit} messages={messages} loading={loading} />
      {items.length > 0 && (
        <div className="card">
          <CardSwiper items={items} onAccept={handleAccept} onReject={handleReject} />
          <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}>
            <div className="chips">
              {selected.map((s) => (
                <span className="chip" key={s.id}>{s.source}</span>
              ))}
            </div>
            <ShareLink items={selected} />
          </div>
        </div>
      )}
    </div>
  );
}
