import { computed, effect, Injector, signal, type Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectTypeOf } from 'vitest';
import { createColumns } from './create-columns';
import { createTable } from './create-table';
import { createTableFeature } from './create-table-feature';
import { composeFeatures } from './features/compose-features';
import { withComputed } from './features/with-computed';
import { withExpansion } from './features/with-expansion';
import { withGrouping } from './features/with-grouping';
import { withTree } from './features/with-tree/feature';
import { columnSchema } from '../columns-schema/schema';
import { hidden } from '../columns-schema/rules';
import { reorderColumns, setColumns, toggleColumnHidden } from '../mutations/update-columns';
import type { ColumnSchema, ColumnsSchemaFn } from '../columns-schema/types';
import { HIDDEN } from '../engine/row-rules/keys';
import type { Feature, RowOf, Shape, TableFeatureSpec } from '../engine/types';
import { stage } from '../schema/stage-rules';
import { stageSchema } from '../schema/stage-schema';
import { getNgDevMode, setNgDevMode } from '../ng-dev-mode.testing';
import {
  makeFlatRows,
  makeStatusRows,
  makeStatusRowsPair,
  mockGroupingRows,
  mockGroupingTrackBy,
  noData,
  type FlatRow,
  type GroupingMockRow,
} from '../table.mock';
import type {
  ColumnDecl,
  ColumnSet,
  ColumnValueMap,
  FocusMoveOptions,
  FocusTarget,
  ReadonlyStore,
  RenderRow,
  RowId,
  TableStore,
} from './types';

interface Row {
  id: string;
  name: string;
  status: string;
}

// Widened `TId` (plain `string`, not a literal union) — nothing in this file's Row-based tests
// reads `path.<id>` off these columns (the schema tests below use `makeColumnSet()` instead),
// so `TableStore<Row>`'s default `ColumnValueMap` stays the exact type `makeStore()` composes.
function makeColumns(): ColumnSet<Row, readonly ColumnDecl<Row, string, unknown>[]> {
  return createColumns(noData<Row>(), (col) => [col('name'), col('status')]);
}

// Mirrors `makeColumns()`'s two columns, via `createColumns()`, for the call sites that need
// a schema — `columns:` takes the resulting set instead of an array plus the old
// `columnsSchema` config property.
function makeColumnSet(
  data: () => readonly Row[] | undefined,
  schema?: ColumnsSchemaFn<Row, 'name' | 'status'> | ColumnSchema<Row>,
) {
  return createColumns(data, (col) => [col('name'), col('status')], schema);
}

// A third, hidden column with explicit `order` — lets the `renderColumns()` tests below
// distinguish "excluded because hidden" from "excluded because absent", and assert render
// order against a value that isn't just declaration order.
// `col()`'s `Presentation` options carry no `order` — order defaults to declaration index
// (`resolveColumnDefs`). Declaring the hidden column first still lets "in render order" assert
// something beyond alphabetical/id order: `name` (index 1) then `id` (index 2).
function makeRenderColumns(): ColumnSet<Row, readonly ColumnDecl<Row, string, unknown>[]> {
  return createColumns(noData<Row>(), (col) => [
    col('status', { hidden: true }),
    col('name'),
    col('id'),
  ]);
}

// Builds a live store instance the same way a component field does — inside an injection
// context, with a data signal, calling the positional `createTable(data, config, ...features)`
// form. Columns tests pass no rows; row tests seed rows via the `data` param.
function makeStore(
  columns: ReturnType<typeof makeColumns> = makeColumns(),
  data: Row[] = [],
): TableStore<Row> {
  return TestBed.runInInjectionContext(() => createTable(signal(data), { trackBy: 'id', columns }));
}

/**
 * A synthetic feature carrying its own internal signal, whose `sort` stage reverses rows only
 * while `toggled` is on — used to prove `renderRows()` recomputes downstream of the pipeline
 * when a feature's own state changes, not just when the consumer's `data` signal re-emits.
 * Built with `createTableFeature()` per this step's scope: shipped `with-*` features aren't
 * converted to the one-argument factory shape until #38–#40. `TValues` is generic (not fixed
 * to `ColumnValueMap`) only so this feature stays assignable to any `createTable()` slot's
 * inferred value map (#113); the factory itself never reads it.
 */
function withReversibleSort<TValues extends ColumnValueMap = ColumnValueMap>(): Feature<
  TableStore<Row, TValues>,
  { reversed: Signal<boolean>; toggleReverse(): void }
> {
  return createTableFeature(() => {
    const reversed = signal(false);
    return {
      members: {
        reversed: reversed.asReadonly(),
        toggleReverse: () => reversed.update((value) => !value),
      },
      stages: stageSchema<Row>('pipeline', (s) => {
        stage(s.sort, { run: (rows) => (reversed() ? [...rows].reverse() : rows) });
      }),
    };
  });
}

describe('createTable', () => {
  it('normalizes a string trackBy shorthand into a function', () => {
    const store = makeStore();

    expect(store.trackBy({ id: 'r1', name: 'Ann', status: 'active' })).toBe('r1');
  });

  it('accepts a trackBy function as-is', () => {
    const store = TestBed.runInInjectionContext(() =>
      createTable(signal<Row[]>([]), {
        trackBy: (row: Row) => `row-${row.id}`,
        columns: makeColumns(),
      }),
    );

    expect(store.trackBy({ id: 'r1', name: 'Ann', status: 'active' })).toBe('row-r1');
  });

  it('rows reflect the data signal directly, no internal effect', () => {
    const data = signal<Row[]>([{ id: 'r1', name: 'Ann', status: 'active' }]);
    const store = TestBed.runInInjectionContext(() =>
      createTable(data, { trackBy: 'id', columns: makeColumns() }),
    );

    expect(store.rows()).toEqual([{ id: 'r1', name: 'Ann', status: 'active' }]);

    // A new emission flows straight through the pipeline, no flush needed.
    data.set([
      { id: 'r1', name: 'Ann', status: 'active' },
      { id: 'r2', name: 'Bob', status: 'inactive' },
    ]);
    expect(store.rows()).toHaveLength(2);
  });

  it('renderRows() 1:1-wraps rows() when no grouping is composed', () => {
    const rows: Row[] = [
      { id: 'r1', name: 'Ann', status: 'active' },
      { id: 'r2', name: 'Bob', status: 'inactive' },
    ];
    const store = makeStore(makeColumns(), rows);

    expect(store.renderRows()).toEqual([
      {
        id: 'r1',
        depth: 0,
        kind: 'row',
        data: rows[0],
        hasChildren: false,
        index: 0,
        sourceIndex: 0,
        cells: { name: 'Ann', status: 'active' },
        hidden: expect.any(Function),
        meta: expect.any(Function),
      },
      {
        id: 'r2',
        depth: 0,
        kind: 'row',
        data: rows[1],
        hasChildren: false,
        index: 1,
        sourceIndex: 1,
        cells: { name: 'Bob', status: 'inactive' },
        hidden: expect.any(Function),
        meta: expect.any(Function),
      },
    ]);
  });

  it('renderRows() derives its ids from trackBy', () => {
    const store = TestBed.runInInjectionContext(() =>
      createTable(signal<Row[]>([{ id: 'r1', name: 'Ann', status: 'active' }]), {
        trackBy: (row: Row) => `row-${row.id}`,
        columns: makeColumns(),
      }),
    );

    expect(store.renderRows()[0].id).toBe('row-r1');
  });

  it('renderRows() recomputes downstream of the pipeline, not just data re-emits', () => {
    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>([
          { id: 'r1', name: 'Ann', status: 'active' },
          { id: 'r2', name: 'Bob', status: 'inactive' },
        ]),
        { trackBy: 'id', columns: makeColumns() },
        withReversibleSort(),
      ),
    );

    expect(store.renderRows().map((r) => r.id)).toEqual(['r1', 'r2']);

    store.toggleReverse();

    expect(store.renderRows().map((r) => r.id)).toEqual(['r2', 'r1']);
  });

  it('gives each createTable() call independent state', () => {
    const storeA = makeStore(makeColumns(), [{ id: 'r1', name: 'Ann', status: 'active' }]);
    const storeB = makeStore();

    expect(storeA.rows()).toHaveLength(1);
    expect(storeB.rows()).toEqual([]);
  });

  it('composes with config.injector when called outside an injection context', () => {
    // The injector is resolved via TestBed *before* createTable runs, so createTable itself
    // never needs an ambient injection context — this is the escape hatch `config.injector`
    // exists for (mirrors Signal Forms' `form()`).
    const injector = TestBed.inject(Injector);

    const store = createTable(signal<Row[]>([]), {
      trackBy: 'id',
      columns: makeColumns(),
      injector,
    });

    expect(store.rows()).toEqual([]);
  });

  it('applies an inline schema function via hidden (via a column set’s schema)', () => {
    const data = signal<Row[]>([]);
    const store = TestBed.runInInjectionContext(() =>
      createTable(data, {
        trackBy: 'id',
        columns: makeColumnSet(data, (path) => {
          hidden(path.status, { when: () => true });
        }),
      }),
    );

    expect(store.columns().find((column) => column.id === 'status')?.hidden).toBe(true);
  });

  it('applies a standalone columnSchema() value via hidden (via a column set’s schema)', () => {
    const hideStatus = columnSchema<Row, 'name' | 'status'>((path) => {
      hidden(path.status, { when: () => true });
    });

    const data = signal<Row[]>([]);
    const store = TestBed.runInInjectionContext(() =>
      createTable(data, {
        trackBy: 'id',
        columns: makeColumnSet(data, hideStatus),
      }),
    );

    expect(store.columns().find((column) => column.id === 'status')?.hidden).toBe(true);
  });

  it('composes two synthetic features where the second reads the first’s member', () => {
    const withCount = createTableFeature(() => ({
      members: { count: signal(2).asReadonly() },
    }));
    const withDoubledCount = createTableFeature((store: Shape & { count: Signal<number> }) => ({
      members: { doubled: computed(() => store.count() * 2) },
    }));

    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>([]),
        { trackBy: 'id', columns: makeColumns() },
        withCount,
        withDoubledCount,
      ),
    );

    expect(store.count()).toBe(2);
    expect(store.doubled()).toBe(4);
  });

  it('exposes a derive block’s member and lets it read the feature’s own member at construction', () => {
    let seenOwnMemberAtConstruction: unknown;
    const withDerived = createTableFeature(
      () => ({ members: { count: 3 } }),
      (input) => {
        seenOwnMemberAtConstruction = input.count;
        return { members: { doubled: computed(() => input.count * 2) } };
      },
    );

    const store = TestBed.runInInjectionContext(() =>
      createTable(signal<Row[]>([]), { trackBy: 'id', columns: makeColumns() }, withDerived),
    );

    expect(seenOwnMemberAtConstruction).toBe(3);
    expect(store.doubled()).toBe(6);
  });

  it('rejects a derive block that declares pipeline behaviour, naming what it declared', () => {
    const withStagingBlock = createTableFeature(
      () => ({ members: { count: 3 } }),
      () => ({
        stages: stageSchema('pipeline', (s) => {
          stage(s.sort, { run: (rows) => rows });
        }),
      }),
    );

    expect(() =>
      TestBed.runInInjectionContext(() =>
        createTable(signal<Row[]>([]), { trackBy: 'id', columns: makeColumns() }, withStagingBlock),
      ),
    ).toThrow(/may only contribute members, but it declared stages/);
  });

  it('rejects a derive block that declares a parentLink, naming it', () => {
    const withLinkingBlock = createTableFeature(
      () => ({ members: { count: 3 } }),
      () => ({ parentLink: () => null }),
    );

    expect(() =>
      TestBed.runInInjectionContext(() =>
        createTable(signal<Row[]>([]), { trackBy: 'id', columns: makeColumns() }, withLinkingBlock),
      ),
    ).toThrow(/may only contribute members, but it declared parentLink/);
  });

  it('keeps the feature’s own parentLink when it has a derive block', () => {
    const data: Row[] = [
      { id: 'r1', name: 'Ann', status: 'active' },
      { id: 'r2', name: 'Bo', status: 'active' },
    ];

    const withLinkAndDerive = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({
        parentLink: (row) => (row.id === 'r2' ? 'r1' : null),
      }),
      () => ({ members: { extra: signal(1).asReadonly() } }),
    );
    const withKeepsLinked = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({
        stages: stageSchema<Row>('pipeline', (s) =>
          stage(s.filter, {
            run: (rows, ctx) => rows.filter((row) => ctx.parentOf?.(row) != null),
          }),
        ),
      }),
    );

    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>(data),
        { trackBy: 'id', columns: makeColumns() },
        withLinkAndDerive,
        withKeepsLinked,
      ),
    );

    expect(store.rows().map((row) => row.id)).toEqual(['r2']);
  });

  it('keeps the feature’s own row rule slot when it has a derive block', () => {
    const withRulesAndDerive = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({
        rowRules: [{ key: HIDDEN, rule: (ctx) => ctx.value().id === 'r2' }],
      }),
      () => ({ members: { extra: signal(1).asReadonly() } }),
    );
    const withRulingBlock = createTableFeature(
      () => ({ members: { count: 3 } }),
      () => ({ rowRules: [] }),
    );

    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>(makeStatusRows()),
        { trackBy: 'id', columns: makeColumns() },
        withRulesAndDerive,
      ),
    );

    expect(
      store
        .renderRows()
        .filter((row) => row.hidden())
        .map((row) => row.id),
    ).toEqual(['r2']);
    expect(() =>
      TestBed.runInInjectionContext(() =>
        createTable(signal<Row[]>([]), { trackBy: 'id', columns: makeColumns() }, withRulingBlock),
      ),
    ).toThrow(/may only contribute members, but it declared rowRules/);
  });

  it('rejects a derive block that declares contextRows, naming it', () => {
    const withContextBlock = createTableFeature(
      () => ({ members: { count: 3 } }),
      () => ({ contextRows: signal<ReadonlySet<RowId>>(new Set()) }),
    );

    expect(() =>
      TestBed.runInInjectionContext(() =>
        createTable(signal<Row[]>([]), { trackBy: 'id', columns: makeColumns() }, withContextBlock),
      ),
    ).toThrow(/may only contribute members, but it declared contextRows/);
  });

  it('keeps the feature’s own contextRows when it has a derive block', () => {
    const data: Row[] = [
      { id: 'r1', name: 'Ann', status: 'active' },
      { id: 'r2', name: 'Bo', status: 'active' },
    ];

    const withContextAndDerive = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({
        contextRows: signal<ReadonlySet<RowId>>(new Set<RowId>(['r2'])),
      }),
      () => ({ members: { extra: signal(1).asReadonly() } }),
    );

    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>(data),
        { trackBy: 'id', columns: makeColumns() },
        withContextAndDerive,
      ),
    );

    expect(
      store
        .renderRows()
        .filter((row) => row.isContextRow)
        .map((row) => row.id),
    ).toEqual(['r2']);
  });

  it('forwards ctx to a factory that has a derive block', () => {
    const withCtxFactory = createTableFeature(
      (input: TableStore<Row>, ctx) => ({
        members: {
          parentIds: computed(() => input.rows().map((row) => ctx.parentOf?.(row) ?? null)),
        },
      }),
      () => ({ members: { extra: signal(1).asReadonly() } }),
    );
    const withLaterLink = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({
        parentLink: (row) => (row.id === 'r2' ? 'r1' : null),
      }),
    );

    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>([
          { id: 'r1', name: 'Ann', status: 'active' },
          { id: 'r2', name: 'Bo', status: 'active' },
        ]),
        { trackBy: 'id', columns: makeColumns() },
        withCtxFactory,
        withLaterLink,
      ),
    );

    expect(store.parentIds()).toEqual([null, 'r1']);
  });

  it('passes ctx to the derive block', () => {
    const withCtxDerive = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({}),
      (input, ctx) => ({
        members: {
          parentIds: computed(() => input.rows().map((row) => ctx.parentOf?.(row) ?? null)),
        },
      }),
    );
    const withLaterLink = createTableFeature(
      (_input: TableStore<Row>): TableFeatureSpec<Row, {}> => ({
        parentLink: (row) => (row.id === 'r2' ? 'r1' : null),
      }),
    );

    const store = TestBed.runInInjectionContext(() =>
      createTable(
        signal<Row[]>([
          { id: 'r1', name: 'Ann', status: 'active' },
          { id: 'r2', name: 'Bo', status: 'active' },
        ]),
        { trackBy: 'id', columns: makeColumns() },
        withCtxDerive,
        withLaterLink,
      ),
    );

    expect(store.parentIds()).toEqual([null, 'r1']);
  });

  it('rejects a member key declared by both a feature and its derive block, naming the key', () => {
    const withCollidingBlock = createTableFeature(
      () => ({ members: { count: 3 } }),
      () => ({ members: { count: signal(9).asReadonly() } }),
    );

    expect(() =>
      TestBed.runInInjectionContext(() =>
        createTable(
          signal<Row[]>([]),
          { trackBy: 'id', columns: makeColumns() },
          withCollidingBlock,
        ),
      ),
    ).toThrow(/the feature and its derive block both provide the "count" store member/);
  });

  it('composes a member-less synthetic feature that adds nothing', () => {
    const inert = createTableFeature(() => ({}));

    const withInert = TestBed.runInInjectionContext(() =>
      createTable(signal<Row[]>([]), { trackBy: 'id', columns: makeColumns() }, inert),
    );
    const withoutInert = makeStore();

    expect(Object.keys(withInert).sort()).toEqual(Object.keys(withoutInert).sort());
  });

  describe('renderColumns', () => {
    it('excludes hidden columns', () => {
      const store = makeStore(makeRenderColumns());

      expect(store.renderColumns().map((column) => column.id)).not.toContain('status');
    });

    it('is in render order', () => {
      const store = makeStore(makeRenderColumns());

      expect(store.renderColumns().map((column) => column.id)).toEqual(['name', 'id']);
    });

    it('updates after toggleColumnHidden', () => {
      const store = makeStore();

      expect(store.renderColumns().map((column) => column.id)).toContain('name');

      store.columns.update(toggleColumnHidden('name'));

      expect(store.renderColumns().map((column) => column.id)).not.toContain('name');
    });

    it('updates after reorderColumns', () => {
      const store = makeStore();

      expect(store.renderColumns().map((column) => column.id)).toEqual(['name', 'status']);

      store.columns.update(reorderColumns(['status', 'name']));

      expect(store.renderColumns().map((column) => column.id)).toEqual(['status', 'name']);
    });

    it('updates after setColumns()', () => {
      const store = makeStore();

      store.columns.update(setColumns([{ id: 'name' }]));

      expect(store.renderColumns().map((column) => column.id)).toEqual(['name']);
    });

    it('updates after a hidden() schema rule changes', () => {
      const role = signal<'admin' | 'guest'>('guest');
      const data = signal<Row[]>([]);
      const store = TestBed.runInInjectionContext(() =>
        createTable(data, {
          trackBy: 'id',
          columns: makeColumnSet(data, (path) => {
            hidden(path.status, { when: () => role() !== 'admin' });
          }),
        }),
      );

      expect(store.renderColumns().map((column) => column.id)).not.toContain('status');

      role.set('admin');
      TestBed.tick();

      expect(store.renderColumns().map((column) => column.id)).toContain('status');
    });

    it('never reorders columns() when read', () => {
      const store = makeStore(makeRenderColumns());
      const before = store.columns().map((column) => column.id);

      store.renderColumns();

      expect(store.columns().map((column) => column.id)).toEqual(before);
    });

    it('each element is the same columns() element (same id/label)', () => {
      const store = makeStore(makeRenderColumns());
      const columnsById = new Map(store.columns().map((column) => [column.id, column]));

      for (const column of store.renderColumns()) {
        const match = columnsById.get(column.id);
        expect(match).toBeDefined();
        expect(column.label).toBe(match?.label);
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  // Type-level assertions. The vitest executor does NOT typecheck `expectTypeOf`/
  // `@ts-expect-error` — they are inert at runtime. These are only enforced by
  // `tsc -p libs/table/tsconfig.spec.json --noEmit`, which is the verification step
  // for this describe block (also listed as the PR's verification command).
  // ---------------------------------------------------------------------------------------
  describe('types', () => {
    interface Invoice {
      id: string;
      total: number;
      status: 'paid' | 'open';
    }

    // Widened `TId` — `withA()`/`withB()` below are fixed to `TableStore<Invoice>`'s default
    // `ColumnValueMap`, and nothing here reads `path.total`, so the literal id `col()` would
    // otherwise preserve buys nothing and only breaks that fixed-type composition.
    const invoiceColumns: ColumnSet<Invoice, readonly ColumnDecl<Invoice, string, unknown>[]> =
      createColumns(noData<Invoice>(), (col) => [col('total')]);

    function withA(): Feature<TableStore<Invoice>, { a: Signal<number> }> {
      return createTableFeature(() => ({ members: { a: signal(1).asReadonly() } }));
    }

    function withB(): Feature<TableStore<Invoice> & { a: Signal<number> }, { b(): void }> {
      return createTableFeature((store) => ({
        members: {
          b: () => {
            store.a();
          },
        },
      }));
    }

    /** Third synthetic feature: its config is a callback typed `(row: RowOf<In>) => boolean`
     * — the fixture case 15 exercises to prove the row type flows through generically. Never
     * composed into `composeInvoiceTable()`'s table, so case 21 can assert its member `c` is
     * absent. */
    function withMatchFlag<In extends Shape>(
      matches: (row: RowOf<In>) => boolean,
    ): Feature<In, { c: Signal<boolean> }> {
      return createTableFeature((store) => {
        // Same static/dynamic seam `compose-table.ts` itself crosses (ADR-0003): `In` only
        // guarantees `rows: Signal<readonly unknown[]>` (`Shape`), so narrowing to
        // `RowOf<In>[]` to call the caller's own typed predicate needs a cast here.
        const hasMatch = computed(() =>
          (store as unknown as { rows: () => RowOf<In>[] }).rows().some(matches),
        );
        return { members: { c: hasMatch } };
      });
    }

    function composeInvoiceTable() {
      return TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withA(),
          withB(),
        ),
      );
    }

    it('case 14 — zero type args: member types are recovered from two composed features', () => {
      const table = composeInvoiceTable();

      expectTypeOf(table).toMatchTypeOf<TableStore<Invoice>>();
      expectTypeOf(table.a).toEqualTypeOf<Signal<number>>();
      expectTypeOf(table.b).toEqualTypeOf<() => void>();
    });

    it('case 15 — the row type flows into a synthetic feature’s config callback', () => {
      withMatchFlag<TableStore<Invoice>>((row) => {
        expectTypeOf(row).toEqualTypeOf<Invoice>();
        return row.status === 'open';
      });
    });

    it('case 16 — a multi-feature composition is never widened to any', () => {
      const table = composeInvoiceTable();

      expectTypeOf(table).not.toBeAny();
    });

    it('case 17 — trap 1: a neighboring wildcard-input feature does not widen a typed feature’s member', () => {
      // `In: any` (a feature indifferent to prior members) is the realistic wildcard slot —
      // `Out: object` (not `any`) is what the overloads' own `Ok extends object` constraint
      // guarantees for any *legitimately authored* feature, so this is the shape that must
      // stay safe to compose next to a typed one.
      const anyFeature: Feature<any, object> = () => ({});

      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          anyFeature,
          withA(),
        ),
      );

      expectTypeOf(table.a).toEqualTypeOf<Signal<number>>();
    });

    it('case 18 — trap 2: an omitted derive block does not leak an index-signature member', () => {
      // NOTE (deviation from the step file): the acceptance check "removing the IsAny guard
      // makes this fail" refers to Step 5's original `NormalizeDerived<D>` mechanism. Step 5
      // shipped `createTableFeature` as two public overloads instead (no-derive vs.
      // with-derive) — the no-derive overload itself is what prevents the leak now, so that
      // specific acceptance check no longer applies as written. The assertions below still
      // hold and must pass.
      const table = TestBed.runInInjectionContext(() =>
        createTable(signal<Invoice[]>([]), { trackBy: 'id', columns: invoiceColumns }, withA()),
      );

      expectTypeOf(table).not.toHaveProperty('__index');
      expectTypeOf<keyof typeof table>().toEqualTypeOf<'a' | keyof TableStore<Invoice>>();
    });

    // Trap 3: a derive helper whose return type is declared as an intersection collapses the
    // composed store to an unusable shape. `createTableFeature`'s derive overload returns a
    // single `Feature<In, Out & D>`, so the composed store stays exactly the base plus both
    // contributions — asserted here on #35's own derive helper. `withComputed` (#36) is the
    // other declaration site and asserts the same property there.
    it('case 19 — trap 3: the derive helper returns one Feature, not an intersection', () => {
      const withDerived = createTableFeature(
        () => ({ members: { a: signal(1).asReadonly() } }),
        () => ({ members: { d: signal('x' as const) } }),
      );

      const table = TestBed.runInInjectionContext(() =>
        createTable(signal<Invoice[]>([]), { trackBy: 'id', columns: invoiceColumns }, withDerived),
      );

      expectTypeOf(table).not.toBeAny();
      expectTypeOf<keyof typeof table>().toEqualTypeOf<'a' | 'd' | keyof TableStore<Invoice>>();
    });

    it('case 20 — a slot-1 feature reading a later slot’s member is a compile error (D25)', () => {
      const withEarlyReader = createTableFeature((store: TableStore<Invoice>) => {
        // @ts-expect-error — slot 1's static `In` has no knowledge of a later slot's member.
        void store.b;
        return { members: { early: signal(1).asReadonly() } };
      });

      void withEarlyReader;
    });

    it('case 21 — an uncomposed feature’s member is absent from the store type', () => {
      const table = composeInvoiceTable();

      expectTypeOf(table).not.toHaveProperty('c');
    });

    it('case 22 — a 16th feature argument matches no overload (D27, ARITY = 15)', () => {
      function noop<In extends Shape>(): Feature<In, object> {
        return createTableFeature(() => ({}));
      }

      const data = signal<Invoice[]>([]);
      const config = { trackBy: 'id' as const, columns: invoiceColumns };

      TestBed.runInInjectionContext(() =>
        createTable(
          data,
          config,
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          noop(),
          // @ts-expect-error — ARITY is 15; a 16th feature argument has no matching overload.
          noop(),
        ),
      );
    });

    it('case 23 — an empty-members feature contributes {} not object to the intersection', () => {
      const inert = createTableFeature(() => ({ members: {} }));

      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          inert,
          withA(),
        ),
      );

      // An `& object` contribution (instead of `{}`) would fail this equality even though
      // both read the same at the value level.
      expectTypeOf(table).toEqualTypeOf<TableStore<Invoice> & { a: Signal<number> }>();
    });

    it('case 24 — indexById is read-only at the type level', () => {
      const table = composeInvoiceTable();

      expectTypeOf(table.indexById).toEqualTypeOf<Signal<ReadonlyMap<RowId, number>>>();
      // @ts-expect-error — `indexById` has no setter; only `.update()` exists on a WritableView.
      table.indexById = table.indexById;
    });

    it('case 25 — ReadonlyStore strips .update from a WritableView, passes a method through', () => {
      expectTypeOf<ReadonlyStore<TableStore<Invoice>>['value']>().toEqualTypeOf<
        Signal<Invoice[]>
      >();
    });

    // -------------------------------------------------------------------------------------
    // withComputed() (#36) — both placements, not-any, trap 3. Reuses this describe block's
    // own fixtures (`Invoice`, `invoiceColumns`, `withA`/`withB`) rather than duplicating them.
    // -------------------------------------------------------------------------------------

    it('case 26 — a top-level withComputed() block adds a typed signal member, not widened to any', () => {
      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withA(),
          withComputed((s) => ({ n: computed(() => s.a()) })),
        ),
      );

      expectTypeOf(table.n).toEqualTypeOf<Signal<number>>();
      expectTypeOf(table).not.toBeAny();
      expectTypeOf<keyof typeof table>().toEqualTypeOf<'a' | 'n' | keyof TableStore<Invoice>>();
    });

    it('case 27 — the block parameter is a ReadonlyStore: .update is stripped, reads pass through', () => {
      const readonlyCheck = withComputed<TableStore<Invoice>, { n: Signal<number> }>((s) => {
        expectTypeOf(s.value).toEqualTypeOf<Signal<Invoice[]>>();
        // @ts-expect-error — ReadonlyStore strips `.update` from the `value` WritableView (D28).
        s.value.update((rows) => rows);
        expectTypeOf(s.rows).toEqualTypeOf<Signal<Invoice[]>>();
        return { n: computed(() => s.value().length) };
      });

      void readonlyCheck;
    });

    it('case 28 — a block placed before a later feature does not see that feature’s member yet (D25)', () => {
      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withA(),
          withComputed((s) => {
            // @ts-expect-error — `b` is contributed by `withB()`, composed after this block.
            void s.b;
            return { n: computed(() => s.a()) };
          }),
          withB(),
        ),
      );

      expectTypeOf(table.n).toEqualTypeOf<Signal<number>>();
    });

    it('case 29 — a feature composed after a withComputed() block sees its contributed member', () => {
      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withA(),
          withComputed((s) => ({ n: computed(() => s.a()) })),
          createTableFeature((input) => {
            expectTypeOf(input.n).toEqualTypeOf<Signal<number>>();
            return {};
          }),
        ),
      );

      void table;
    });

    it('case 30 — withComputed() used as a trailing derive block sees its own feature’s member', () => {
      // Explicit type args: not consumed inline by a `createTable()` call, so there is no
      // contextual type for `createTableFeature` to infer `In` from.
      const withComputedDerived = createTableFeature<
        TableStore<Invoice>,
        { a: Signal<number> },
        { twice: Signal<number> }
      >(
        () => ({ members: { a: signal(1).asReadonly() } }),
        withComputed<TableStore<Invoice> & { a: Signal<number> }, { twice: Signal<number> }>(
          (s) => {
            expectTypeOf(s.a).toEqualTypeOf<Signal<number>>();
            return { twice: computed(() => s.a() * 2) };
          },
        ),
      );

      expectTypeOf(withComputedDerived).toMatchTypeOf<
        Feature<TableStore<Invoice>, { a: Signal<number> } & { twice: Signal<number> }>
      >();

      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withComputedDerived,
        ),
      );

      expectTypeOf(table.twice).toEqualTypeOf<Signal<number>>();
    });

    // Trap 3 at withComputed's own declaration site: the return type is a single
    // `Feature<In, D>`, not an intersection. Case 19 asserts the same of the derive helper.
    it('case 31 — trap 3: withComputed() returns one Feature, not an intersection', () => {
      const fn = (s: ReadonlyStore<TableStore<Invoice>>): { n: Signal<number> } => ({
        n: computed(() => s.totalRowCount()),
      });

      const feature = withComputed<TableStore<Invoice>, { n: Signal<number> }>(fn);

      expectTypeOf(feature).toEqualTypeOf<Feature<TableStore<Invoice>, { n: Signal<number> }>>();
      expectTypeOf(feature).not.toBeAny();
    });

    it('case 32 — a second withComputed() block reads the first block’s member, typed', () => {
      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withA(),
          withComputed((s) => ({ n: computed(() => s.a()) })),
          withComputed((s) => {
            expectTypeOf(s.n).toEqualTypeOf<Signal<number>>();
            return { doubled: computed(() => s.n() * 2) };
          }),
        ),
      );

      expectTypeOf(table.doubled).toEqualTypeOf<Signal<number>>();
    });

    it('case 33 — an earlier withComputed() block reading a later block’s member is a compile error (D25)', () => {
      const earlyBlock = withComputed<
        TableStore<Invoice> & { a: Signal<number> },
        { n: Signal<number> }
      >((s) => {
        // @ts-expect-error — `later` is contributed by a withComputed() block composed after this one.
        void s.later;
        return { n: computed(() => s.a()) };
      });

      void earlyBlock;
    });

    it('case 34 — the block parameter sees core renderRows and totalRowCount signals', () => {
      const sees = withComputed<TableStore<Invoice>, { n: Signal<number> }>((s) => {
        expectTypeOf(s.renderRows).toEqualTypeOf<Signal<RenderRow<Invoice>[]>>();
        expectTypeOf(s.totalRowCount).toEqualTypeOf<Signal<number>>();
        return { n: computed(() => s.totalRowCount()) };
      });

      void sees;
    });

    // -------------------------------------------------------------------------------------
    // composeFeatures() (#37) — composite slots, nesting, the arity escape hatch, not-any.
    // Same fixtures as above; `withC` is the third contribution nesting needs.
    // -------------------------------------------------------------------------------------

    function withC(): Feature<
      TableStore<Invoice> & { a: Signal<number> } & { b(): void },
      { c: Signal<boolean> }
    > {
      return createTableFeature(() => ({ members: { c: signal(false).asReadonly() } }));
    }

    /** The case 35 composition — a composite in slot 1, a plain feature reading it in slot 2.
     * Shared with case 39, which asserts the same table is not `any`. */
    function composeCompositeTable() {
      return TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          composeFeatures(withA(), withB()),
          createTableFeature((input) => {
            expectTypeOf(input.a).toEqualTypeOf<Signal<number>>();
            expectTypeOf(input.b).toEqualTypeOf<() => void>();
            return { members: {} };
          }),
        ),
      );
    }

    it('case 35 — a following slot sees the composite’s full contribution', () => {
      const table = composeCompositeTable();

      expectTypeOf<keyof typeof table>().toEqualTypeOf<'a' | 'b' | keyof TableStore<Invoice>>();
    });

    it('case 36 — an inner feature sees earlier inners and the slot before the composite', () => {
      // `withB` declares `In` as `TableStore<Invoice> & { a }` — that it type-checks as inner
      // slot 1 of a composite placed *after* `withA()` is the compile assertion itself.
      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withA(),
          composeFeatures(
            withB(),
            createTableFeature((input) => {
              expectTypeOf(input.a).toEqualTypeOf<Signal<number>>();
              expectTypeOf(input.b).toEqualTypeOf<() => void>();
              return { members: {} };
            }),
          ),
        ),
      );

      void table;
    });

    it('case 37 — a nested composite flattens into the outer slot’s contribution', () => {
      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          composeFeatures(withA(), composeFeatures(withB(), withC())),
          createTableFeature((input) => {
            expectTypeOf(input.a).toEqualTypeOf<Signal<number>>();
            expectTypeOf(input.b).toEqualTypeOf<() => void>();
            expectTypeOf(input.c).toEqualTypeOf<Signal<boolean>>();
            return { members: {} };
          }),
        ),
      );

      expectTypeOf<keyof typeof table>().toEqualTypeOf<
        'a' | 'b' | 'c' | keyof TableStore<Invoice>
      >();
    });

    it('case 38 — the arity escape hatch: 15 inner features per composite, nestable', () => {
      // `{ members: {} }` contributes `{}`, not `object` — case 23 guards why that matters.
      const inert = createTableFeature((store: TableStore<Invoice>) => {
        void store;
        return { members: {} };
      });

      // (a) 15 inner features in one slot.
      const fifteen = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          composeFeatures(
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
            inert,
          ),
        ),
      );
      void fifteen;

      // (b) nesting escapes the cap entirely — 16 features reachable through one slot.
      const sixteen = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          composeFeatures(
            composeFeatures(
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
              inert,
            ),
            withA(),
          ),
        ),
      );

      expectTypeOf(sixteen.a).toEqualTypeOf<Signal<number>>();

      // (c) a 16th *direct* inner argument still matches no overload (mirrors case 22).
      composeFeatures(
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        inert,
        // @ts-expect-error — composeFeatures caps at 15 inner features, same as createTable.
        inert,
      );
    });

    it('case 39 — a composed store is never widened to any', () => {
      const table = composeCompositeTable();

      expectTypeOf(table).not.toBeAny();
      expectTypeOf(table.a).not.toBeAny();
    });

    it('case 40 — a standalone composite keeps its contribution, but loses the row type', () => {
      const withStandard = composeFeatures(withA(), withB());

      const table = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          withStandard,
          createTableFeature((input) => {
            expectTypeOf(input.a).toEqualTypeOf<Signal<number>>();
            expectTypeOf(input.b).toEqualTypeOf<() => void>();
            return { members: {} };
          }),
        ),
      );

      void table;

      // Known limitation (#44): declared standalone there is no contextual `In`, so
      // `withMatchFlag`'s own `In` falls back to its `Shape` constraint and `RowOf<Shape>`
      // is `unknown` — the same call inline in a slot below recovers `Invoice`.
      const standalone = composeFeatures(
        withMatchFlag((row) => {
          expectTypeOf(row).toEqualTypeOf<unknown>();
          return true;
        }),
      );
      void standalone;

      const inline = TestBed.runInInjectionContext(() =>
        createTable(
          signal<Invoice[]>([]),
          { trackBy: 'id', columns: invoiceColumns },
          composeFeatures(
            withMatchFlag((row) => {
              expectTypeOf(row).toEqualTypeOf<Invoice>();
              return row.status === 'open';
            }),
          ),
        ),
      );
      void inline;
    });

    // Trap 3 at composeFeatures' own declaration site: one `Feature` whose `Out` is the
    // intersection, not an intersection *of features*. Cases 19 and 31 assert the same of the
    // derive helper and of `withComputed()`.
    it('case 41 — trap 3: composeFeatures() returns one Feature, not an intersection', () => {
      expectTypeOf(composeFeatures(withA(), withB())).toEqualTypeOf<
        Feature<TableStore<Invoice>, { a: Signal<number> } & { b(): void }>
      >();
    });
  });
});

describe('focus', () => {
  const rows: Row[] = [
    { id: 'r1', name: 'Ann', status: 'active' },
    { id: 'r2', name: 'Bob', status: 'idle' },
  ];

  it('is null until a target is written', () => {
    expect(makeStore(makeColumns(), rows).focus()).toBeNull();
  });

  it('returns the last target written by moveTo, for header, body row, body cell and panel', () => {
    const table = makeStore(makeColumns(), rows);
    const targets: FocusTarget[] = [
      { area: 'header', columnId: 'name' },
      { area: 'body', rowId: 'r1', columnId: null },
      { area: 'body', rowId: 'r2', columnId: 'status' },
      { area: 'panel', rowId: 'r1' },
    ];

    for (const target of targets) {
      table.focus.moveTo(target);
      expect(table.focus()).toEqual(target);
    }
  });

  it('is reactive: a computed reading focus() updates after moveTo', () => {
    const table = makeStore(makeColumns(), rows);
    const area = computed(() => table.focus()?.area ?? 'none');

    expect(area()).toBe('none');

    table.focus.moveTo({ area: 'header', columnId: 'name' });

    expect(area()).toBe('header');
  });

  it('gives each table its own focus position', () => {
    const first = makeStore(makeColumns(), rows);
    const second = makeStore(makeColumns(), rows);

    first.focus.moveTo({ area: 'header', columnId: 'name' });

    expect(second.focus()).toBeNull();
  });
});

describe('focus.moveTo — unrendered target (#232)', () => {
  const rows: Row[] = [
    { id: 'r1', name: 'Ann', status: 'active' },
    { id: 'r2', name: 'Bob', status: 'idle' },
  ];
  const start: FocusTarget = { area: 'body', rowId: 'r1', columnId: 'name' };

  /** Claims `s.tree` and drops `id` from the render output; the row stays in data/indexById/rows(). */
  function withDroppedRow(id: string) {
    return createTableFeature(() => ({
      renderStages: stageSchema('render', (s) =>
        stage(s.tree, { run: (nodes) => nodes.filter((node) => node.id !== id) }),
      ),
    }));
  }

  function makeFocusedStore(feature?: ReturnType<typeof withDroppedRow>): TableStore<Row> {
    const table = feature
      ? TestBed.runInInjectionContext(() =>
          createTable(signal(rows), { trackBy: 'id', columns: makeRenderColumns() }, feature),
        )
      : makeStore(makeRenderColumns(), rows);
    table.focus.moveTo(start);
    return table;
  }

  function withConsoleErrorSpy(body: (spy: ReturnType<typeof vi.spyOn>) => void): void {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      body(spy);
    } finally {
      spy.mockRestore();
    }
  }

  it.each<[string, FocusTarget, string]>([
    [
      'a body target with an unknown row',
      { area: 'body', rowId: 'missing', columnId: 'name' },
      'missing',
    ],
    [
      'a body target with a hidden column',
      { area: 'body', rowId: 'r2', columnId: 'status' },
      'status',
    ],
    ['a header target with a hidden column', { area: 'header', columnId: 'status' }, 'status'],
    ['a panel target with an unknown row', { area: 'panel', rowId: 'missing' }, 'missing'],
  ])('ignores %s and reports it once', (_label, target, badId) => {
    const table = makeFocusedStore();

    withConsoleErrorSpy((spy) => {
      expect(() => table.focus.moveTo(target)).not.toThrow();

      expect(table.focus()).toEqual(start);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(String(spy.mock.calls[0][0])).toContain(`"${badId}"`);
    });
  });

  it('treats a row present in data but absent from renderRows as unrendered', () => {
    const table = makeFocusedStore(withDroppedRow('r2'));

    withConsoleErrorSpy((spy) => {
      table.focus.moveTo({ area: 'body', rowId: 'r2', columnId: 'name' });

      expect(table.focus()).toEqual(start);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(String(spy.mock.calls[0][0])).toContain('"r2"');
    });
  });

  it.each<[string, FocusTarget]>([
    ['body', { area: 'body', rowId: 'r2', columnId: null }],
    ['panel', { area: 'panel', rowId: 'r2' }],
  ])('moves to a rendered %s target that carries no column id', (_label, target) => {
    const table = makeFocusedStore();

    withConsoleErrorSpy((spy) => {
      table.focus.moveTo(target);

      expect(table.focus()).toEqual(target);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  it('reports each rejected write, not only the first', () => {
    const table = makeFocusedStore();

    withConsoleErrorSpy((spy) => {
      table.focus.moveTo({ area: 'body', rowId: 'missing', columnId: 'name' });
      table.focus.moveTo({ area: 'body', rowId: 'missing', columnId: 'name' });

      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  it('does not track rendered rows or columns when called inside an effect', () => {
    const data = signal<Row[]>(rows);
    const table = TestBed.runInInjectionContext(() =>
      createTable(data, { trackBy: 'id', columns: makeRenderColumns() }),
    );
    let runs = 0;
    TestBed.runInInjectionContext(() =>
      effect(() => {
        runs++;
        table.focus.moveTo(start);
      }),
    );
    TestBed.tick();
    expect(runs).toBe(1);

    data.update((current) => [...current, { id: 'r3', name: 'Cy', status: 'idle' }]);
    TestBed.tick();

    expect(runs).toBe(1);
  });

  it('reports an unrendered target even when ngDevMode is false', () => {
    const table = makeFocusedStore();
    const previous = getNgDevMode();
    setNgDevMode(false);
    try {
      withConsoleErrorSpy((spy) => {
        table.focus.moveTo({ area: 'body', rowId: 'missing', columnId: 'name' });

        expect(table.focus()).toEqual(start);
        expect(spy).toHaveBeenCalledTimes(1);
      });
    } finally {
      setNgDevMode(previous);
    }
  });
});

describe('focus.focusRequests (#232)', () => {
  const rows: Row[] = [{ id: 'r1', name: 'Ann', status: 'active' }];
  const header: FocusTarget = { area: 'header', columnId: 'name' };
  const rejected: FocusTarget = { area: 'body', rowId: 'missing', columnId: 'name' };

  it('increments focusRequests on an accepted moveTo with focusElement: true', () => {
    const table = makeStore(makeColumns(), rows);
    expect(table.focus.focusRequests()).toBe(0);

    table.focus.moveTo(header, { focusElement: true });

    expect(table.focus.focusRequests()).toBe(1);
  });

  it('counts repeated identical focusElement requests separately', () => {
    const table = makeStore(makeColumns(), rows);

    table.focus.moveTo(header, { focusElement: true });
    table.focus.moveTo(header, { focusElement: true });

    expect(table.focus.focusRequests()).toBe(2);
  });

  it.each<[string, FocusMoveOptions | undefined]>([
    ['a write with no options', undefined],
    ['a write with focusElement: false', { focusElement: false }],
  ])('does not increment focusRequests on %s', (_label, options) => {
    const table = makeStore(makeColumns(), rows);

    table.focus.moveTo(header, options);

    expect(table.focus.focusRequests()).toBe(0);
    expect(table.focus()).toEqual(header);
  });

  it('does not increment focusRequests when moveTo rejects the target', () => {
    const table = makeStore(makeColumns(), rows);
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      table.focus.moveTo(rejected, { focusElement: true });

      expect(table.focus.focusRequests()).toBe(0);
      expect(table.focus()).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it('exposes focusRequests as a reactive signal', () => {
    const table = makeStore(makeColumns(), rows);
    const seen = computed(() => table.focus.focusRequests());
    expect(seen()).toBe(0);

    table.focus.moveTo(header, { focusElement: true });

    expect(seen()).toBe(1);
  });

  it('keeps a separate focusRequests counter per table', () => {
    const first = makeStore(makeColumns(), rows);
    const second = makeStore(makeColumns(), rows);

    first.focus.moveTo(header, { focusElement: true });

    expect(first.focus.focusRequests()).toBe(1);
    expect(second.focus.focusRequests()).toBe(0);
  });
});

describe('focus recovery (#233)', () => {
  const rows: Row[] = makeStatusRows();

  /** Claims `s.filter` and drops the row whose id the signal holds; `data` is untouched. */
  function withHiddenId(id: Signal<string | null>): Feature<TableStore<Row>, object> {
    return createTableFeature(() => ({
      stages: stageSchema<Row>('pipeline', (s) => {
        stage(s.filter, { run: (current) => current.filter((row) => row.id !== id()) });
      }),
    }));
  }

  function setup() {
    const data = signal<Row[]>(rows);
    const table = TestBed.runInInjectionContext(() =>
      createTable(data, { trackBy: 'id', columns: makeColumns() }),
    );
    return { data, table };
  }

  it('keeps the focused column id when columns are reordered', () => {
    const { table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r2', columnId: 'status' });

    table.columns.update(reorderColumns(['status', 'name']));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r2', columnId: 'status' });
  });

  it('moves focus to the row now at the old index when the focused row is deleted', () => {
    const { data, table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r2', columnId: 'status' });

    data.update((current) => current.filter((row) => row.id !== 'r2'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r3', columnId: 'status' });
  });

  it('clamps to the last row when the focused last row is deleted', () => {
    const { data, table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r3', columnId: 'name' });

    data.update((current) => current.filter((row) => row.id !== 'r3'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r2', columnId: 'name' });
  });

  it('moves focus to the row now at the old index when the focused row is filtered out', () => {
    const data = signal<Row[]>(rows);
    const hidden = signal<string | null>(null);
    const table = TestBed.runInInjectionContext(() =>
      createTable(data, { trackBy: 'id', columns: makeColumns() }, withHiddenId(hidden)),
    );
    table.focus.moveTo({ area: 'body', rowId: 'r2', columnId: 'status' });

    hidden.set('r2');
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r3', columnId: 'status' });
  });

  it('follows the focused row id and column when sorting moves it', () => {
    const data = signal<Row[]>(rows);
    const table = TestBed.runInInjectionContext(() =>
      createTable(data, { trackBy: 'id', columns: makeColumns() }, withReversibleSort()),
    );
    table.focus.moveTo({ area: 'body', rowId: 'r1', columnId: 'name' });

    table.toggleReverse();
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: 'name' });
  });

  it('moves focus to the first header cell when the table becomes empty', () => {
    const { data, table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r2', columnId: 'status' });

    data.set([]);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'header', columnId: 'name' });
  });

  it('moves focus to the column now at the old index, clamped, when the focused column is hidden', () => {
    const { table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r1', columnId: 'status' });

    table.columns.update(toggleColumnHidden('status'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: 'name' });
  });

  it('applies the column rule to header targets', () => {
    const { table } = setup();
    table.focus.moveTo({ area: 'header', columnId: 'name' });

    table.columns.update(toggleColumnHidden('name'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'header', columnId: 'status' });
  });

  it('degrades to null, without throwing, when no valid target remains', () => {
    const { table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r1', columnId: 'name' });

    expect(() => {
      table.columns.update(toggleColumnHidden('name'));
      table.columns.update(toggleColumnHidden('status'));
      TestBed.tick();
    }).not.toThrow();

    expect(table.focus()).toBeNull();
  });

  it('keeps row focus (columnId null) when the focused row is deleted', () => {
    const { data, table } = setup();
    table.focus.moveTo({ area: 'body', rowId: 'r2', columnId: null });

    data.update((current) => current.filter((row) => row.id !== 'r2'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r3', columnId: null });
  });
});

describe('focus recovery — collapse (#233)', () => {
  const US_HEADER_ID = 'group:>region:string:US';
  const US_ELECTRONICS_HEADER_ID = 'group:>region:string:US>category:string:Electronics';

  function makeFlatColumns(): ColumnSet<FlatRow, readonly ColumnDecl<FlatRow, string, unknown>[]> {
    return createColumns(noData<FlatRow>(), (col) => [col('name')]);
  }

  function makeGroupingColumns(): ColumnSet<
    GroupingMockRow,
    readonly ColumnDecl<GroupingMockRow, string, unknown>[]
  > {
    return createColumns(noData<GroupingMockRow>(), (col) => [
      col('region', { label: 'Region' }),
      col('category', { label: 'Category' }),
    ]);
  }

  // Render order: r1(0), c1(1), g1(2), c2(1), r2(0).
  function setupTree() {
    const data = signal<FlatRow[]>(makeFlatRows());
    const table = TestBed.runInInjectionContext(() =>
      createTable(
        data,
        { trackBy: 'id', columns: makeFlatColumns() },
        withTree({ parentId: (row) => row.parentId, initial: ['r1', 'c1'] }),
      ),
    );
    return { data, table };
  }

  function setupGrouping(groupBy: string[]) {
    return TestBed.runInInjectionContext(() =>
      createTable(
        signal<GroupingMockRow[]>(mockGroupingRows),
        { trackBy: mockGroupingTrackBy, columns: makeGroupingColumns() },
        withGrouping({ initial: groupBy }),
        withTree(),
      ),
    );
  }

  it('moves focus to the parent row when collapsing it hides the focused child', () => {
    const { table } = setupTree();
    table.focus.moveTo({ area: 'body', rowId: 'c2', columnId: 'name' });

    table.tree.collapse(['r1']);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: null });
  });

  it('skips a hidden ancestor and continues to the nearest rendered one on collapse-all', () => {
    const { table } = setupTree();
    table.focus.moveTo({ area: 'body', rowId: 'g1', columnId: 'name' });

    table.tree.collapse();
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: null });
  });

  it('treats a group header as an ancestor when its collapse hides the focused row', () => {
    const table = setupGrouping(['region']);
    table.tree.toggle(US_HEADER_ID);
    TestBed.tick();
    table.focus.moveTo({ area: 'body', rowId: 3, columnId: 'region' });

    table.tree.collapse([US_HEADER_ID]);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: US_HEADER_ID, columnId: null });
  });

  it('uses the old-index rule, not the ancestor walk, for a row deleted from data under a tree', () => {
    const { data, table } = setupTree();
    table.focus.moveTo({ area: 'body', rowId: 'c2', columnId: 'name' });

    data.update((current) => current.filter((row) => row.id !== 'c2'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r2', columnId: 'name' });
  });

  it('moves focus to the outer header when its collapse hides a focused inner header', () => {
    const table = setupGrouping(['region', 'category']);
    table.tree.toggle(US_HEADER_ID);
    TestBed.tick();
    table.focus.moveTo({ area: 'body', rowId: US_ELECTRONICS_HEADER_ID, columnId: null });

    table.tree.collapse([US_HEADER_ID]);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: US_HEADER_ID, columnId: null });
  });
});

describe('focus recovery — closed panel (#233)', () => {
  const rows: Row[] = makeStatusRowsPair();

  function setupGrid(columns: ReturnType<typeof makeColumns> = makeColumns()) {
    const data = signal<Row[]>(rows);
    const table = TestBed.runInInjectionContext(() =>
      createTable(data, { trackBy: 'id', columns }, withExpansion()),
    );
    return { data, table };
  }

  function focusOpenPanel(table: ReturnType<typeof setupGrid>['table'], rowId: string): void {
    table.expansion.toggle(rowId);
    table.focus.moveTo({ area: 'panel', rowId });
    TestBed.tick();
  }

  function setupTreegrid() {
    const columns = createColumns(noData<FlatRow>(), (col) => [col('name')]);
    return TestBed.runInInjectionContext(() =>
      createTable(
        signal<FlatRow[]>(makeFlatRows()),
        { trackBy: 'id', columns },
        withTree({ parentId: (row) => row.parentId }),
        withExpansion(),
      ),
    );
  }

  it("moves a panel target to its row's first cell when the panel closes (grid)", () => {
    const { table } = setupGrid();
    focusOpenPanel(table, 'r1');

    table.expansion.collapse(['r1']);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: 'name' });
  });

  it('keeps a panel target while its panel stays open', () => {
    const { table } = setupGrid();
    focusOpenPanel(table, 'r1');

    table.expansion.toggle('r2');
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'panel', rowId: 'r1' });
  });

  it('moves a panel target to row focus when the panel closes (treegrid)', () => {
    const table = setupTreegrid();
    table.expansion.toggle('r1');
    table.focus.moveTo({ area: 'panel', rowId: 'r1' });
    TestBed.tick();

    table.expansion.collapse(['r1']);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: null });
  });

  it('targets the first rendered column, not the first declared one', () => {
    const { table } = setupGrid(makeRenderColumns());
    focusOpenPanel(table, 'r1');

    table.expansion.collapse(['r1']);
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: 'name' });
  });

  it('leaves a panel target alone when withExpansion() is not composed', () => {
    const table = makeStore(makeColumns(), rows);
    table.focus.moveTo({ area: 'panel', rowId: 'r1' });

    expect(() => TestBed.tick()).not.toThrow();

    expect(table.focus()).toEqual({ area: 'panel', rowId: 'r1' });
  });

  it("applies the row rule, not the panel rule, when the panel's row is deleted", () => {
    const { data, table } = setupGrid();
    focusOpenPanel(table, 'r1');

    data.update((current) => current.filter((row) => row.id !== 'r1'));
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r2', columnId: 'name' });
  });

  it('applies the collapse rule to a panel target whose row is hidden, even with the panel open', () => {
    const table = setupTreegrid();
    table.tree.toggle('r1');
    table.expansion.toggle('c1');
    table.focus.moveTo({ area: 'panel', rowId: 'c1' });
    TestBed.tick();

    table.tree.toggle('r1');
    TestBed.tick();

    expect(table.focus()).toEqual({ area: 'body', rowId: 'r1', columnId: null });
  });
});
