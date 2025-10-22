import { decodeSelection } from '@/lib/encode';
import type { ContentItem } from '@/lib/types';

export default function SharePage({ params }: { params: { data: string } }) {
  const items = decodeSelection(params.data) as ContentItem[];
  return (
    <div className="stack">
      <div className="card" style={{ background: '#0ea5e9', color: 'white' }}>
        <h2 style={{ margin: 0 }}>Curated Picks</h2>
        <p style={{ marginTop: 6 }}>A shareable deck of discoveries</p>
      </div>
      <div className="stack">
        {items.map((item) => (
          <div className="card" key={item.id}>
            <div className="chips">
              <span className="chip">{item.source}</span>
              {item.tags.slice(0, 3).map((t) => (
                <span className="chip" key={t}>{t}</span>
              ))}
            </div>
            <h3 style={{ marginBottom: 8 }}>{item.title}</h3>
            <p style={{ marginTop: 0 }}>{item.excerpt}</p>
            <a href={item.url} target="_blank" rel="noreferrer" className="button secondary">Open</a>
          </div>
        ))}
      </div>
    </div>
  );
}
