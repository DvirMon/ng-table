import { describe, expectTypeOf, it } from 'vitest';
import type { RenderNode, RenderNodeTransform, RenderStage } from './render-stages';
import type { StageContext } from './types';

type Row = { id: string };

/**
 * Compile-time seam: `RenderStage` stays a closed union derived from `RenderStageRegistry` — an
 * unregistered key must not widen to `string`. **`nx run shared-table:typecheck-spec` is what
 * enforces this file** — `nx test` executes `@ts-expect-error` without typechecking it, so a
 * green run proves nothing about it.
 */

/** Typechecks its argument and never calls it. */
function typecheckOnly(assertions: () => void): void {
  void assertions;
}

describe('RenderStage — closed union', () => {
  it('rejects a value not declared in RenderStageRegistry', () => {
    typecheckOnly(() => {
      // @ts-expect-error — 'pinned' is not a member of RenderStageRegistry
      const bad: RenderStage = 'pinned';
      void bad;
    });
  });
});

describe('RenderNode — engine-stamped fields', () => {
  it('does not carry isContextRow', () => {
    expectTypeOf<RenderNode<Row>>().not.toHaveProperty('isContextRow');
  });

  it('refuses a stage setting the row rule state', () => {
    typecheckOnly(() => {
      const base = { id: 'r1', kind: 'row' as const, data: { id: 'r1' }, children: [] };
      // @ts-expect-error — `hidden` is engine-stamped, never set by a stage
      const withHidden: RenderNode<Row> = { ...base, hidden: undefined };
      // @ts-expect-error — `meta` is engine-stamped, never set by a stage
      const withMeta: RenderNode<Row> = { ...base, meta: undefined };
      void withHidden;
      void withMeta;
    });
  });
});

describe('RenderNodeTransform — ctx parameter carries TRow, not the node', () => {
  it('types the second argument as StageContext<TRow>, where TRow is the row data', () => {
    expectTypeOf<Parameters<RenderNodeTransform<Row>>[1]>().toEqualTypeOf<StageContext<Row>>();
  });
});
