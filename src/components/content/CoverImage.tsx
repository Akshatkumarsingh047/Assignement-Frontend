'use client';

import { useState } from 'react';
import type { ContentItem } from '@/types/content';

/** Swaps in generated artwork if a remote image is missing or blocked. */
export function CoverImage({ item, className }: { item: ContentItem; className?: string }) {
  const [broken, setBroken] = useState(false);
  return (
    // Hosts are arbitrary news publishers, so next/image's allow-list does not fit here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={broken ? `/api/cover?category=${item.category}&type=${item.type}` : item.imageUrl}
      alt=""
      loading="lazy"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className={className}
    />
  );
}
