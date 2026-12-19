import { isNgDevModeOff } from '../slots';
import type { RowMetaKey, RowMetaKeyOptions, RowMetaReducer } from './types';

// `data-*` suffixes the library's own directives write on a row. A custom key writing one
// would overwrite a library CSS hook (P6).
const LIBRARY_ROW_ATTRS: ReadonlySet<string> = new Set([
  'row-kind',
  'depth',
  'hidden',
  'context-row',
  'expanded',
  'expandable',
  'disabled',
  'row-move',
]);

const OR_REDUCER: RowMetaReducer<boolean> = {
  empty: false,
  combine: (a, b) => a || b,
};

/** The built-in `hidden` key, read as `row.hidden()`. Several writers merge with `or()`. */
export const HIDDEN: RowMetaKey<boolean> = { kind: 'row-meta-key', reducer: OR_REDUCER };

// Construction check, dev-gated (ADR-0014): runs once per key, at module level.
function assertAttrAllowed(attr: string): void {
  if (isNgDevModeOff()) {
    return;
  }
  const hasDataPrefix = attr.startsWith('data-');
  if (hasDataPrefix) {
    throw new Error(
      `[createRowMetaKey] attr "${attr}" must be the bare suffix: "${attr.slice(5)}" ` +
        `writes data-${attr.slice(5)}.`,
    );
  }
  const isLibraryAttr = LIBRARY_ROW_ATTRS.has(attr);
  if (isLibraryAttr) {
    throw new Error(
      `[createRowMetaKey] attr "${attr}" clashes with the library's own data-${attr} ` +
        'attribute. Choose another name.',
    );
  }
}

function isReducer<T>(
  value: RowMetaReducer<T> | RowMetaKeyOptions<T> | undefined,
): value is RowMetaReducer<T> {
  return value !== undefined && 'combine' in value;
}

/**
 * Creates a row rule key, read as `row.meta(KEY)()`. Object identity is the key: create it
 * once, at module level, and share it.
 *
 * @remarks
 * Without a reducer the key takes one writer and reads `undefined` until written; a second
 * writer throws at table construction. With one, writers merge through it. `attr` opts in to
 * a `data-<attr>` attribute on the row; a name the library already writes is refused.
 *
 * @example
 * const BADGE = createRowMetaKey<string>({ attr: 'badge' });
 * const LOCKED = createRowMetaKey<boolean>(or(), { attr: 'locked' });
 */
export function createRowMetaKey<T>(opts?: RowMetaKeyOptions<T>): RowMetaKey<T>;
export function createRowMetaKey<T>(
  reducer: RowMetaReducer<T>,
  opts?: RowMetaKeyOptions<T>,
): RowMetaKey<T>;
export function createRowMetaKey<T>(
  first?: RowMetaReducer<T> | RowMetaKeyOptions<T>,
  second?: RowMetaKeyOptions<T>,
): RowMetaKey<T> {
  const reducer = isReducer(first) ? first : undefined;
  const opts = isReducer(first) ? second : first;
  const attr = opts?.attr;
  if (attr !== undefined) {
    assertAttrAllowed(attr);
  }
  return { kind: 'row-meta-key', reducer, attr };
}

/** True when any writer is true; reads `false` when unwritten. */
export function or(): RowMetaReducer<boolean> {
  return OR_REDUCER;
}

/** True when every writer is true; reads `undefined` when unwritten. */
export function and(): RowMetaReducer<boolean> {
  return { combine: (a, b) => a && b };
}

/** The smallest written value; reads `undefined` when unwritten. */
export function min(): RowMetaReducer<number> {
  return { combine: (a, b) => Math.min(a, b) };
}

/** The largest written value; reads `undefined` when unwritten. */
export function max(): RowMetaReducer<number> {
  return { combine: (a, b) => Math.max(a, b) };
}

/** Every writer's items in one list; reads `[]` when unwritten. Item order follows feature
 * order, so read it as a set. */
export function list<T>(): RowMetaReducer<readonly T[]> {
  return { empty: [], combine: (a, b) => [...a, ...b] };
}
