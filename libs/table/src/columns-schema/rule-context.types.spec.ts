import { describe, expectTypeOf, it } from 'vitest';
import type { ColumnRuleContext } from './types';

/**
 * Compile-time seam for `ColumnRuleContext.stateOf`'s inferred return shape (D18, D23).
 * **`nx run shared-table:typecheck-spec` is what enforces this file** — vitest runs
 * `expectTypeOf` and `@ts-expect-error` without typechecking either.
 */

interface Row {
  id: string;
  name: string;
}

type StateOf = ReturnType<ColumnRuleContext<Row>['stateOf']>;

/** Typechecks its argument and never calls it. */
function typecheckOnly(assertions: () => void): void {
  void assertions;
}

describe('ColumnRuleContext.stateOf', () => {
  it('returns hidden as a boolean and has no visible key', () => {
    typecheckOnly(() => {
      expectTypeOf<StateOf>().toHaveProperty('hidden').toEqualTypeOf<boolean>();

      const readVisible = (state: StateOf): unknown =>
        // @ts-expect-error — `visible` was renamed to `hidden` with no alias.
        state.visible;
      void readVisible;
    });
  });
});
