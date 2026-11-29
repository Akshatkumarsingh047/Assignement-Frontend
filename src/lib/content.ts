import type { ContentItem } from '@/types/content';

/** Interleaves several lists round-robin so the unified feed mixes content types. */
export function interleave<T>(...lists: T[][]): T[] {
  const result: T[] = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  for (let i = 0; i < longest; i += 1) {
    for (const list of lists) {
      if (i < list.length) result.push(list[i]);
    }
  }
  return result;
}

/** Removes repeated ids, keeping the first occurrence. */
export function uniqueById(items: ContentItem[]): ContentItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

/**
 * Applies the user's saved order. Items the user has arranged come first, in that order;
 * anything new (for example the next page) keeps its natural order after them.
 */
export function applyOrder(items: ContentItem[], order: string[]): ContentItem[] {
  if (order.length === 0) return items;
  const rank = new Map(order.map((id, index) => [id, index]));
  const arranged = items
    .filter((item) => rank.has(item.id))
    .sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  return [...arranged, ...items.filter((item) => !rank.has(item.id))];
}

/** Returns a copy of `list` with the element at `from` moved to `to`. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Only allows absolute http(s) links, which blocks `javascript:` and `data:` URLs. */
export function safeUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/** Case-insensitive match where every word of the query must appear somewhere in the item. */
export function matchesQuery(item: ContentItem, query: string): boolean {
  const haystack = [item.title, item.description, item.source, item.category, ...(item.hashtags ?? [])]
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word.replace(/^#/, '')));
}

/** Normalises user input into a bare lowercase hashtag, or null if nothing usable is left. */
export function normalizeHashtag(input: string): string | null {
  const tag = input.trim().toLowerCase().replace(/[^\p{L}\p{N}_]/gu, '').slice(0, 30);
  return tag.length > 0 ? tag : null;
}
