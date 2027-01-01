import { describe, expect, it } from 'vitest';
import { guideContent } from './content.testing.ts';
import { closeMatches, foreignNote, search } from './search.ts';

const content = guideContent();
const top = (query: string) => search(content, query, undefined, 8).hits[0];

describe('search', () => {
  it('puts an exact symbol first', () => {
    expect(top('withSorting')).toMatchObject({ kind: 'api', id: 'withSorting' });
    expect(top('how to use createTable')).toMatchObject({ kind: 'api', id: 'createTable' });
  });

  it('finds a guide page from a task', () => {
    expect(search(content, 'select all checkbox', 'doc', 3).hits[0]?.id).toBe('selection');
  });

  it.each(['useReactTable', 'getCoreRowModel', 'columnDefs'])(
    'leads %s to the mistakes page',
    (name) => {
      const { hits, foreign } = search(content, name, undefined, 8);

      expect(hits[0]).toMatchObject({ kind: 'doc', id: 'mistakes' });
      expect(foreign).toHaveLength(1);
    },
  );

  it.each(['pagination', 'virtualization', 'columnResizing'])('says %s is not provided', (name) => {
    expect(search(content, name, undefined, 8).foreign.map(foreignNote)).toEqual([
      expect.stringContaining('not provided'),
    ]);
  });

  it('honours kind and limit', () => {
    const { hits } = search(content, 'sorting', 'example', 1);

    expect(hits).toEqual([expect.objectContaining({ kind: 'example', id: 'sorting' })]);
  });

  it('returns nothing for an unrelated query', () => {
    expect(search(content, 'zzzz', undefined, 8).hits).toEqual([]);
  });

  it.each(['ng-signal-table', 'ng-signal-table-mcp'])('ignores %s in a query', (name) => {
    expect(search(content, `how do I use ${name}`, undefined, 8).hits).toEqual([]);
    expect(search(content, `${name} expand details`, undefined, 8).hits).toEqual(
      search(content, 'expand details', undefined, 8).hits,
    );
  });

  it('suggests at most five close names', () => {
    const matches = closeMatches('withSortin', content.symbols.keys());

    expect(matches[0]).toBe('withSorting');
    expect(matches.length).toBeLessThanOrEqual(5);
  });
});
