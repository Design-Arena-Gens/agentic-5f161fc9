import { NextRequest, NextResponse } from 'next/server';
import { scoreItems } from '@/lib/score';
import type { ContentItem } from '@/lib/types';

async function fetchWikipedia(query: string): Promise<ContentItem[]> {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srsearch=${encodeURIComponent(query)}&srlimit=5`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  const data = await res.json();
  const items: ContentItem[] = (data?.query?.search || []).map((s: any) => ({
    id: `wiki_${s.pageid}`,
    title: s.title,
    url: `https://en.wikipedia.org/?curid=${s.pageid}`,
    excerpt: s.snippet.replace(/<[^>]+>/g, ''),
    source: 'Wikipedia',
    score: 0,
    tags: ['reference', 'encyclopedia']
  }));
  return items;
}

async function fetchHN(query: string): Promise<ContentItem[]> {
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=5`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  const data = await res.json();
  const items: ContentItem[] = (data?.hits || []).map((h: any) => ({
    id: `hn_${h.objectID}`,
    title: h.title || h.story_title || 'HN Story',
    url: h.url || h.story_url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    excerpt: h._highlightResult?.title?.value?.replace(/<[^>]+>/g, '') || h.title || 'Hacker News story',
    source: 'Hacker News',
    score: 0,
    tags: ['discussion', 'tech']
  }));
  return items;
}

async function fetchReddit(query: string): Promise<ContentItem[]> {
  const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&limit=5&type=link&sort=relevance`;
  const res = await fetch(url, { headers: { 'User-Agent': 'AgenticCurator/1.0' }, next: { revalidate: 300 } });
  const data = await res.json();
  const items: ContentItem[] = (data?.data?.children || []).map((c: any) => {
    const p = c.data;
    return {
      id: `rd_${p.id}`,
      title: p.title,
      url: `https://www.reddit.com${p.permalink}`,
      excerpt: p.selftext?.slice(0, 200) || p.title,
      source: 'Reddit',
      score: 0,
      tags: ['community', p.subreddit]
    } as ContentItem;
  });
  return items;
}

export async function POST(req: NextRequest) {
  const { query } = await req.json();
  if (!query || typeof query !== 'string') return NextResponse.json({ items: [] });

  const [wiki, hn, rd] = await Promise.allSettled([
    fetchWikipedia(query),
    fetchHN(query),
    fetchReddit(query)
  ]);

  const items = [
    ...(wiki.status === 'fulfilled' ? wiki.value : []),
    ...(hn.status === 'fulfilled' ? hn.value : []),
    ...(rd.status === 'fulfilled' ? rd.value : [])
  ];

  const scored = scoreItems(items, query).slice(0, 30);
  return NextResponse.json({ items: scored });
}
