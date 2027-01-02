---
title: Selection — decision history
type: decisions-log
capability: selection
date: 2026-12-05
audience: developers
---

# Selection — decision history

**Read this before changing anything about selection.** The contracts — what selection does today — are the state-layer spec [`1-state/features/selection.md`](../1-state/features/selection.md) and the UI-layer spec [`3-ui/directives/selection.md`](../3-ui/directives/selection.md).

This log **restates nothing**. Every row links to the record that holds the rationale and the rejected alternatives. If a row needs a second line, that line belongs in the linked record.

**Numbering is this log's own (`SE1…SEn`)** and is never reused from a source folder. Source `D`-numbers stay in the last column so older cross-references still resolve. SE1–SE23 are the state layer (`withSelection()`), SE24–SE36 the UI-layer drill.

## Source keys

| Key               | Record                                                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **WS**            | [`1-state/work/selection/archive/with-selection/2-decisions.md`](../1-state/work/selection/archive/with-selection/2-decisions.md) — the state-layer `withSelection()` grill                      |
| **SDD**           | [`work/selection-directive-drill/decisions.md`](../work/selection-directive-drill/decisions.md) — #61, the UI-layer drill of `selection.md`                                                      |
| **SDD discovery** | [`work/selection-directive-drill/discovery/range-selection-conventions.md`](../work/selection-directive-drill/discovery/range-selection-conventions.md) — range-select survey across peers      |
| **RSD** | [`docs/discovery/row-schema-decisions.md`](../../../../docs/discovery/row-schema-decisions.md) — the #297 row-schema product decisions (D1–D23) |
| **RSP** | [`1-state/work/core/active/row-schema/1-decisions.md`](../1-state/work/core/active/row-schema/1-decisions.md) — #297 planning decisions (P1–P10) |
| **ADR32** | [ADR-0032](../adr/0032-can-expand-is-a-row-rule.md) — "can expand" is a row rule |

## Decisions

|      | Decision                                                                                                                                               | Date  | Status                                                            | Record     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ----------------------------------------------------------------- | ---------- |
| SE1  | No selection-scope concept: the store holds `RowId`s, "select all" is the caller passing the id set; no dependency on pagination or filtering         | 09-06 | standing                                                          | WS D1      |
| SE2  | `toggle(id)` ships, governed by a per-row `enableMultiRowSelection` predicate (default `true`); single-ness is a rule on the verb, not stored state   | 09-06 | shipped                                                           | WS D2      |
| SE3  | The state ↔ UI seam is not hybrid: a directive may call a verb and reflect signals, never store a fact                                                 | 09-06 | standing                                                          | WS D3      |
| SE4  | The UI spec's select-all-scope blocker is answered by SE1 and struck when the spec is drilled                                                          | 09-06 | shipped · struck by the #61 drill                                 | WS D4      |
| SE5  | Selection is read from the signal, not stamped on `RenderRow`: no `isSelected` field, no render-stage claim                                            | 09-06 | shipped                                                           | WS D5      |
| SE6  | `ngsTableSelectionCheckbox` supports native `<input type="checkbox">` only; component checkboxes use a documented recipe                              | 09-06 | superseded by SE28                                                | WS D6      |
| SE7  | Tri-state ships as `selectionStateOf(ids)`; the caller supplies the denominator                                                                        | 09-06 | shipped                                                           | WS D7      |
| SE8  | `toggle(id)` never checks that the id is data-backed; stale and not-yet-loaded ids stay in the set, staleness is caller-owned                          | 09-06 | shipped · extended 09-08 for restore                              | WS D8      |
| SE9  | `selectionChanged` is a CDK-shaped `Observable<SelectionChange>` with an `added`/`removed` delta; exactly one emission per write verb                  | 09-06 | shipped                                                           | WS D9      |
| SE10 | The shared `RowIdSetChange` convention is not adopted now; `SelectionChange` stays selection-local                                                     | 09-06 | standing                                                          | WS D10     |
| SE11 | `onRowsRemoved` pruning is silent: it prunes `selectedRows` but does not emit `selectionChanged`                                                       | 09-06 | shipped                                                           | WS D11     |
| SE12 | Bulk `removeRow(id[])` and `patchRow(id[], partial)` are out of scope; they become their own ticket                                                    | 09-06 | standing                                                          | WS D12     |
| SE13 | Selection ids are flat: no parent/child cascade, no children accessor, no dependency on `withExpansion()`                                              | 09-06 | standing                                                          | WS D13     |
| SE14 | The multi-select rule constrains every write verb; `select([a, b])` under a false predicate keeps the last id, and throws under `ngDevMode`          | 09-06 | shipped                                                           | WS D14     |
| SE15 | No-op writes emit nothing, and duplicate ids in one call collapse to one entry                                                                         | 09-06 | shipped                                                           | WS D15     |
| SE16 | `initialSelection?: RowId[]` seeds the signal directly; construction emits nothing; `selectionChanged` is a non-replaying `Subject`                    | 09-06 | shipped                                                           | WS D16     |
| SE17 | `selectionChanged` completes in `onDestroy`                                                                                                            | 09-06 | shipped                                                           | WS D17     |
| SE18 | Write verbs take `{ emitEvent: false }` for a silent write, covering async restore                                                                     | 09-06 | shipped                                                           | WS D18     |
| SE19 | `withSelection()` will declare a `selection` snapshot slice when persistence is built, writing through the silent path; it ships no persistence now   | 09-06 | accepted, not built                                               | WS D19     |
| SE20 | Row selectability ships as `enableRowSelection`, a write-path gate: gates `toggle`, `select` and the seed, never `deselect`; no reconcile             | 09-09 | shipped · `enableRowSelection` form replaced by SE39 | WS D58     |
| SE21 | `selectAllIds(table, { includeHidden })` ships as a standalone helper, never a `withSelection()` config or method                                      | 09-11 | shipped                                                           | WS D59     |
| SE22 | A write blocked by `enableRowSelection` is a silent no-op: no throw, no warn                                                                           | 09-12 | shipped · `enableRowSelection` form replaced by SE39 | WS D60     |
| SE23 | `isSelectable(id)` ships as a read method exposing the SE20 predicate; the caller pre-filters before `selectionStateOf`                                | 09-12 | shipped · `enableRowSelection` form replaced by SE39 | WS D61     |
| SE24 | The UI drill covers selection's full ADR-0029 a11y contract, range select included — each category decided or marked not applicable                    | 11-28 | standing                                                          | SDD D1     |
| SE25 | `ngsTableRow` binds `aria-selected` whenever `withSelection()` is composed; absent on unselectable rows; no dependency on a checkbox directive         | 11-28 | accepted, not built                                               | SDD D2     |
| SE26 | `aria-multiselectable="true"` unless `enableMultiRowSelection` is the literal `false`; a per-row function counts as multi and is never evaluated      | 11-28 | accepted, not built                                               | SDD D3     |
| SE27 | Select-all counts selectable ids only: filtered through `isSelectable` before state and before the write                                               | 11-28 | accepted, not built                                               | SDD D4     |
| SE28 | Two directives expose `checked`/`indeterminate`/`disabled`/`toggle` via `exportAs`; any checkbox binds them; native inputs are wired automatically    | 11-28 | accepted, not built · supersedes SE6                              | SDD D5     |
| SE29 | Select-all in single mode is harmless: `disabled()` true, `toggle()` a no-op, one dev warning, no throw                                                | 11-28 | accepted, not built                                               | SDD D6     |
| SE30 | The range anchor lives in the `withSelection()` store: `anchor()` plus `selectRange(toId)`; overrides the product doc's directive-layer anchor        | 11-28 | accepted, not built                                               | SDD D7     |
| SE31 | The shared table announcer is its own issue; selection states only which writes announce and the default text                                          | 11-28 | open · tracked in #286                                            | SDD D8     |
| SE32 | Range selection follows the agreed convention: inclusive ends, display order, unselectable rows skipped, id anchor, plain toggle when the anchor is gone | 11-28 | accepted, not built                                               | SDD D9     |
| SE33 | Fixed anchor: `selectRange` never moves it, consecutive runs replace each other (grow and shrink), and a range always selects                          | 11-28 | accepted, not built                                               | SDD D10    |
| SE34 | Keys follow the APG grid/treegrid patterns: `Shift+Space`, `Shift+Arrow`, `Ctrl/Cmd+A`; `Shift+Left/Right` unbound                                     | 11-28 | accepted, not built                                               | SDD D11    |
| SE35 | Only bulk changes are announced (range, select-all, `Ctrl/Cmd+A`); a single toggle is not; no selection write moves focus                              | 11-30 | accepted, not built                                               | SDD D12    |
| SE36 | Accessible names are consumer-owned; hidden content and reduced motion are not applicable; failure modes settled (anchor gone, pruned runs, paged rows, one delta per `selectRange`) | 11-30 | accepted, not built                                               | SDD D13    |
| SE37 | A readonly selection checkbox is a built-in selection rule (`selectionReadonly`) that the checkbox directive enforces | 12-18 | superseded by SE38 | RSD D17 |
| SE38 | A readonly selection checkbox is a consumer custom key made with `createRowMetaKey`, not a built-in rule; the library never reads it and writes no `aria-*` for it | 12-19 | shipped | RSD D20, D7 |
| SE39 | Row selectability is the `selectable(p, { when })` row rule in `withSelection({ schema })`; `enableRowSelection` is removed with no alias; several rules AND; no rule allows every row; the write-path gate, silent no-op and `isSelectable` stay | 12-19 | shipped · replaces the `enableRowSelection` form of SE20, SE22, SE23 | RSD D19, D22; ADR32 |
| SE40 | A selected row that a `hidden` rule marks stays selected: selection is the user's data and a rule never clears it | 12-19 | shipped | RSD D21 |
| SE41 | `selectAllIds` skips rows a `hidden` rule marks; `includeHidden: true` returns them along with filtered-out rows | 12-19 | shipped · extends SE21 | RSD D9; RSP P8 |

## Still open

- **SE31** — the cross-cutting announcer is [#286](https://github.com/DvirMon/ng-table/issues/286). Selection's messages (SE35) wait on it for delivery only.
- **SE34** — which event (`keydown` or `keyup`) needs `preventDefault()` for `Shift+Space` on a native checkbox is unverified. A real-checkbox test settles it; amend SE34's record then.
- ~~**Non-expandable rows.**~~ Settled by E65: `expandable(p, { when })` has the same shape as `selectable` (SE39).

## Maintaining this log

1. **Register before archiving.** A decision gets a row here before its work folder moves to `archive/`.
2. **Never renumber, never reuse.** Append with the next free `SE` number; keep the source `D`-number in **Record**.
3. **Supersede forward, never delete.** A reversed row stays; edit its **Status** to name the row that replaced it (`superseded by SE37`), or say which half.
4. **Status vocabulary:** `shipped` · `standing` · `open` · `superseded by SEn` · `accepted, not built`, composed with `·`. Flip a row to `shipped` when its code lands.
