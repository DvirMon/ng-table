import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectTypeOf } from 'vitest';
import { noData, type StatusMockRow } from '../../table.mock';
import { createColumns } from '../create-columns';
import { createTable } from '../create-table';
import { expandable } from './expansion/rules';
import { withExpansion } from './with-expansion';

const columns = createColumns(noData<StatusMockRow>(), (col) => [col('name'), col('status')]);

describe('withExpansion types', () => {
  it('infers the schema row type from the table, not the call site', () =>
    TestBed.runInInjectionContext(() => {
      createTable(
        signal<StatusMockRow[]>([]),
        { trackBy: 'id', columns },
        withExpansion({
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
        withExpansion({
          schema: (p) =>
            expandable(p, {
              // @ts-expect-error `notAField` is not on the row
              when: ({ value }) => value().notAField === 1,
            }),
        }),
      );
    }));

  it('still compiles with no config and with a config that has no schema', () =>
    TestBed.runInInjectionContext(() => {
      createTable(signal<StatusMockRow[]>([]), { trackBy: 'id', columns }, withExpansion());
      createTable(
        signal<StatusMockRow[]>([]),
        { trackBy: 'id', columns },
        withExpansion({ multi: false }),
      );
    }));
});
