import { computed, signal, type Signal } from '@angular/core';

import { createColumns } from './api/create-columns';
import { createTable } from './api/create-table';
import { createTableFeature } from './api/create-table-feature';
import type { RowEditMembers } from './api/features/with-row-edit';
import { withTree } from './api/features/with-tree/feature';
import { createDraftRows } from './api/features/editing/draft-rows';
import {
  pendingIds,
  pendingOps,
  type EditingState,
  type EditingUpdater,
} from './api/features/editing/state';
import type {
  ColumnDef,
  FocusTarget,
  RenderRow,
  RowId,
  RowUpdater,
  TableFocus,
  TableStore,
  TrackByFn,
} from './api/types';
import { HIDDEN } from './engine/row-rules/keys';
import { DEFAULT_ROW_RULE_FIELDS } from './engine/row-rules/state';
import type { RowOf, Shape, TableFeatureSpec } from './engine/types';
import { createWritableView } from './engine/writable-view';

// Inert `table.focus`: reads `null`, `moveTo` is a no-op.
function createMockFocus(): TableFocus {
  return Object.assign((): FocusTarget | null => null, {
    moveTo: (): void => undefined,
    focusRequests: signal(0).asReadonly(),
  });
}

/** Minimal `TableStore<unknown>` stub for directive DI-wiring tests — no real store behavior. */
export function createMockTableStore(): TableStore<unknown> {
  return {
    columns: createWritableView<ColumnDef<unknown>[], never>(
      () => [],
      () => undefined,
    ),
    rows: signal<unknown[]>([]),
    renderRows: signal<RenderRow<unknown>[]>([]),
    renderColumns: signal<ColumnDef<unknown>[]>([]),
    totalRowCount: signal(0),
    rowAttrKeys: [],
    rowStateOf: () => DEFAULT_ROW_RULE_FIELDS,
    trackBy: () => 'stub-id',
    indexById: signal(new Map<RowId, number>()),
    focus: createMockFocus(),
    value: createWritableView<unknown[], never>(
      () => [],
      () => undefined,
    ),
  };
}

/** A data `RenderRow` stub, `row-1` at depth 0, with `overrides` applied. */
export function mockDataRenderRow(overrides: Partial<RenderRow<unknown>> = {}): RenderRow<unknown> {
  return {
    id: 'row-1',
    depth: 0,
    kind: 'row',
    data: { name: 'Ada' },
    index: 0,
    cells: {},
    ...DEFAULT_ROW_RULE_FIELDS,
    ...overrides,
  };
}

/** A group `RenderRow` stub, `group-1` at depth 1, with `overrides` applied. */
export function mockGroupRenderRow(
  overrides: Partial<RenderRow<unknown>> = {},
): RenderRow<unknown> {
  return {
    id: 'group-1',
    depth: 1,
    kind: 'group',
    data: null,
    index: 0,
    cells: {},
    ...DEFAULT_ROW_RULE_FIELDS,
    ...overrides,
  };
}

export interface MockRow {
  id: number;
  name: string;
}

/** Row fixture for row-mutation / pipeline logic tests. */
export const mockRows: MockRow[] = [
  { id: 1, name: 'Ada' },
  { id: 2, name: 'Bea' },
  { id: 3, name: 'Cid' },
];

export const mockTrackBy: TrackByFn<MockRow> = (row) => row.id;

function hasRowId(value: unknown): value is { readonly id: RowId } {
  return typeof value === 'object' && value !== null && 'id' in value;
}

/**
 * Test-only feature that marks rows hidden through the `HIDDEN` row rule, for specs that need
 * `row.hidden()` before `withRowSchema` exists. Rows whose `id` is in `hiddenIds()` read hidden;
 * the rows stay in `rows()`.
 */
export function withHiddenRowIds(hiddenIds: Signal<ReadonlySet<RowId>>) {
  return createTableFeature(<In extends Shape>(_store: In): TableFeatureSpec<RowOf<In>, {}> => ({
    rowRules: [
      {
        key: HIDDEN,
        rule: (ctx) => {
          const row = ctx.value();
          return hasRowId(row) && hiddenIds().has(row.id);
        },
      },
    ],
  }));
}

/** `count` distinct `MockRow`s, ids `0…count-1` — sized fixtures for benchmarks. */
export function createMockRows(count: number): MockRow[] {
  return Array.from({ length: count }, (_, index) => ({ id: index, name: `Row ${index}` }));
}

export interface GroupingMockRow {
  id: number;
  region: string;
  category: string;
  amount: number;
}

/** Fixture with unequal (region, category) cluster sizes, for depth-correctness aggregates. */
// `US > Electronics` has 2 rows, every other leaf has 1, so a parent average computed from
// children's averages (125) differs from the true leaf-level average (150) for `region: 'US'`.
export const mockGroupingRows: GroupingMockRow[] = [
  { id: 1, region: 'US', category: 'Electronics', amount: 100 },
  { id: 2, region: 'US', category: 'Electronics', amount: 300 },
  { id: 3, region: 'US', category: 'Furniture', amount: 50 },
  { id: 4, region: 'EU', category: 'Electronics', amount: 20 },
  { id: 5, region: 'EU', category: 'Furniture', amount: 10 },
  { id: 6, region: 'EU', category: 'Furniture', amount: 90 },
];

export const mockGroupingTrackBy: TrackByFn<GroupingMockRow> = (row) => row.id;

export interface TaskTreeMockRow {
  id: string;
  status: string;
  parentId?: string | null;
}

/** Four-row task tree for grouping with a parent link. By `status`, child `t1a` (done) and
 *  grandchild `t1a1` (blocked) differ from their root `t1` (open). */
export const mockTaskTreeRows: TaskTreeMockRow[] = [
  { id: 't1', status: 'open', parentId: null },
  { id: 't2', status: 'done' },
  { id: 't1a', status: 'done', parentId: 't1' },
  { id: 't1a1', status: 'blocked', parentId: 't1a' },
];

/** A `withTree()` table over `mockTaskTreeRows` with `id` and `status` columns. */
export function createTaskTreeTable() {
  return createTable(
    signal<TaskTreeMockRow[]>([...mockTaskTreeRows]),
    {
      trackBy: 'id',
      columns: createColumns(noData<TaskTreeMockRow>(), (col) => [col('id'), col('status')]),
    },
    withTree({ parentId: (row) => row.parentId }),
  );
}

/** A task row whose id contains a space, for id-escaping cases. */
export const mockSpacedIdRow: TaskTreeMockRow = { id: 'task 5', status: 'open' };

export interface GroupWhenMockRow {
  id: number;
  region: string | null | undefined;
  amount: number;
}

/** Mixed-region fixture covering both JS "blank" values (`null` and `undefined`) in one set,
 *  for `withGrouping()`'s `when`-predicate tests. */
// Two US rows, one EU, one `null` region, one `undefined` region.
export const mockGroupWhenRows: GroupWhenMockRow[] = [
  { id: 1, region: 'US', amount: 100 },
  { id: 2, region: 'US', amount: 300 },
  { id: 3, region: 'EU', amount: 50 },
  { id: 4, region: null, amount: 10 },
  { id: 5, region: undefined, amount: 20 },
];

export const mockGroupWhenTrackBy: TrackByFn<GroupWhenMockRow> = (row) => row.id;

export interface RepMockRow {
  id: number;
  region: string | null;
  rep: string;
}

/** Two-level (region -> rep) fixture for `withGrouping()`'s `when`-predicate tests. */
// A null-region row must escape the tree entirely, not re-cluster under a `rep` header.
export const mockRepRows: RepMockRow[] = [
  { id: 1, region: 'US', rep: 'Alice' },
  { id: 2, region: 'US', rep: 'Bob' },
  { id: 3, region: null, rep: 'Carol' },
];

export const mockRepTrackBy: TrackByFn<RepMockRow> = (row) => row.id;

// Mirrors `engine/core.ts`'s `indexById` derivation for the mock stores below, which don't
// compose the real engine and build the map by hand off their own `data` signal.
function mockIndexById<TRow>(rows: TRow[], trackBy: TrackByFn<TRow>): ReadonlyMap<RowId, number> {
  const map = new Map<RowId, number>();
  rows.forEach((row, index) => map.set(trackBy(row), index));
  return map;
}

// See docs/decisions/row-editing.md for the updater-through-`value` contract.
/**
 * Minimal store stub carrying a real writable `value` view, for testing updater factories
 * through `table.value.update(...)` — not a full `composeTable()` instance.
 */
export function createMockTableStoreWithData<TRow>(
  rows: TRow[],
  trackBy: TrackByFn<TRow>,
): TableStore<TRow> {
  const data = signal<TRow[]>(rows);
  const indexById = computed(() => mockIndexById(data(), trackBy));
  return {
    columns: createWritableView<ColumnDef<TRow>[], never>(
      () => [],
      () => undefined,
    ),
    rows: signal<TRow[]>(rows),
    renderRows: signal<RenderRow<TRow>[]>([]),
    renderColumns: signal<ColumnDef<TRow>[]>([]),
    totalRowCount: signal(rows.length),
    rowAttrKeys: [],
    rowStateOf: () => DEFAULT_ROW_RULE_FIELDS,
    indexById,
    focus: createMockFocus(),
    trackBy,
    value: createWritableView<TRow[], RowUpdater<TRow>>(
      () => data(),
      (updater) => data.update((current) => updater(current, { trackBy, indexById: indexById() })),
    ),
  };
}

/**
 * Minimal store stub carrying a writable `value` view plus a standalone `editing` view (not
 * wired through `withRowEdit()`/`composeTable()`) — for testing `row-edit-mutations.ts`
 * updater factories through `table.value`/`table.editing` in isolation.
 */
export function createMockTableStoreWithEditing<TRow>(
  rows: TRow[],
  trackBy: TrackByFn<TRow>,
): TableStore<TRow> & RowEditMembers<TRow> {
  const data = signal<TRow[]>(rows);
  const indexById = computed(() => mockIndexById(data(), trackBy));
  const state = signal<EditingState<TRow>>({
    snapshots: new Map(),
    open: new Set(),
    unconfirmed: new Set(),
  });
  const value = createWritableView<TRow[], RowUpdater<TRow>>(
    () => data(),
    (updater) => data.update((current) => updater(current, { trackBy, indexById: indexById() })),
  );
  const editing = createWritableView<ReadonlySet<RowId>, EditingUpdater<TRow>>(
    () => state().open,
    (updater) =>
      state.set(
        updater(state(), {
          data: data(),
          trackBy,
          writeData: (rows) => value.update(() => rows),
          indexById: indexById(),
        }),
      ),
  );
  return {
    columns: createWritableView<ColumnDef<TRow>[], never>(
      () => [],
      () => undefined,
    ),
    rows: signal<TRow[]>(rows),
    renderRows: signal<RenderRow<TRow>[]>([]),
    renderColumns: signal<ColumnDef<TRow>[]>([]),
    totalRowCount: signal(rows.length),
    rowAttrKeys: [],
    rowStateOf: () => DEFAULT_ROW_RULE_FIELDS,
    indexById,
    focus: createMockFocus(),
    trackBy,
    value,
    editing,
    // Same derivation the feature uses, imported rather than restated — this stub deliberately
    // skips `withRowEdit()`'s single-mode trim, but `pending` must not drift from it.
    pending: computed(() => pendingIds(state())),
    pendingOps: computed(() => pendingOps(state())),
    unconfirmed: computed(() => state().unconfirmed),
    draft: createDraftRows(
      () => data(),
      () => editing(),
      trackBy,
      () => indexById(),
    ),
  };
}

/** `createColumns()`'s `data` param is a type witness only, never read — this satisfies
 * that signature without a real signal. */
export function noData<TRow>(): () => readonly TRow[] | undefined {
  return () => undefined;
}

export interface FlatRow {
  id: string;
  name: string;
  parentId?: string | null;
}

/** Flat `parentId`-linked mirror of `with-tree/feature.spec.ts`'s own `makeRows()` nested fixture: the
 *  same r1 -> c1 -> g1 / c2, r2 tree, as five flat rows instead of nested `children` arrays. */
// Input order [g1, r1, c1, r2, c2] puts g1 (a forward reference) ahead of its parent c1, and
// mixes an explicit `parentId: null` root (r1) with an omitted-property root (r2), so both
// root spellings are exercised. `name` values are chosen so a name-descending sort swaps both
// the root order and r1's own children order (with-tree/feature.spec.ts seam C, #167).
export function makeFlatRows(): FlatRow[] {
  return [
    { id: 'g1', name: 'G Grandchild', parentId: 'c1' },
    { id: 'r1', name: 'A Parent', parentId: null },
    { id: 'c1', name: 'C Child One', parentId: 'r1' },
    { id: 'r2', name: 'Z Leaf' },
    { id: 'c2', name: 'D Child Two', parentId: 'r1' },
  ];
}

export interface StatusMockRow {
  id: string;
  name: string;
  status: string;
}

/** Three-row name/status set for focus-recovery specs (#233). Fresh array per call: tests mutate. */
export function makeStatusRows(): StatusMockRow[] {
  return [
    { id: 'r1', name: 'Ann', status: 'active' },
    { id: 'r2', name: 'Bob', status: 'idle' },
    { id: 'r3', name: 'Cy', status: 'idle' },
  ];
}

/** Two-row prefix of {@link makeStatusRows}, for the closed-panel focus specs (#233). */
export function makeStatusRowsPair(): StatusMockRow[] {
  return makeStatusRows().slice(0, 2);
}
