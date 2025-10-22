"use client";
import { encodeSelection } from '@/lib/encode';
import type { ContentItem } from '@/lib/types';
import Link from 'next/link';

export default function ShareLink({ items }: { items: ContentItem[] }) {
  const disabled = items.length === 0;
  const encoded = encodeSelection(items);
  const href = { pathname: '/s/[data]', query: { data: encoded } } as const;
  if (disabled) {
    return <span className="button secondary">Select to share</span>;
  }
  return (
    <Link href={href} className="button" prefetch={false}>
      {`Share ${items.length}`}
    </Link>
  );
}
