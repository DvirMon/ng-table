import { describe, expect, it } from 'vitest';

import { nextGridTarget, nextTreegridTarget } from './keyboard-nav';
import type {
  GridCell,
  GridNavOptions,
  NavKey,
  TreegridNavOrder,
  TreegridTarget,
} from './keyboard-nav.types';

// Rows: a (group) > a1, a2 (data) ; g2 (group) ; b (data)
const order: TreegridNavOrder = {
  rowIds: ['a', 'a1', 'a2', 'g2', 'b'],
  rowDepths: [0, 1, 1, 0, 0],
  columnIds: ['name', 'age', 'city'],
  groupRowIds: new Set(['a', 'g2']),
};
const noMemory: GridNavOptions = { isRtl: false, pageSize: 2 };
const withMemory: GridNavOptions = { isRtl: false, pageSize: 2, rememberedColumnId: 'age' };

function press(key: string, modifiers: Partial<NavKey> = {}): NavKey {
  return { key, ctrlKey: false, ...modifiers };
}

function group(rowId: string): TreegridTarget {
  return { area: 'group', rowId };
}

function row(rowId: string): TreegridTarget {
  return { area: 'body', rowId, columnId: null };
}

function body(rowId: string, columnId: string): TreegridTarget {
  return { area: 'body', rowId, columnId };
}

describe('nextTreegridTarget from a group header', () => {
  it.each([
    ['ArrowDown', group('a'), row('a1')],
    ['ArrowUp', group('g2'), row('a2')],
    ['PageDown', group('a'), row('a2')],
    ['PageUp', group('g2'), row('a1')],
  ])('%s lands on a row target when no column is remembered', (key, current, expected) => {
    expect(nextTreegridTarget(order, current, press(key), noMemory)).toEqual(expected);
  });

  it('pages past a group header onto data rows', () => {
    expect(nextTreegridTarget(order, group('g2'), press('PageDown'), noMemory)).toEqual(row('b'));
    expect(nextTreegridTarget(order, group('a'), press('PageDown'), noMemory)).toEqual(row('a2'));
    expect(nextTreegridTarget(order, row('a2'), press('ArrowDown'), noMemory)).toEqual(group('g2'));
  });

  it('restores the remembered column when one exists', () => {
    expect(nextTreegridTarget(order, group('a'), press('ArrowDown'), withMemory)).toEqual(
      body('a1', 'age'),
    );
  });

  it('goes to the header on ArrowUp from the first group', () => {
    expect(nextTreegridTarget(order, group('a'), press('ArrowUp'), noMemory)).toEqual({
      area: 'header',
      columnId: 'name',
    });
  });

  it('keeps horizontal keys on the group header', () => {
    expect(nextTreegridTarget(order, group('a'), press('ArrowRight'), noMemory)).toEqual(
      group('a'),
    );
  });

  it.each([
    ['Ctrl+End', press('End', { ctrlKey: true }), row('b')],
    ['Ctrl+Home', press('Home', { ctrlKey: true }), group('a')],
  ])('%s lands on a row stop, not a cell', (_label, event, expected) => {
    expect(nextTreegridTarget(order, group('g2'), event, withMemory)).toEqual(expected);
  });

  it('returns null for a group not in the order', () => {
    expect(nextTreegridTarget(order, group('zz'), press('ArrowDown'), noMemory)).toBeNull();
  });
});

describe('nextTreegridTarget onto a group header', () => {
  it.each([
    ['ArrowDown from a row', row('a'), 'ArrowDown', row('a1')],
    ['ArrowUp from the row after', row('a1'), 'ArrowUp', group('a')],
    ['ArrowLeft to a group parent', row('a1'), 'ArrowLeft', group('a')],
    ['Home to the first group', row('b'), 'Home', group('a')],
  ])('%s', (_label, current, key, expected) => {
    expect(nextTreegridTarget(order, current, press(key), noMemory)).toEqual(expected);
  });

  it('moves from a header cell to a leading group header on ArrowDown', () => {
    expect(
      nextTreegridTarget(order, { area: 'header', columnId: 'age' }, press('ArrowDown'), noMemory),
    ).toEqual(group('a'));
  });
});

describe('grid navigation from a group header is unchanged', () => {
  const gridOptions = withMemory;

  it('ArrowDown lands on the remembered-column cell', () => {
    const next: GridCell | null = nextGridTarget(
      order,
      { area: 'group', rowId: 'a' },
      press('ArrowDown'),
      gridOptions,
    );
    expect(next).toEqual(body('a1', 'age'));
  });

  it('ArrowDown with no remembered column lands on the first column cell', () => {
    expect(
      nextGridTarget(order, { area: 'group', rowId: 'a' }, press('ArrowDown'), noMemory),
    ).toEqual(body('a1', 'name'));
  });

  it('Ctrl+End from a header still lands on the last cell', () => {
    expect(
      nextGridTarget(
        order,
        { area: 'header', columnId: 'age' },
        press('End', { ctrlKey: true }),
        noMemory,
      ),
    ).toEqual(body('b', 'city'));
  });
});
