import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, vi } from 'vitest';
import { metadata, hidden } from '../..';
import { createRowMetaKey } from '../../engine/row-rules/keys';
import { makeStatusRows, noData, type StatusMockRow } from '../../table.mock';
import { createColumns } from '../create-columns';
import { createTable } from '../create-table';
import type { RenderRow, RowId } from '../types';
import { withRowSchema } from './with-row-schema';

function inContext<T>(build: () => T): T {
  return TestBed.runInInjectionContext(build);
}

function makeColumns() {
  return createColumns(noData<StatusMockRow>(), (col) => [col('name'), col('status')]);
}

function hiddenIds(rows: readonly RenderRow<StatusMockRow>[]): RowId[] {
  return rows.filter((row) => row.hidden()).map((row) => row.id);
}

describe('withRowSchema', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('marks rows whose when returns true and keeps them in rows()', () => {
    const store = inContext(() =>
      createTable(
        signal(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          hidden(p, { when: ({ value }) => value().status === 'idle' });
        }),
      ),
    );

    expect(store.rows().map((row) => row.id)).toEqual(['r1', 'r2', 'r3']);
    expect(hiddenIds(store.renderRows())).toEqual(['r2', 'r3']);
  });

  it('combines several hidden rules with OR', () => {
    const store = inContext(() =>
      createTable(
        signal(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          hidden(p, { when: ({ value }) => value().status === 'idle' });
          hidden(p, { when: ({ value }) => value().name === 'Ann' });
        }),
      ),
    );

    expect(hiddenIds(store.renderRows())).toEqual(['r1', 'r2', 'r3']);
  });

  it('re-evaluates hidden when a signal read in when changes', () => {
    const showIdle = signal(false);
    const store = inContext(() =>
      createTable(
        signal(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          hidden(p, { when: ({ value }) => value().status === 'idle' && !showIdle() });
        }),
      ),
    );
    const r2 = () => store.renderRows().find((row) => row.id === 'r2')!;

    expect(r2().hidden()).toBe(true);
    showIdle.set(true);
    expect(r2().hidden()).toBe(false);
  });

  it('re-evaluates hidden when a row with the same id gets new data', () => {
    const data = signal(makeStatusRows());
    const store = inContext(() =>
      createTable(
        data,
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          hidden(p, { when: ({ value }) => value().status === 'idle' });
        }),
      ),
    );
    const r1 = () => store.renderRows().find((row) => row.id === 'r1')!;

    expect(r1().hidden()).toBe(false);
    const [first, ...rest] = data();
    data.set([{ ...first, status: 'idle' }, ...rest]);
    expect(r1().hidden()).toBe(true);
  });

  it('exposes a metadata value per row through row.meta(key)', () => {
    const TIER = createRowMetaKey<string>();
    const store = inContext(() =>
      createTable(
        signal(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          metadata(p, TIER, (ctx) => ctx.value().status);
        }),
      ),
    );
    const rows = store.renderRows();

    expect(rows.find((row) => row.id === 'r1')!.meta(TIER)()).toBe('active');
    expect(rows.find((row) => row.id === 'r2')!.meta(TIER)()).toBe('idle');
  });

  it('treats a throwing hidden rule as not hidden and reports it', () => {
    const report = vi.spyOn(console, 'error').mockImplementation(() => {});
    const store = inContext(() =>
      createTable(
        signal(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          hidden(p, {
            when: ({ value }) => {
              if (value().id === 'r2') {
                throw new Error('boom');
              }
              return value().status === 'idle';
            },
          });
        }),
      ),
    );
    const rows = store.renderRows();

    expect(rows.find((row) => row.id === 'r2')!.hidden()).toBe(false);
    expect(rows.find((row) => row.id === 'r1')!.hidden()).toBe(false);
    expect(rows.find((row) => row.id === 'r3')!.hidden()).toBe(true);
    expect(report).toHaveBeenCalled();
  });

  it('combines hidden rules from two withRowSchema features', () => {
    const store = inContext(() =>
      createTable(
        signal(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRowSchema((p) => {
          hidden(p, { when: ({ value }) => value().status === 'idle' });
        }),
        withRowSchema((p) => {
          hidden(p, { when: ({ value }) => value().name === 'Ann' });
        }),
      ),
    );

    expect(hiddenIds(store.renderRows())).toEqual(['r1', 'r2', 'r3']);
  });
});
