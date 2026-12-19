import type { Feature, RowOf, Shape } from '../../engine/types';
import { runRowSchemaFn, type RowSchemaFn } from '../../schema/row-schema';
import { createTableFeature } from '../create-table-feature';

/**
 * Declares row rules for a table: `hidden(p, { when })` and `metadata(p, KEY, logic)`, where `p`
 * is the whole-row path.
 *
 * @remarks
 * The row type comes from the table (`RowOf<In>`), never from the call site. Several
 * `withRowSchema()` features may share one table; their rules for the same key merge through
 * the key's reducer. Adds no store members.
 *
 * @example
 * ```ts
 * withRowSchema((p) => {
 *   hidden(p, { when: ({ value }) => value().status === 'archived' });
 * })
 * ```
 */
export function withRowSchema<In extends Shape>(schema: RowSchemaFn<RowOf<In>>): Feature<In, {}> {
  const feature = createTableFeature((_input: In) => ({
    rowRules: runRowSchemaFn(schema),
  }));
  return Object.assign(feature, { displayName: 'withRowSchema' });
}
