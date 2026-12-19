import type { Signal } from '@angular/core';
import { describe, expectTypeOf, it } from 'vitest';
import type { RenderRow } from '../../api/types';
import { createRowMetaKey, or } from './keys';

/**
 * Compile-time seam for row rule keys and their read surface on `RenderRow`.
 * **`nx run shared-table:typecheck-spec` is what enforces this file** — `nx test` executes
 * `@ts-expect-error` without typechecking it.
 */

type Row = { id: string };

/** Typechecks its argument and never calls it. */
function typecheckOnly(assertions: () => void): void {
  void assertions;
}

describe('RenderRow rule state', () => {
  it('types hidden as a boolean signal, never optional', () => {
    expectTypeOf<RenderRow<Row>['hidden']>().toEqualTypeOf<Signal<boolean>>();
  });

  it('infers meta’s value type from the key', () => {
    typecheckOnly(() => {
      function readBadge(row: RenderRow<Row>): void {
        expectTypeOf(row.meta(createRowMetaKey<string>())).toEqualTypeOf<
          Signal<string | undefined>
        >();
      }
      void readBadge;
    });
  });
});

describe('createRowMetaKey', () => {
  it('allows attr only for string, number or boolean values', () => {
    typecheckOnly(() => {
      createRowMetaKey<string>({ attr: 'badge' });
      // @ts-expect-error — a Date value cannot be written as a data-* attribute
      createRowMetaKey<Date>({ attr: 'x' });
    });
  });

  it('pins the key’s value type to the reducer’s', () => {
    typecheckOnly(() => {
      createRowMetaKey<boolean>(or(), { attr: 'locked' });
      // @ts-expect-error — or() merges booleans, not strings
      createRowMetaKey<string>(or());
    });
  });
});
