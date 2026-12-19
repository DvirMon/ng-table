import { computed, type Signal } from '@angular/core';
import type { RowId } from '../../api/types';
import { HIDDEN } from './keys';
import type { RowMetaKey, RowRuleContext, RowRuleEntry } from './types';

// See docs/adr/0031-row-rule-state-is-a-signal-per-row.md.

/** The rule-state fields stamped on every `RenderRow`. */
export interface RowRuleFields {
  readonly hidden: Signal<boolean>;
  readonly meta: <T>(key: RowMetaKey<T>) => Signal<T | undefined>;
}

/** A contributed rule plus the feature that contributed it, for reports and collisions. */
export interface OwnedRowRule<TRow> extends RowRuleEntry<TRow> {
  readonly owner: string;
}

/** Signals cached by key identity, one per key. */
class SignalsByKey {
  private readonly signals = new Map<RowMetaKey<unknown>, Signal<unknown>>();

  get<T>(key: RowMetaKey<T>, create: () => Signal<unknown>): Signal<T | undefined> {
    let entry = this.signals.get(key);
    if (!entry) {
      entry = create();
      this.signals.set(key, entry);
    }
    // Note: `create` is only ever called for `key` itself, and evaluates that key's own rules
    // or default, so the entry holds `T | undefined`. A `Map` cannot carry that per-entry type.
    return entry as Signal<T | undefined>;
  }
}

/** The value a key reads when nothing writes it: its reducer's `empty`, else `undefined`. */
function defaultOf(key: RowMetaKey<unknown>): unknown {
  return key.reducer?.empty;
}

const defaultSignals = new SignalsByKey();

/** A constant signal holding the key's default, shared by every row. */
function defaultSignalOf<T>(key: RowMetaKey<T>): Signal<T | undefined> {
  return defaultSignals.get(key, () => {
    const value = defaultOf(key);
    return computed(() => value);
  });
}

/** Rule state for a row no rule applies to: a synthesized row, or a table with no rules. */
export const DEFAULT_ROW_RULE_FIELDS: RowRuleFields = {
  hidden: computed(() => false),
  meta: defaultSignalOf,
};

/**
 * Adds a feature's rules to the table's list. A key without a reducer takes one writer: a
 * second throws, naming both features.
 *
 * @remarks
 * Not dev-gated, like `claimMember`: with the check off, one writer would silently win.
 */
export function registerRowRules<TRow>(
  into: OwnedRowRule<TRow>[],
  entries: readonly RowRuleEntry<TRow>[],
  owner: string,
  attrKeys?: RowMetaKey<unknown>[],
): void {
  for (const entry of entries) {
    const isSingleWriterKey = entry.key.reducer === undefined;
    const existing = isSingleWriterKey
      ? into.find((registered) => registered.key === entry.key)
      : undefined;
    if (existing) {
      throw new Error(
        `[createTable] ${existing.owner} and ${owner} both write a row meta key that has no ` +
          'reducer. Only one rule may write it; give the key a reducer to merge several.',
      );
    }
    into.push({ ...entry, owner });
    if (attrKeys) {
      registerAttrKey(attrKeys, entry.key, owner);
    }
  }
}

// Two keys writing one `data-<attr>` would leave the winner to effect order, so it throws.
function registerAttrKey(
  attrKeys: RowMetaKey<unknown>[],
  key: RowMetaKey<unknown>,
  owner: string,
): void {
  const attr = key.attr;
  const isKnownKey = attrKeys.includes(key);
  if (attr === undefined || isKnownKey) {
    return;
  }
  const sharesAttr = attrKeys.some((registered) => registered.attr === attr);
  if (sharesAttr) {
    throw new Error(
      `[createTable] ${owner} writes a row meta key with attr "${attr}", which another key ` +
        `on this table already writes as data-${attr}. Give each key its own attr.`,
    );
  }
  attrKeys.push(key);
}

/** Per-row rule state, kept by `RowId`. */
export interface RowRuleState {
  /** The fields for a data row; created on first call, then reused for that id. */
  fieldsFor(id: RowId): RowRuleFields;
  /** Drops the state of every id `liveIds` no longer holds. */
  release(liveIds: ReadonlyMap<RowId, unknown>): void;
}

type RuleOutcome = { readonly ok: true; readonly value: unknown } | { readonly ok: false };

/**
 * Creates the per-row rule state.
 *
 * @remarks
 * `rules` is read on the first `fieldsFor` call, once the fold has filled it. Each row's node
 * reads its data through `rowOf`, so a rule re-runs only when that row's data object changes.
 * A throwing rule degrades: its value is left out of the merge, and it reports once until a
 * later evaluation of it succeeds (ADR-0014, P5).
 */
export function createRowRuleState<TRow>(
  rules: readonly OwnedRowRule<TRow>[],
  rowOf: (id: RowId) => TRow | undefined,
): RowRuleState {
  const nodes = new Map<RowId, RowRuleFields>();
  const failingRules = new WeakSet<OwnedRowRule<TRow>>();
  let rulesByKey: ReadonlyMap<RowMetaKey<unknown>, readonly OwnedRowRule<TRow>[]> | undefined;

  function groupByKey(): ReadonlyMap<RowMetaKey<unknown>, readonly OwnedRowRule<TRow>[]> {
    const grouped = new Map<RowMetaKey<unknown>, OwnedRowRule<TRow>[]>();
    for (const rule of rules) {
      const forKey = grouped.get(rule.key) ?? [];
      forKey.push(rule);
      grouped.set(rule.key, forKey);
    }
    return grouped;
  }

  function runRule(rule: OwnedRowRule<TRow>, ctx: RowRuleContext<TRow>, id: RowId): RuleOutcome {
    try {
      const value = rule.rule(ctx);
      failingRules.delete(rule);
      return { ok: true, value };
    } catch (error) {
      const isFirstFailure = !failingRules.has(rule);
      if (isFirstFailure) {
        failingRules.add(rule);
        // eslint-disable-next-line no-console -- ADR-0014: floor reporting mechanism.
        console.error(
          `[createTable] row rule "${rule.rule.name || 'anonymous'}" (${rule.owner}) threw on ` +
            `row "${id}": ${String(error)}. It reads as the key's default until it succeeds.`,
        );
      }
      return { ok: false };
    }
  }

  function evaluate(
    key: RowMetaKey<unknown>,
    keyRules: readonly OwnedRowRule<TRow>[],
    row: TRow | undefined,
    id: RowId,
  ): unknown {
    if (row === undefined) {
      return defaultOf(key);
    }
    const ctx: RowRuleContext<TRow> = { value: () => row };
    let merged: unknown;
    let hasValue = false;
    for (const rule of keyRules) {
      const outcome = runRule(rule, ctx, id);
      if (!outcome.ok) {
        continue;
      }
      merged = hasValue && key.reducer ? key.reducer.combine(merged, outcome.value) : outcome.value;
      hasValue = true;
    }
    return hasValue ? merged : defaultOf(key);
  }

  function createNode(id: RowId): RowRuleFields {
    const row = computed(() => rowOf(id));
    const signals = new SignalsByKey();
    const meta = <T>(key: RowMetaKey<T>): Signal<T | undefined> => {
      rulesByKey ??= groupByKey();
      const keyRules = rulesByKey.get(key);
      if (!keyRules) {
        return defaultSignalOf(key);
      }
      return signals.get(key, () => computed(() => evaluate(key, keyRules, row(), id)));
    };
    return { hidden: computed(() => meta(HIDDEN)() === true), meta };
  }

  return {
    fieldsFor(id: RowId): RowRuleFields {
      const hasNoRules = rules.length === 0;
      if (hasNoRules) {
        return DEFAULT_ROW_RULE_FIELDS;
      }
      let node = nodes.get(id);
      if (!node) {
        node = createNode(id);
        nodes.set(id, node);
      }
      return node;
    },
    release(liveIds: ReadonlyMap<RowId, unknown>): void {
      for (const id of nodes.keys()) {
        if (!liveIds.has(id)) {
          nodes.delete(id);
        }
      }
    },
  };
}
