import { signal } from '@angular/core';
import { expectTypeOf } from 'vitest';
import { metadata } from '../../columns-schema/metadata';
import { hidden } from '../../columns-schema/rules';
import { createRowMetaKey } from '../../engine/row-rules/keys';
import type { ColumnHandle } from '../../columns-schema/types';
import type { Feature, Shape } from '../../engine/types';
import type { RowPath } from '../../schema/row-schema';
import { noData, type StatusMockRow } from '../../table.mock';
import { createColumns } from '../create-columns';
import { createTable } from '../create-table';
import { withRowSchema } from './with-row-schema';

declare const columnHandle: ColumnHandle<StatusMockRow, 'status'>;
declare const rowPath: RowPath<StatusMockRow>;

const columns = createColumns(noData<StatusMockRow>(), (col) => [col('name'), col('status')]);

describe('withRowSchema types', () => {
  it('infers the row type from the table, not the call site', () => {
    createTable(
      signal<StatusMockRow[]>([]),
      { trackBy: 'id', columns },
      withRowSchema((p) => {
        hidden(p, {
          when: ({ value }) => {
            expectTypeOf(value()).toEqualTypeOf<StatusMockRow>();
            return false;
          },
        });
      }),
    );
  });

  it('gives the path no child field paths (D5)', () => {
    withRowSchema<Shape>((p) => {
      // @ts-expect-error the row path is the whole row, not a record of field paths
      p.status;
    });
  });

  it('refuses a hand-made object as a row path (D19)', () => {
    // @ts-expect-error a plain object is not a RowPath
    hidden({ id: 'x' }, { when: () => true });
  });

  it('keeps column and row handles apart', () => {
    const takesRowPath = (path: RowPath<StatusMockRow>): RowPath<StatusMockRow> => path;
    // @ts-expect-error a column handle is not a row path
    takesRowPath(columnHandle);
    // @ts-expect-error a row key does not write a column
    metadata(columnHandle, createRowMetaKey<string>(), 'x');
    expectTypeOf(columnHandle).not.toMatchTypeOf<RowPath<StatusMockRow>>();
    expectTypeOf(rowPath).not.toMatchTypeOf<ColumnHandle<StatusMockRow, string>>();
  });

  it('adds no store members', () => {
    expectTypeOf(withRowSchema<Shape>(() => {})).toEqualTypeOf<Feature<Shape, {}>>();
  });
});
