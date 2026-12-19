import { computed, signal, type Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectTypeOf } from 'vitest';
import { mockRows, mockTrackBy, noData, type MockRow } from '../../../table.mock';
import type { RowRuleContext } from '../../../engine/row-rules/types';
import type { RowPath } from '../../../schema/row-schema';
import { createColumns } from '../../create-columns';
import { createTable } from '../../create-table';
import { withComputed } from '../with-computed';
import { withSelection } from './feature';
import { selectable } from './schema';

const columns = createColumns(noData<MockRow>(), (col) => [col('name')]);

describe('withSelection types', () => {
  it('infers the schema path and rule ctx row type from the data slot', () => {
    TestBed.runInInjectionContext(() =>
      createTable(
        signal<MockRow[]>(mockRows),
        { trackBy: mockTrackBy, columns },
        withSelection({
          schema: (p) => {
            expectTypeOf(p).toEqualTypeOf<RowPath<MockRow>>();
            selectable(p, {
              when: (ctx) => {
                expectTypeOf(ctx).toEqualTypeOf<RowRuleContext<MockRow>>();
                expectTypeOf(ctx.value()).toEqualTypeOf<MockRow>();
                return true;
              },
            });
          },
        }),
      ),
    );
  });

  it('refuses the removed enableRowSelection key (D22)', () => {
    TestBed.runInInjectionContext(() =>
      createTable(
        signal<MockRow[]>(mockRows),
        { trackBy: mockTrackBy, columns },
        // @ts-expect-error enableRowSelection was removed
        withSelection({ enableRowSelection: () => true }),
      ),
    );
  });

  it('keeps the config + derive overload with schema', () => {
    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<MockRow[]>(mockRows),
        { trackBy: mockTrackBy, columns },
        withSelection(
          { schema: (p) => selectable(p, { when: () => true }) },
          withComputed((s) => ({ count: computed(() => s.selectedRows().size) })),
        ),
      ),
    );
    expectTypeOf(store.count).toEqualTypeOf<Signal<number>>();
  });
});
