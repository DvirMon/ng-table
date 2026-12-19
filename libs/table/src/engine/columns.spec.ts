import { signal } from '@angular/core';
import { describe, expect, it } from 'vitest';
import type { ColumnMetaKey } from '../columns-schema/types';
import { getNgDevMode, setNgDevMode } from '../ng-dev-mode.testing';
import {
  applyColumnOrder,
  foldColumnRules,
  resolveColumnDefs,
  selectRenderColumns,
  HIDDEN,
  setColumnHidden,
  toggleColumnHidden,
  type ColumnRuleEntry,
} from './columns';

interface Person {
  id: number;
  name: string;
}

describe('resolveColumnDefs', () => {
  it('fills every optional field from the id and index', () => {
    const [column] = resolveColumnDefs<Person>([{ id: 'name' }], 'createTable');

    expect(column.hidden).toBe(false);
    expect(column.order).toBe(0);
    expect(column.label).toBe('name');
    expect(column.accessor({ id: 1, name: 'Ann' })).toBe('Ann');
  });

  it('defaults order to the array index', () => {
    const columns = resolveColumnDefs<Person>([{ id: 'id' }, { id: 'name' }], 'createTable');

    expect(columns.map((column) => column.order)).toEqual([0, 1]);
  });

  it('keeps explicitly provided values', () => {
    const [column] = resolveColumnDefs<Person>(
      [{ id: 'name', hidden: true, order: 7, label: 'Full name' }],
      'createTable',
    );

    expect(column).toMatchObject({ hidden: true, order: 7, label: 'Full name' });
  });

  it('throws with the exact D10 message when two columns share an id', () => {
    expect(() =>
      resolveColumnDefs<Person>([{ id: 'name' }, { id: 'name' }], 'createTable'),
    ).toThrow(
      '[createTable] Duplicate column id provided: "name" — ensure all column ids are unique.',
    );
  });

  it('still throws from the runtime write path when called with the setColumns label', () => {
    // `setColumns` (`mutations/update-columns.ts`) calls `resolveColumnDefs(defs, 'setColumns')`
    // directly — this is that same call, proving the duplicate-id check still guards the
    // runtime write path, not just `createColumns()`'s construction-time check.
    expect(() => resolveColumnDefs<Person>([{ id: 'name' }, { id: 'name' }], 'setColumns')).toThrow(
      '[setColumns] Duplicate column id provided: "name" — ensure all column ids are unique.',
    );
  });

  it('does not throw for two distinct ids sharing the same accessor function reference', () => {
    const sharedAccessor = (row: Person): unknown => row.name;

    expect(() =>
      resolveColumnDefs<Person>(
        [
          { id: 'name', accessor: sharedAccessor },
          { id: 'fullName', accessor: sharedAccessor },
        ],
        'createTable',
      ),
    ).not.toThrow();
  });

  it('does not throw for a list with no duplicates', () => {
    expect(() =>
      resolveColumnDefs<Person>([{ id: 'id' }, { id: 'name' }], 'createTable'),
    ).not.toThrow();
  });

  it('ngDevMode = false resolves duplicates last-wins without throwing, then restores', () => {
    const previous = getNgDevMode();
    try {
      setNgDevMode(false);

      let columns: ReturnType<typeof resolveColumnDefs<Person>> = [];
      expect(() => {
        columns = resolveColumnDefs<Person>(
          [
            { id: 'name', label: 'First label' },
            { id: 'name', label: 'Second label' },
          ],
          'createTable',
        );
      }).not.toThrow();

      expect(columns).toHaveLength(2);
      expect(columns[1].label).toBe('Second label');
      // Downstream consumers (e.g. `buildDataCells`) key by `column.id` into a plain object, so
      // the production path this case exercises resolves the collision last-wins.
      const byId = Object.fromEntries(columns.map((column) => [column.id, column]));
      expect(byId['name'].label).toBe('Second label');
    } finally {
      setNgDevMode(previous);
    }
  });
});

describe('applyColumnOrder', () => {
  const columns = resolveColumnDefs<Person>([{ id: 'id' }, { id: 'name' }], 'createTable');

  it('rewrites order from the id list', () => {
    const reordered = applyColumnOrder(columns, ['name', 'id']);

    expect(reordered.map((column) => [column.id, column.order])).toEqual([
      ['id', 1],
      ['name', 0],
    ]);
  });

  it('leaves columns absent from the id list at their current order', () => {
    const reordered = applyColumnOrder(columns, ['name']);

    expect(reordered.find((column) => column.id === 'id')?.order).toBe(0);
    expect(reordered.find((column) => column.id === 'name')?.order).toBe(0);
  });

  it('ignores unknown ids', () => {
    expect(applyColumnOrder(columns, ['nope'])).toEqual(columns);
  });
});

describe('column hidden', () => {
  const columns = resolveColumnDefs<Person>([{ id: 'id' }, { id: 'name' }], 'createTable');

  it('toggles only the named column', () => {
    const next = toggleColumnHidden(columns, 'name');

    expect(next.find((column) => column.id === 'name')?.hidden).toBe(true);
    expect(next.find((column) => column.id === 'id')?.hidden).toBe(false);
  });

  it('sets an explicit value', () => {
    const next = setColumnHidden(columns, 'name', true);

    expect(next.find((column) => column.id === 'name')?.hidden).toBe(true);
  });

  it('is a no-op for an unknown id', () => {
    expect(toggleColumnHidden(columns, 'nope')).toEqual(columns);
  });
});

describe('selectRenderColumns', () => {
  it('returns [] when every column is hidden', () => {
    const columns = resolveColumnDefs<Person>(
      [
        { id: 'id', hidden: true },
        { id: 'name', hidden: true },
      ],
      'createTable',
    );

    expect(selectRenderColumns(columns)).toEqual([]);
  });

  it('keeps declaration order for columns with equal order (stable sort)', () => {
    const columns = resolveColumnDefs<Person>(
      [
        { id: 'id', order: 0 },
        { id: 'name', order: 0 },
      ],
      'createTable',
    );

    expect(selectRenderColumns(columns).map((column) => column.id)).toEqual(['id', 'name']);
  });

  it('does not mutate the input array or its elements', () => {
    const columns = resolveColumnDefs<Person>(
      [
        { id: 'id', order: 1 },
        { id: 'name', order: 0 },
      ],
      'createTable',
    );
    const snapshot = [...columns];
    const elements = columns.slice();

    selectRenderColumns(columns);

    expect(columns).toEqual(snapshot);
    columns.forEach((column, index) => {
      expect(column).toBe(elements[index]);
    });
  });
});

describe('foldColumnRules', () => {
  const columns = resolveColumnDefs<Person>([{ id: 'id' }, { id: 'name' }], 'createTable');

  function hiddenRule(columnId: string, value: boolean | undefined): ColumnRuleEntry<Person> {
    return { columnId, key: HIDDEN, result: signal(value).asReadonly() };
  }

  it('ORs multiple resolved rules on the same column', () => {
    const registry = [hiddenRule('name', false), hiddenRule('name', true)];

    const [, name] = foldColumnRules(columns, registry);

    expect(name.hidden).toBe(true);
  });

  it('lets resolved rules replace the base hidden flag when every rule says false', () => {
    const hiddenColumns = resolveColumnDefs<Person>(
      [{ id: 'id' }, { id: 'name', hidden: true }],
      'createTable',
    );
    const registry = [hiddenRule('name', false), hiddenRule('name', false)];

    const [, name] = foldColumnRules(hiddenColumns, registry);

    expect(name.hidden).toBe(false);
  });

  it('ignores a rule targeting a column id absent from the current columns', () => {
    const registry = [hiddenRule('missing', true)];

    expect(foldColumnRules(columns, registry)).toEqual(columns);
  });

  it('passes a column with no registered rules through untouched', () => {
    const registry = [hiddenRule('name', true)];

    const [id] = foldColumnRules(columns, registry);

    expect(id).toBe(columns[0]);
  });

  it('overrides the base hidden flag with a resolved rule result', () => {
    const registry = [hiddenRule('name', true)];

    const [, name] = foldColumnRules(columns, registry);

    expect(name.hidden).toBe(true);
  });

  it('leaves the base hidden flag when every rule in a group is unresolved', () => {
    const registry = [hiddenRule('name', undefined)];

    const [, name] = foldColumnRules(columns, registry);

    expect(name.hidden).toBe(columns[1].hidden);
    expect(name).toBe(columns[1]);
  });

  function metaRule(
    columnId: string,
    key: ColumnMetaKey<unknown>,
    value: unknown,
  ): ColumnRuleEntry<Person> {
    return { columnId, key, result: signal(value).asReadonly() };
  }

  it('attaches a resolved metadata entry onto the matching column', () => {
    const KEY = { kind: 'column-meta-key' as const };
    const registry = [metaRule('name', KEY, 'label-a')];

    const [, name] = foldColumnRules(columns, registry);

    expect(name.meta?.get(KEY)).toBe('label-a');
  });

  it('updates when the underlying signal changes', () => {
    const KEY = { kind: 'column-meta-key' as const };
    const value = signal('first');
    const registry: ColumnRuleEntry<Person>[] = [
      { columnId: 'name', key: KEY, result: value.asReadonly() },
    ];

    const [, before] = foldColumnRules(columns, registry);
    expect(before.meta?.get(KEY)).toBe('first');

    value.set('second');
    const [, after] = foldColumnRules(columns, registry);
    expect(after.meta?.get(KEY)).toBe('second');
  });

  it('leaves meta unset when the result is undefined', () => {
    const KEY = { kind: 'column-meta-key' as const };
    const registry = [metaRule('name', KEY, undefined)];

    const [, name] = foldColumnRules(columns, registry);

    expect(name.meta).toBeUndefined();
  });

  it('does not attach meta to an unrelated column', () => {
    const KEY = { kind: 'column-meta-key' as const };
    const registry = [metaRule('name', KEY, 'label-a')];

    const [id] = foldColumnRules(columns, registry);

    expect(id.meta).toBeUndefined();
  });

  it('folds hidden and meta entries for the same column together', () => {
    const KEY = { kind: 'column-meta-key' as const };
    const registry = [hiddenRule('name', true), metaRule('name', KEY, 'label-a')];

    const [, name] = foldColumnRules(columns, registry);

    expect(name.hidden).toBe(true);
    expect(name.meta?.get(KEY)).toBe('label-a');
  });
});
