# Which recorded ng-table decisions conflict with row-level rules (`hidden` / `readonly` / `metadata`) on `RenderRow`?

**Date:** 2026-12-16 · **Depth:** standard (repo-only audit; no external sources)

All paths relative to `C:\Users\dmena\git\ng-table\libs\table\`. Status noted per decision: **accepted/active**, **superseded**, **archived**, **spec-only**.

## Answer

Two HARD conflicts, both about _shape_, not intent: (1) `row.metadata(KEY)` as a per-row method / lazy per-row signal reverses ADR-0022 D1/D2 and the "no wrapper objects" invariant [R4b][R15]; (2) a per-row expand/collapse predicate reverses OQ-exp-4 and the `initial`-is-not-a-predicate ruling for the panel [R10][R11]. Reflecting state as **classes** also reverses ADR-0026 §3 [R14]. Everything else is SOFT (amend) or NONE. Multi-writer metadata is **already decided** (reducer-combine, 2026-07-25) — only the shipped code lags [R16][R17].
Fix-shapes that dodge the HARDs: named optional `RenderRow` fields (`hidden`, `readonly`), a free `readRowMeta(row, KEY)` reader, `data-*` presence attrs only, expansion defaults via a feature-contributed `expandedRows` set.

## Method

- Read each Decision + Alternatives in full; Context skipped. Files read directly from the working tree (not git history); status taken from each doc's own header.
- Proposal ambiguity that changes verdicts: does `hidden` **remove** the row from `rows()` or only **flag** it? Verdicts below say which.

## Comparison — verdict per decision

| #   | Decision (status)                                                               | Touches                              | Verdict                                           |
| --- | ------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| 1   | ADR-0017 engine-owned prune (accepted; D2 superseded by ADR-0023)               | `hidden` word; rule-driven collapse  | NONE (flag-only) / SOFT (if rule feeds expansion) |
| 2   | ADR-0016 filtering predicate list (superseded same day)                         | `hidden` that removes rows           | NONE (flag-only) / SOFT→HARD (if removes rows)    |
| 3a  | ADR-0022 `cells` + Alt 3 — named fields `hidden`/`readonly`                     | `RenderRow` extension                | SOFT                                              |
| 3b  | ADR-0022 D1/D2 — per-row signals, `row.metadata(KEY)` method                    | row shape/cost                       | **HARD**                                          |
| 4   | ADR-0028 parent-link slot (accepted)                                            | accumulating slot precedent          | NONE                                              |
| 5   | Row-editing O10/D22 (active; features doc)                                      | `readonly`                           | SOFT                                              |
| 5b  | Row-editing O23/D35 `applyEditable` (open, active)                              | row rule vs imperative write         | NONE, but a warning                               |
| 6   | OQ-exp-4 + `initial` not a predicate (accepted, product doc)                    | per-row expand rule                  | **HARD** (panel) / SOFT (tree)                    |
| 7   | Selection D58/D61 (archived log + live feature doc)                             | `readonly`/`hidden` vs selectability | SOFT                                              |
| 8   | Column metadata single-writer (implemented; direction already reversed in spec) | merge policy                         | SOFT                                              |
| 8b  | Column metadata "free function, not method" (implemented)                       | `row.metadata(KEY)`                  | **HARD** (same as 3b)                             |
| 9   | ADR-0026 headless styling (accepted)                                            | host attrs / classes                 | NONE for `data-*`; **HARD** for classes           |
| 10  | ADR-0029 directives own a11y (accepted)                                         | consumer `aria-*` reflection         | SOFT                                              |
| 11  | ADR-0020 §137 Signal Forms reducer "does not transfer"                          | reducers                             | NONE                                              |
| 12  | Rename column `visible`→`hidden`                                                | public `ColumnDef.visible`           | NONE found (no recorded decision)                 |

## Evidence — per decision

### 1. ADR-0017 — engine-owned descendant prune

Status: accepted 2026-09-16; **D2 (the `'prune'` stage) superseded 2026-09-20 by ADR-0023**; D1/D3/D4 stand [R1:13-19].
Decision quote: "The engine stores no collapse state. A feature contributes a read-only `Signal<ReadonlySet<RowId>>` through `TableFeatureSpec.expandedRows` — its own set, uninverted. A row is hidden iff `parentId` is set and absent from every contributed set, **provided at least one feature contributed the slot**; zero contributors is a no-op" [R1:34-38].
Alternative rejected: "Contribute an inverted _collapsed_ set. Needs the full universe of expandable ids before the pass that produces them; no feature has it." [R1:53]

- Touches: the word "hidden" (ADR means _collapsed-away descendant_, proposal means _consumer-hidden row_) and rule-driven collapse.
- Verdict: NONE if a rule only feeds a feature's own contributed set (the slot stays feature-owned, engine stores nothing). A rule-driven _collapsed_ set is the rejected inverted set; contribute the **expanded** set. Name clash: two meanings of "hidden" on one `RenderRow` — pick distinct names or document.
- Rested on: no engine collapse state; slot union needs no precedence because id universes are disjoint [R1:40-41]. Still holds. ADR-0023 keeps stamping rule: `isExpanded` only when a feature contributed the slot [R3:101-104] — a precedent for conditional field stamping that `hidden`/`readonly` can follow.

### 2. ADR-0016 — filter model is the consumer's

Status: **superseded 2026-09-14** by R50–R56 (#89); current contract in `docs/1-state/features/filtering.md` [R2:3-5].
Quote of what the successor settled: "The **raw-predicate escape hatch this ADR enabled has no replacement** (R54): a predicate with no criterion is a _scope_, not a filter, and a scope is expressed by narrowing the rows signal passed into `createTable()`" [R2:62-65].

- Touches: only if `hidden(path,{when})` **drops** rows from `rows()`.
- Verdict: NONE if `hidden` is a flag on `RenderRow` (row still counted, paginated, selectable-by-id). If it removes rows it is a raw predicate with no criterion: SOFT→HARD against R54 and must pick a pipeline stage position (ADR-0020 anchors). Decide flag-vs-remove first.
- Rested on: one place owns "which rows survive". Still holds.

### 3. ADR-0022 — resolved cell values on the render row

Status: accepted 2026-09-19 [R4:3-4].
Quotes:

- D1/D2: "per-cell signals would add N×M graph nodes and buy no extra memoization. A lazy `cellsOf` cannot live on `RenderRow` without allocating a closure per row — which breaks \"`rows()` never returns wrapper objects\"" [R4:39-43]
- Alt 3 rejected: "A forms-like cell object (value + dirty/touched/valid/disabled). Rejected — D4 … Extension path if cell-level state is ever wanted: a feature contributes its own optional `RenderRow` field, the way `isExpanded`/`hasChildren`/`aggregates` already do, rather than thickening `cells`." [R4:86-90]
- **3a SOFT:** `row.hidden`, `row.readonly` as named optional fields **is the sanctioned extension path** (note: ADR text says _a feature contributes_; the proposal has the table schema contribute — widen the sentence). Needs ADR-0022 amendment, plus add the names to the `Omit` list in `RenderNode` because they are stamped after the render IR [R19:8-19].
- **3b HARD:** "lazily computed signal per row" + `row.metadata(KEY)` is a per-row closure/signal — the exact shape D1/D2 rejected, and ADR-0022's cost argument (N×M nodes) applies with N rows × K keys. Eager, resolved plain values stamped in the existing `renderRows` computed passes the ADR. Rested on: memo boundary is `renderRows`; still holds.
- Also: eager stamping means each rule dependency recomputes all render rows (same accepted cost as `columns()` dep [R4:94-95]).

### 4. ADR-0028 — tree parent-link slot

Status: accepted (undated ADR; shipped). "contributes a parent-link slot … using the same pattern as `expandedRows`"; "`ctx.parentOf` is a lazy getter, so a factory reads it inside stages, methods or computeds, never in its body" [R5:3,16]; "`withFiltering()` contributes the set of context-row ids as an accumulating engine slot, which the engine stamps as `RenderRow.isContextRow`" [R5:17].

- Verdict: NONE — it is precedent _for_ the proposal (accumulating slot → engine-stamped `RenderRow` field). A row-rule slot copies this pattern. Code side: `PIPELINE_BEHAVIOR_KEYS` lists `'stages','renderStages','columnRules','expandedRows','contextRows','parentLink'`; a new slot must be added there or a derive block can declare it [R20:61-69].

### 5. Row-editing O10 / D22 (per-cell readonly/disabled)

Status: **active** work log (`1-state/work/row-editing/active/with-row-editing/`) and live feature doc.
Quotes: "Consumer schema, not column config and not store state: `applyEach` + `disabled()` / `applyWhen`. No `ColumnDef` field exists for this and none is planned." [R6:100-103]. "**O10 answers itself** — per-cell readonly/disabled is declared once via `applyEach` + `disabled()`/`applyWhen`. No `ColumnDef` field, no store involvement." [R7:209-210]. Rationale: per-row alternative needs a writable signal per row; "`applyEach` answers O10 without a `ColumnDef` field" [R7:358-362]. Resolver `fieldFor(form, table, rowId)` rejected because it "would force `MaybeFieldTree` into the public API types, leaking `@angular/forms/signals` into a library that has no forms dependency." [R6:121-123]

- Verdict: SOFT. The proposal adds a **table-side** `readonly` (consumer says "don't edit this row") on `RenderRow`, not a `ColumnDef` field and not a forms dependency, so both rejected alternatives stay rejected. It does reverse "no store involvement / none planned" and creates a second source of truth beside the Signal Forms `disabled()` — amend O10 to say which wins (library `readonly` gates `beginEdit`; forms `disabled()` is validation/cell-level). Keep the proposal's own wording: readonly ≠ validation-driven disabled.
- Rested on: avoid a forms dependency and a per-row writable signal. Holds; plain boolean stamp has neither.

### 5b. Row-editing O23 / D35 — declarative `applyEditable({ when })`

Status: **open question O23**, parked, blocked on G4 [R7:1038-1041]. Quote: "a declarative rule on the schema, mirroring `applyVisible()` … Three collisions": "**Unclosable rows.** D2's accepted consequence is that the rule wins over the imperative write … `endEdit(id)` is a no-op while the predicate holds" [R7:1083-1106]. Also its constraint: "never let a rule and an imperative write share one signal" (D1 of the effect-free-column-reactivity log, quoted by D35) [R7:1089-1092].

- Verdict: NONE (different direction — `readonly` blocks, `applyEditable` forces open). But the rule-vs-imperative-write collision applies to **any** rule-driven expansion default (see 6): do not let a rule and `toggle()` write one signal; use base set + rule overlay, with `open` a computed over both.

### 6. Expansion: OQ-exp-4 and `initial`

Status: OQ-exp-4 "resolved 2026-09-30" in the product doc [R10:475]; `initial` contract in the live feature doc.
Quotes: "**consumer-owned, no library gate.** … The library holds only the open set and its signals: no per-row predicate, no `isExpandable(id)`. Unlike selection's D58, whose gate reads the row's own lock state." [R10:475-479]. Recipe: template hides the chevron per row; "expand-all passes filtered ids, `expand(rows().filter(hasDetail).map(trackBy))`" [R10:479-481].
`initial`: "Deliberately not a `Signal<RowId[]>` and not a predicate … storing a signal forces an answer to \"what happens when it emits again?\" that has no good answer (the two-writer problem), and a predicate presumes the condition lives in row data, which is only one of the real cases." [R11:146-150]

- Verdict **HARD for `withExpansion()` (panel):** a per-row rule driving open/closed is a per-row predicate plus a reactive seed — both explicitly refused. **SOFT for `withTree()`:** `isExpandable?: (row: TRow) => boolean` already exists (toggle visibility, lazy children) [R12:78-81], so a row predicate for _can-expand_ has precedent; `initial` is still a plain array read once [R12:83-84]. A rule for _default-open_ needs its own ADR superseding the `initial` paragraph.
- Rested on: the consumer owns panel eligibility (data lives in consumer content); two-writer ambiguity. The two-writer reasoning still holds; the eligibility reasoning weakens if the predicate is read off the row the table already has.

**Current expansion default state (answers the user's note):**

- Zero contributors ⇒ "everything expanded" is a no-op prune [R1:36-38].
- `withExpansion()`/`withTree()` composed: open set seeded from `initial` (optional, read once, emits nothing) [R11:135-143][R12:65,83]; with no `initial` the open set starts empty, so every row is **collapsed** (inferred from optional `initial?`; no line states "default empty" — see Unverified).
- Expand-all: `expand()` with no `ids` = every row in `rows()`, unioned with what's open [R11:86-88,95]; tree variant scans flat data for `parentId` links [R11:88].

### 7. Selection D58 / D61 — `enableRowSelection`

Status: D58 in **archived** log `1-state/work/selection/archive/with-selection/2-decisions.md`; contract live in `1-state/features/selection.md`.
Quotes: "a rule on the write verbs, never stored state — resolved per row, inside each write" [R8:85-86]. Rejected alternative: "leaving it to the consumer (a `disabled` checkbox in their own markup) … Two hand-maintained copies of one fact." [R13:155-159]. UI consequence: "`ngpTableSelectionCheckbox` binds `[disabled]` from this predicate … renders the control disabled rather than hiding it (`aria-disabled`, still focusable)" [R13:161-164].

- Verdict: SOFT. No direct reversal. Two pressures: (a) a table-wide `readonly`/`hidden` flag the consumer also wires to checkboxes is the rejected "two copies of one fact" — keep `enableRowSelection` the single owner, or have selection read the same rule key; (b) selection renders **disabled, not hidden** — `hidden` must not imply "unselectable/no checkbox". Selection is write-path, never stored state; a row-rule `readonly` must stay out of `selectedRows()`.
- Rested on: single source of truth for the write path. Still holds.

### 8. Column metadata: single-writer; reducer reversal; method vs free function

Status: implemented; the reducer core is spec-only; direction was **decided 2026-07-25** to reverse the throw.
Quotes: "`metadata()` has **no reducer** for consumer keys. Two `metadata()` calls targeting the same `(columnId, key)` pair throw synchronously" [R15:89-92]. "This is a scope cut, not an oversight: the table has no scenario yet where two independent sources need to contribute to the same _consumer_ metadata key. Revisit only if a real multi-writer need surfaces — the fix is adding a reducer to `ColumnMetaKey` itself" [R15:94-98]. `VISIBLE` is "the table's one deliberate multi-writer key" AND-combined [R15:100-107]. Architecture hub: "Conflicting rules … currently throws … Superseded 2026-07-25 — … reducer-combine" [R16:110-120]; techniques: "✅ decided 2026-07-25 — reducer-combine (reverses the earlier settled decision)" [R17:50]; "Multiple `hidden` rules coexist, reduced (visibility = OR: hidden if any rule hides)" [R17:53-55]. Feature specs already accumulate: "merged additively via `foldColumnRules`'s AND reducer, not last-write-wins" [R18:188-191]. Code: the throw is `assertMetadataKeysAreUnique`, `VISIBLE` skipped by identity [R21:112-135].

- **8 SOFT:** proposal's merge policy = implementing the already-decided reducer, with `ColumnMetaKey` carrying the reducer. The "no scenario yet" premise is now false (table schema + features write one key). Update column-metadata.md; no new ADR strictly needed, but recommend one since it changes the public key type.
- **8b HARD (method form only):** "`.metadata(key)` as an instance method doesn't fit … it would require turning `ColumnDef` into a class" → chose "a **free function**, `readColumnMeta(column, key)` … consistent with `updateColumns`/`updateRows`" [R15:129-148]. Same logic applies to `RenderRow` (plain data, "`rows()` never returns wrapper objects") — so `row.metadata(KEY)` as a method reverses that resolution. A free `readRowMeta(row, KEY)` over a `meta` map is consistent.
- **Rename `visible`→`hidden` (12):** no ADR in `docs/adr/**` records a name for it (grep of `rename.*visible`, `hidden`, `readonly` over ADRs: no hit on a decision). Public `ColumnDef.visible` and `stateOf` (`Pick<ColumnDef,'visible'|'label'|'meta'>`) [R15:62-72] would break; inversion changes the combiner from AND to OR (matches R17:53-55). `VISIBLE` key is unexported [R15:114-116], so blast radius is `ColumnDef`, `visible()`/`visibleAsync()`, `stateOf`, `setColumnVisible`. Not checked: story hosts and `docs/1-state/columns.md` usage.

### 9. ADR-0026 — headless styling contract

Status: accepted 2026-09-23 (+ FLIP amendment, same date).
Quotes: "**State goes out only as `data-*` attributes** on the directive host. A true/false state is signalled by **presence** (`""` or absent), never `=\"true\"`/`=\"false\"`; an enumerated state carries its value" [R14:37-40]. "**No inline styles and no library-bound classes.**" [R14:47]. Rejected: "**Classes for state** … mixes two state channels; ng-primitives binds no classes; data attributes compose with Tailwind data-variants." [R14:85-88]. "new state = new `data-*`" [R14:129-131].

- Verdict: NONE for `data-*` reflection (the proposal's styling access point _is_ this contract; booleans must be presence-only, so `data-hidden`/`data-readonly`, not `="true"`). **HARD for "attributes/classes"** — classes reverse §3 and the rejected alternative. Consumer metadata with a typed value (non-boolean) would be an enumerated `data-<key>="value"` — fine; but arbitrary consumer keys are new, unnamed public hooks (ADR requires "each sheet lists its tokens"; "Docs mark each variable").
- Inline custom property on the row is already allowed: `[style.--ngp-table-row-depth]` [R22:39] (output property; contract §2).

### 10. ADR-0029 — directives own accessibility

Status: accepted 2026-10-01. Quote: "Every feature's directives (core table/row/cell …) own accessibility completely and by default … The consumer owns: (a) the visual side … (b) product-specific text … (c) very specific cases a directive cannot know, opted into explicitly." [R23:12-16]; category 2 lists `aria-sort`, `aria-expanded`, `aria-controls`, `aria-selected`, `aria-level`, `aria-rowindex` as directive-owned [R23:24]; "State hooks (`data-*`) for anything the consumer styles" [R23:40].

- Verdict: SOFT. Reflecting `readonly`/`hidden` as `data-*` is fine. Reflecting arbitrary consumer metadata onto `aria-*` hands a11y wiring to the consumer's metadata — case (c) at best. If the library maps `readonly`→`aria-readonly` or `hidden`→`aria-hidden`, the library owns it and must list it in the row's nine-category a11y contract [R23:64]. Whether `aria-readonly` is valid on `role="row"` was not checked.

### 11. ADR-0020 §137 — Signal Forms reducer model

Status: accepted. Quote: "Leaning on Angular Signal Forms' reducer model … does not transfer. Signal Forms has no ordering primitive at all, but only because every multi-contributor slot is commutative (`list`/`min`/`max`/`or`/`and`). A row-transform chain is non-commutative" [R24:137-141].

- Verdict: NONE. Supports the proposal: per-key metadata reducers are the commutative case the ADR says Signal Forms handles. Rule-driven keys must declare a commutative reducer; any rule that must run in order belongs in a stage, not a key.

### Row directive — what exists today

- File: `src/directives/ngp-table-row.directive.ts`; selector `tr[ngpTableRow], div[ngpTableRow]` [R22:30].
- Input: `ngpTableRow: InputSignal<RenderRow<TRow>>` (required) [R22:44] — so it already receives the full `RenderRow`.
- Host today: `role="row"`, `[attr.data-row-kind]`, `[attr.data-depth]`, `[attr.aria-rowindex]` (index+1), `[attr.tabindex]` (treegrid only), `[style.--ngp-table-row-depth]` [R22:32-40]. Exposes `rowId`, `isGroupHeader` signals [R22:47-49].
- It reads no `RenderRow` rule/meta field and sets no `data-hidden`/`data-readonly`. Tree rows have a second directive (`ngp-table-tree-row.directive.ts`, not read) — it owns `aria-expanded`/`aria-level` per ADR-0030 as cited in ADR-0029 [R23:24]. A shared `data-*` reflection should go in the base row directive.

## Synthesis

- **Where decisions disagree with the proposal, the disagreement is about cost and ownership, not capability.** ADR-0022 and column-metadata.md both chose plain data + free functions + eager stamping over per-item signals/methods; they say so with measured reasoning [R4:39-43][R15:129-148]. The proposal's `row.metadata(KEY)` and "lazy signal per row" violate both at once. Eager, `renderRows`-stamped values plus a free reader satisfy both and keep the proposal's behaviour.
- **Where the docs disagree with each other, the proposal sides with the newer one.** Single-writer (shipped) vs reducer-combine (decided 2026-07-25) — code and `column-metadata.md` lag the decision [R15:89][R17:50]. This is the weakest conflict.
- **Expansion is the real fight.** OQ-exp-4 and the `initial` paragraph both reject a per-row predicate for the panel [R10:475-479][R11:146-150]; `withTree()` already ships `isExpandable` [R12:78]. A rule-driven default-open therefore has precedent in tree only, and carries the rule-vs-imperative-write hazard D35 already identified [R7:1089-1092]. Not decidable by this audit: it is a product call.
- **Selection is the model for "row's own lock state" gating** (D58 was explicitly contrasted with OQ-exp-4 [R10:479]). Putting `readonly`/`hidden` beside `enableRowSelection` risks the "two copies of one fact" the D58 rejection names [R13:159]; make selection read the row rule or leave both as-is deliberately.

## Against

- ADR-0022 Alt 3 is evidence the maintainers distrust thickening the row ("rather than thickening `cells`") [R4:89-90]; three new fields plus a meta map thicken `RenderRow` by more than any prior extension.
- `hidden` is already overloaded in ADR-0017's vocabulary (collapsed descendants) [R1:36]; reusing it for consumer-hidden rows invites bugs.

## Not researched

- `docs/1-state/columns.md`, `docs/0-product/**` other than expansion, ADR-0005/0011/0012/0014/0021/0024/0027/0030 text beyond the quoted lines.
- Story hosts and specs that use `column.visible` (rename blast radius).
- `ngp-table-tree-row.directive.ts` and `ngp-table-cell.directive.ts` bodies; `docs/3-ui/**` row/core directive specs (`3-ui/directives/core.md`, `3-ui/directives/selection.md` had no `disabled`/`aria-disabled` hit for the checkbox).
- Git history: whether any decision was superseded after the files' last edit.
- Prior art outside the repo (Signal Forms `hidden()`/`readonly()` semantics, TanStack/AG Grid row state).

## Unverified

- "Default open set is empty, so everything collapsed" is inferred from `initial?` being optional [R11:51][R12:65] and ADR-0017's zero-contributor rule [R1:36-38]; no line states the default. Confirm in `engine`/`with-expansion.ts` source.
- Whether `aria-readonly`/`aria-hidden` are valid on `role="row"` — not checked against WAI-ARIA.
- ADR-0028 has no `Status:`/date header in the file read; "accepted" is inferred from its shipped slots.
- Whether `docs/adr/**` has any prose on renaming `visible` that the grep patterns missed (patterns: `rename.*visible`, `hidden`, `readonly`, `reducer`, `single-writer`, `headless`).

## Sources

|     | Source                                                                           | Version                          | Verified                                                                                                    |
| --- | -------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| R1  | `docs/adr/0017-engine-owned-descendant-prune.md:13-19`                           | accepted; D2 superseded          | yes — read; D2 superseded by 0023, D1/D3/D4 stand                                                           |
| R1b | `docs/adr/0017-engine-owned-descendant-prune.md:34-41`                           | —                                | yes — read (Decision)                                                                                       |
| R1c | `docs/adr/0017-engine-owned-descendant-prune.md:50-55`                           | —                                | yes — read (Alternatives)                                                                                   |
| R2  | `docs/adr/0016-filtering-takes-a-predicate-list.md:3-5`                          | superseded                       | yes — read                                                                                                  |
| R2b | `docs/adr/0016-filtering-takes-a-predicate-list.md:59-67`                        | —                                | yes — read (Successor, R54)                                                                                 |
| R3  | `docs/adr/0023-tree-shaped-render-ir.md:101-104`                                 | —                                | yes — grep context only; `isExpanded` stamped only when a feature contributed                               |
| R4  | `docs/adr/0022-render-row-cell-values.md:3-4`                                    | accepted 2026-09-19              | yes — read                                                                                                  |
| R4b | `docs/adr/0022-render-row-cell-values.md:39-43`                                  | —                                | yes — read (D1/D2)                                                                                          |
| R4c | `docs/adr/0022-render-row-cell-values.md:86-90`                                  | —                                | yes — read (Alt 3)                                                                                          |
| R4d | `docs/adr/0022-render-row-cell-values.md:94-95`                                  | —                                | yes — read (Consequences)                                                                                   |
| R5  | `docs/adr/0028-tree-parent-link-slot.md:3-17`                                    | no status header                 | yes — read                                                                                                  |
| R6  | `docs/1-state/features/row-editing.md:100-103`                                   | live feature doc                 | yes — read                                                                                                  |
| R6b | `docs/1-state/features/row-editing.md:121-123`                                   | —                                | yes — read                                                                                                  |
| R7  | `docs/1-state/work/row-editing/active/with-row-editing/2-decisions.md:209-210`   | active                           | yes — read (O10 answers itself)                                                                             |
| R7b | `docs/1-state/work/row-editing/active/with-row-editing/2-decisions.md:358-370`   | active                           | yes — grep context                                                                                          |
| R7c | `docs/1-state/work/row-editing/active/with-row-editing/2-decisions.md:1038-1041` | active                           | yes — read (O23)                                                                                            |
| R7d | `docs/1-state/work/row-editing/active/with-row-editing/2-decisions.md:1083-1111` | active                           | yes — read (D35 collisions)                                                                                 |
| R8  | `docs/1-state/features/selection.md:85-101`                                      | live feature doc                 | yes — read                                                                                                  |
| R10 | `docs/0-product/expansion.md:475-483`                                            | product doc, resolved 2026-09-30 | yes — read                                                                                                  |
| R11 | `docs/1-state/features/expansion.md:51-150`                                      | live feature doc                 | yes — read (config, expand-all, `initial`)                                                                  |
| R12 | `docs/1-state/features/tree.md:62-84`                                            | live feature doc                 | yes — read (`isExpandable`, `initial`)                                                                      |
| R13 | `docs/1-state/work/selection/archive/with-selection/2-decisions.md:126-164`      | archived                         | yes — read (D58, rejected consumer-side disabled)                                                           |
| R14 | `docs/adr/0026-headless-styling-contract.md:37-52,85-88,129-131`                 | accepted 2026-09-23              | yes — read                                                                                                  |
| R15 | `docs/2-columns/reference/column-metadata.md:62-148`                             | implemented                      | yes — read (single-writer, `VISIBLE`, free fn)                                                              |
| R16 | `docs/2-columns/architecture.md:110-120`                                         | partially implemented            | yes — read                                                                                                  |
| R17 | `docs/2-columns/reference/signal-forms-techniques.md:50-58`                      | decided 2026-07-25               | yes — grep context                                                                                          |
| R18 | `docs/adr/0003-in-house-table-store-engine.md:188-191`                           | amendment 2026-08-17             | yes — read                                                                                                  |
| R19 | `src/engine/render-stages.ts:5-19`                                               | —                                | yes — read (`RenderNode` omits engine-stamped fields)                                                       |
| R20 | `src/api/create-table-feature.ts:61-69`                                          | —                                | yes — read (`PIPELINE_BEHAVIOR_KEYS`)                                                                       |
| R21 | `src/api/create-columns.ts:112-135`                                              | —                                | yes — read (`assertMetadataKeysAreUnique`)                                                                  |
| R22 | `src/directives/ngp-table-row.directive.ts:29-68`                                | —                                | yes — read (selector, host, input)                                                                          |
| R23 | `docs/adr/0029-directives-own-accessibility.md:12-40,64`                         | accepted 2026-10-01              | yes — read                                                                                                  |
| R24 | `docs/adr/0020-open-stage-registration-for-third-party-features.md:137-141`      | accepted                         | yes — read                                                                                                  |
| R25 | `src/api/types.ts:28-67`                                                         | —                                | yes — grep only; `RenderRow` already has optional `isExpanded`, `hasChildren`, `isContextRow`, `aggregates` |
