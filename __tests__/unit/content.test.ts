import { applyOrder, interleave, matchesQuery, moveItem, normalizeHashtag, safeUrl, uniqueById } from '@/lib/content';
import { makeItem } from '../utils';

const items = ['a', 'b', 'c'].map((id) => makeItem({ id }));
const ids = (list: { id: string }[]) => list.map((i) => i.id);

describe('content helpers', () => {
  it('interleaves lists of unequal length', () => {
    expect(interleave([1, 4, 6], [2, 5], [3])).toEqual([1, 2, 3, 4, 5, 6]);
    expect(interleave()).toEqual([]);
  });

  it('removes duplicate ids', () => {
    expect(ids(uniqueById([...items, items[0]]))).toEqual(['a', 'b', 'c']);
  });

  it('applies a saved order, ignoring unknown ids and keeping new items last', () => {
    expect(ids(applyOrder(items, ['c', 'gone', 'a']))).toEqual(['c', 'a', 'b']);
    expect(applyOrder(items, [])).toBe(items);
  });

  it('moves items and ignores out-of-range moves', () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    const list = [1, 2];
    expect(moveItem(list, 0, 5)).toBe(list);
    expect(moveItem(list, -1, 0)).toBe(list);
  });

  it.each(['javascript:alert(1)', 'data:text/html,x', '/relative', '', null, 42])('rejects unsafe url %p', (value) => {
    expect(safeUrl(value)).toBeUndefined();
  });

  it('accepts http and https urls', () => {
    expect(safeUrl('https://example.com/a')).toBe('https://example.com/a');
    expect(safeUrl('http://example.com')).toBe('http://example.com/');
  });

  it('requires every search word to match', () => {
    const item = makeItem({ title: 'Solar roofs', hashtags: ['energy'] });
    expect(matchesQuery(item, 'SOLAR #energy')).toBe(true);
    expect(matchesQuery(item, 'solar wind')).toBe(false);
  });

  it('normalises hashtags, including non-Latin ones', () => {
    expect(normalizeHashtag('  #Web-Dev! ')).toBe('webdev');
    expect(normalizeHashtag('#क्रिकेट')).not.toBeNull();
    expect(normalizeHashtag('#!!')).toBeNull();
  });
});
