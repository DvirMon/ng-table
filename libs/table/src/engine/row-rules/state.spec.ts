import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createColumns } from '../../api/create-columns';
import type { AnyTableFeature, RenderRow, RowId, TableStore } from '../../api/types';
import { makeStatusRows, noData, type StatusMockRow } from '../../table.mock';
import { composeTable } from '../compose-table';
import type { TableEngineConfig } from '../types';
import { createRowMetaKey, HIDDEN, or } from './keys';
import type { RowRuleEntry } from './types';

type Row = StatusMockRow;

const columns = [...createColumns(noData<Row>(), (col) => [col('name')]).columns];

/**
 * A test feature contributing `entries` to the row rule slot. Casts the `Row`-typed entries
 * down to `AnyTableFeature`'s erased `RowOf<any>` (`unknown`) — the same static/dynamic seam
 * `compose-table.spec.ts`'s `asStages` crosses (ADR-0003).
 */
function rowRules(...entries: RowRuleEntry<Row>[]): AnyTableFeature {
  return () => ({ rowRules: entries as unknown as readonly RowRuleEntry<unknown>[] });
}

function compose(features: readonly AnyTableFeature[]): TableStore<Row> {
  const data = signal(makeStatusRows());
  const config: TableEngineConfig<Row> = { columns, trackBy: 'id', data };
  return TestBed.runInInjectionContext(() => composeTable(config, features));
}

/** Reads `renderRows()` fresh: a row object is rebuilt on every pass. */
function rowById(store: TableStore<Row>, id: RowId): RenderRow<Row> {
  const row = store.renderRows().find((candidate) => candidate.id === id);
  if (!row) {
    throw new Error(`row ${id} not rendered`);
  }
  return row;
}

function hiddenIds(store: TableStore<Row>): RowId[] {
  return store
    .renderRows()
    .filter((row) => row.hidden())
    .map((row) => row.id);
}

describe('row rule state', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults hidden to false and a key to its reducer identity when nothing contributes', () => {
    const FLAG = createRowMetaKey<boolean>(or());
    const store = compose([]);

    for (const row of store.renderRows()) {
      expect(row.hidden()).toBe(false);
      expect(row.meta(FLAG)()).toBe(false);
    }
  });

  it('marks only the matching row hidden and keeps it in renderRows', () => {
    const store = compose([rowRules({ key: HIDDEN, rule: (ctx) => ctx.value().id === 'r2' })]);

    expect(hiddenIds(store)).toEqual(['r2']);
    expect(store.renderRows().map((row) => row.id)).toEqual(['r1', 'r2', 'r3']);
  });

  it('merges several writers of one key with its reducer, independent of feature order', () => {
    const FLAG = createRowMetaKey<boolean>(or());
    const flagsR1 = rowRules({ key: FLAG, rule: (ctx) => ctx.value().id === 'r1' });
    const flagsR2 = rowRules({ key: FLAG, rule: (ctx) => ctx.value().id === 'r2' });
    const flaggedIds = (store: TableStore<Row>): RowId[] =>
      store
        .renderRows()
        .filter((row) => row.meta(FLAG)())
        .map((row) => row.id);

    expect(flaggedIds(compose([flagsR1, flagsR2]))).toEqual(['r1', 'r2']);
    expect(flaggedIds(compose([flagsR2, flagsR1]))).toEqual(['r1', 'r2']);
  });

  it('re-evaluates a kept row node when that row’s data changes', () => {
    const store = compose([
      rowRules({ key: HIDDEN, rule: (ctx) => ctx.value().status === 'idle' }),
    ]);

    expect(rowById(store, 'r1').hidden()).toBe(false);

    store.value.update((rows) =>
      rows.map((row) => (row.id === 'r1' ? { ...row, status: 'idle' } : row)),
    );

    expect(rowById(store, 'r1').hidden()).toBe(true);
  });

  it('refuses an attr name that clashes with a library attribute', () => {
    expect(() => createRowMetaKey<boolean>({ attr: 'hidden' })).toThrow(/hidden/);
    expect(() => createRowMetaKey<string>({ attr: 'row-kind' })).toThrow(/row-kind/);
    expect(() => createRowMetaKey<number>({ attr: 'depth' })).toThrow(/depth/);
  });

  it('lists the keys that opted in to an attr, once each', () => {
    const BADGE = createRowMetaKey<string>({ attr: 'badge' });
    const NOTE = createRowMetaKey<string>();
    const store = compose([
      rowRules({ key: BADGE, rule: () => 'a' }, { key: NOTE, rule: () => 'n' }),
    ]);

    expect(store.rowAttrKeys).toEqual([BADGE]);
  });

  it('refuses two keys that share one attr on a table, naming the attr', () => {
    const FIRST = createRowMetaKey<string>({ attr: 'badge' });
    const SECOND = createRowMetaKey<string>({ attr: 'badge' });

    expect(() =>
      compose([
        rowRules({ key: FIRST, rule: () => 'a' }),
        rowRules({ key: SECOND, rule: () => 'b' }),
      ]),
    ).toThrow(/badge/);
  });

  it('degrades a throwing rule to the default and reports it', () => {
    const report = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function hideR2OrThrow(ctx: { value: () => Row }): boolean {
      if (ctx.value().id === 'r2') {
        throw new Error('bad record');
      }
      return false;
    }
    const store = compose([rowRules({ key: HIDDEN, rule: hideR2OrThrow })]);

    expect(() => store.renderRows()).not.toThrow();
    expect(() => rowById(store, 'r2').hidden()).not.toThrow();
    expect(rowById(store, 'r2').hidden()).toBe(false);
    expect(rowById(store, 'r1').hidden()).toBe(false);
    expect(report).toHaveBeenCalledWith(expect.stringContaining('hideR2OrThrow'));
  });
});
