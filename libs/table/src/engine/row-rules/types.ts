// See docs/adr/0031-row-rule-state-is-a-signal-per-row.md.

/** The values a key may write as a `data-*` attribute (D10). */
export type RowMetaAttrValue = string | number | boolean | null | undefined;

/**
 * How a key merges the values of several writers. Must be commutative (ADR-0020 §137), so
 * feature order never changes the result.
 */
export interface RowMetaReducer<T> {
  /** The value an unwritten key reads. Absent: an unwritten key reads `undefined`. */
  readonly empty?: T;
  // Method syntax on purpose: checked bivariantly, so a `RowMetaKey<boolean>` still fits a
  // `RowRuleEntry`'s erased `RowMetaKey<unknown>`. `empty` and the return type keep the key's
  // `T` pinned: `createRowMetaKey<string>(or())` does not compile.
  combine(a: T, b: T): T;
}

/**
 * Unique typed key for per-row rule state, read as `row.meta(KEY)()`. Object identity is the
 * key: create it once, at module level, and share it.
 */
export interface RowMetaKey<T> {
  readonly kind: 'row-meta-key';
  /** Merge policy for several writers. Absent: the key takes one writer. */
  readonly reducer?: RowMetaReducer<T>;
  /** The `data-*` suffix the row directive writes, when the key opted in. */
  readonly attr?: string;
  /** @internal phantom type carrier — never assigned, compile-time only */
  readonly _type?: T;
}

/** `attr` is allowed only for string, number or boolean values (D10). */
export type RowMetaKeyOptions<T> = [T] extends [RowMetaAttrValue]
  ? { readonly attr?: string }
  : { readonly attr?: never };

/** What a row rule receives. */
export interface RowRuleContext<TRow> {
  /** The row's current data. */
  readonly value: () => TRow;
}

/** One rule a feature writes to a key, through `TableFeatureSpec.rowRules`. */
export interface RowRuleEntry<TRow, T = unknown> {
  readonly key: RowMetaKey<T>;
  /** A consumer callback: a throw degrades the value to the key's default (ADR-0014). */
  readonly rule: (ctx: RowRuleContext<TRow>) => T;
}
