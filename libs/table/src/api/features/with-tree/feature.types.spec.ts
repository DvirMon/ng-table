import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectTypeOf } from 'vitest';
import { noData, type StatusMockRow } from '../../../table.mock';
import { createColumns } from '../../create-columns';
import { createTable } from '../../create-table';
import { expandable } from '../expansion/rules';
import { withTree } from './feature';

const columns = createColumns(noData<StatusMockRow>(), (col) => [col('name'), col('status')]);

describe('withTree types', () => {
  it('infers the schema row type from the table, not the call site', () =>
    TestBed.runInInjectionContext(() => {
      createTable(
        signal<StatusMockRow[]>([]),
        { trackBy: 'id', columns },
        withTree({
          parentId: () => null,
          schema: (p) =>
            expandable(p, {
              when: ({ value }) => {
                expectTypeOf(value()).toEqualTypeOf<StatusMockRow>();
                return true;
              },
            }),
        }),
      );
    }));

  it('rejects a field that is not on the row', () =>
    TestBed.runInInjectionContext(() => {
      createTable(
        signal<StatusMockRow[]>([]),
        { trackBy: 'id', columns },
        withTree({
          parentId: () => null,
          schema: (p) =>
            expandable(p, {
              // @ts-expect-error `notAField` is not on the row
              when: ({ value }) => value().notAField === 1,
            }),
        }),
      );
    }));

  it('removes isExpandable with no alias (D22)', () =>
    TestBed.runInInjectionContext(() => {
      createTable(
        signal<StatusMockRow[]>([]),
        { trackBy: 'id', columns },
        // @ts-expect-error `isExpandable` was removed; declare `expandable` in `schema`
        withTree({ isExpandable: () => true }),
      );
    }));
});
