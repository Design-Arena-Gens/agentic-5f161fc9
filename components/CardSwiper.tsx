"use client";
import { useRef, useState } from 'react';
import type { ContentItem } from '@/lib/types';

export default function CardSwiper({ items, onAccept, onReject }: { items: ContentItem[]; onAccept: (i: ContentItem) => void; onReject: (i: ContentItem) => void; }) {
  const [idx, setIdx] = useState(0);
  const pos = useRef({ x: 0, y: 0 });
  const [drag, setDrag] = useState({ x: 0, y: 0, rotating: 0 });

  const current = items[idx];
  const remaining = items.length - idx - 1;

  function commit(direction: 'left' | 'right') {
    const item = items[idx];
    if (!item) return;
    if (direction === 'right') onAccept(item);
    else onReject(item);
    setIdx((i) => i + 1);
    setDrag({ x: 0, y: 0, rotating: 0 });
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    (e.target as Element).setPointerCapture(e.pointerId);
    pos.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.buttons === 0) return;
    const dx = e.clientX - pos.current.x;
    const dy = e.clientY - pos.current.y;
    const rot = dx / 20;
    setDrag({ x: dx, y: dy, rotating: rot });
  }
  function onPointerUp() {
    if (Math.abs(drag.x) > 120) commit(drag.x > 0 ? 'right' : 'left');
    else setDrag({ x: 0, y: 0, rotating: 0 });
  }

  if (!current) return <div className="stack" style={{ textAlign: 'center', padding: 20 }}>No more cards.</div>;

  return (
    <div className="swiper">
      <div className="swiper-deck">
        {items.slice(idx, idx + 3).map((item, i) => {
          const isTop = i === 0;
          const translate = isTop ? `translate(${drag.x}px, ${drag.y}px)` : `translate(0, ${i * 8}px)`;
          const rotate = isTop ? `rotate(${drag.rotating}deg)` : 'rotate(0deg)';
          const scale = isTop ? 'scale(1)' : `scale(${1 - i * 0.03})`;
          const opacity = isTop ? 1 : 0.9;
          return (
            <div
              className="swipe-card card"
              key={item.id}
              style={{ transform: `${translate} ${rotate} ${scale}`, opacity, zIndex: 100 - i }}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? onPointerUp : undefined}
            >
              <div className="stack" style={{ height: '100%' }}>
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'start' }}>
                  <div className="chips">
                    <span className="chip">{item.source}</span>
                    {item.tags.slice(0, 3).map((t) => (
                      <span className="chip" key={t}>{t}</span>
                    ))}
                  </div>
                  <span style={{ color: '#64748b' }}>{remaining} more</span>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{item.title}</div>
                <p style={{ margin: 0, color: '#334155', lineHeight: 1.5 }}>{item.excerpt}</p>
                <a href={item.url} target="_blank" rel="noreferrer" className="button secondary" style={{ width: 'fit-content' }}>Open</a>
              </div>
            </div>
          );
        })}
      </div>
      <div className="swipe-actions">
        <button className="button ghost" onClick={() => commit('left')}>Skip</button>
        <button className="button" onClick={() => commit('right')}>Keep</button>
      </div>
    </div>
  );
}
