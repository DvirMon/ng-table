---
title: Row schema — decision history
type: decisions-log
capability: row-schema
date: 2026-12-19
audience: developers
---

# Row schema — decision history

**Read this before changing anything about row rules.** It is the complete list of decisions
taken about this capability, one line each, oldest first. The contract itself — what a row rule
is today — is [`1-state/features/row-schema.md`](../1-state/features/row-schema.md).

Per-feature rules have their own rows: `selectable` in [`selection.md`](selection.md)
(SE37–SE41), `expandable` in [`expansion.md`](expansion.md) (E65–E68) and
[`tree.md`](tree.md) (TR55–TR56), column `hidden` in [`columns.md`](columns.md)
(COL46–COL47).

This log **restates nothing**. Every row links to the record that holds the rationale and the
rejected alternatives. If a row needs a second line, that line belongs in the linked record.

**Numbering is this log's own (`RS1…RSn`)** and is never reused from a source folder. Source
`D`/`P`-numbers stay in the last column so older cross-references still resolve.

## Source keys

| Key       | Record                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RSD**   | [`docs/discovery/row-schema-decisions.md`](../../../../docs/discovery/row-schema-decisions.md) — the #297 product decisions (D1–D23)                    |
| **RSP**   | [`1-state/work/core/active/row-schema/1-decisions.md`](../1-state/work/core/active/row-schema/1-decisions.md) — the #297 planning decisions (P1–P10)    |
| **ADR31** | [ADR-0031](../adr/0031-row-rule-state-is-a-signal-per-row.md) — row rule state is a signal per row                                                     |

## Decisions

|      | Decision                                                                                                                                                                                                                                                            | Date  | Status                  | Record                |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----------------------- | --------------------- |
| RS1  | Rule state is a signal on each render row (`row.hidden()`, `row.meta(KEY)()`); this reverses ADR-0022 D1/D2 for rule state only                                                                                                                                     | 12-16 | shipped                 | RSD D1; ADR31         |
| RS2  | Rules are written in a `withRowSchema` feature, a Signal Forms-style schema function over a whole-row path; it adds no store members and takes its row type from the table                                                                                          | 12-16 | shipped                 | RSD D2; RSP P3        |
| RS3  | A custom key is made once with `createRowMetaKey`, declared with `metadata(p, KEY, logic)` and read through the key, `row.meta(KEY)()` — no named property on the row                                                                                                | 12-16 | shipped                 | RSD D3, D4            |
| RS4  | The path points at the whole row only, with no child field paths; `RowPath` leaves room to add them without a break                                                                                                                                                 | 12-16 | standing                | RSD D5                |
| RS5  | `hidden` only marks the row: it stays in `rows()`, `row.hidden()` is true and the row gets `data-hidden`; hidden rows still count toward pages, counts, `aria-rowindex` and virtual-scroll size. Not ADR-0017's "hidden" (removed under a collapsed parent)          | 12-16 | shipped                 | RSD D6                |
| RS6  | No built-in `readonly`; any "locked" flag is a custom key                                                                                                                                                                                                           | 12-16 | standing                | RSD D7                |
| RS7  | `hidden` stays built-in, an engine-level slot defaulting to false, because four places read it: keyboard navigation, select-all, bare `expand()` and `aria-rowcount`                                                                                                 | 12-16 | shipped                 | RSD D8, D9            |
| RS8  | A custom key opts in to a `data-<attr>` attribute when it is created; `attr` is the bare suffix; a `data-` prefix, a name the library writes, or two keys on one attr are refused; custom keys never write `aria-*`                                                  | 12-16 | shipped                 | RSD D10; RSP P6       |
| RS9  | One syntax: every configurable per-row rule is a schema rule, unless that conflicts with the logic, adds real cost, or is not a rule — and the reason is written down                                                                                               | 12-18 | standing                | RSD D11               |
| RS10 | One shared on/off rule per feature, replacing `selectable`/`expandable`                                                                                                                                                                                             | 12-18 | superseded by RS11      | RSD D14               |
| RS11 | Rules are named and positive ("only when"); several rules AND; no rule allows every row                                                                                                                                                                             | 12-18 | shipped                 | RSD D15               |
| RS12 | Feature rule state stays in its feature, and feature rules are written in each feature's own `schema` (`selectable`, `expandable`); `withRowSchema` keeps only `hidden` and custom `metadata`                                                                         | 12-18 | shipped · narrows RS11  | RSD D13, D19          |
| RS13 | The row rule keeps the name `hidden`; column `visible` is renamed to match (COL46)                                                                                                                                                                                  | 12-18 | shipped                 | RSD D16, D18          |
| RS14 | A rule-state node is created on first read, kept by `RowId` so it survives `renderRows` rebuilding row objects, and released when the row leaves the data                                                                                                           | 12-18 | shipped                 | ADR31                 |
| RS15 | Key reducers must be commutative (`or`, `and`, `min`, `max`, `list`); several writers per key are allowed                                                                                                                                                           | 12-18 | shipped                 | ADR31                 |
| RS16 | One slot holds a list of `{ key, rule }` entries; `hidden` is a built-in key of the same kind as custom keys                                                                                                                                                        | 12-19 | shipped                 | RSP P1                |
| RS17 | `hidden` and `metadata` are one exported function each, overloaded on the handle kind (column or row)                                                                                                                                                               | 12-19 | shipped                 | RSP P2                |
| RS18 | A key made without a reducer takes one writer, and a second throws at construction; an unwritten key reads `undefined`; synthesized group rows skip rules and read defaults                                                                                         | 12-19 | shipped                 | RSP P4                |
| RS19 | A throwing rule degrades to the key's default and reports once per rule, until a later evaluation of that rule succeeds                                                                                                                                             | 12-19 | shipped                 | RSP P5; ADR-0014      |
| RS20 | Keyboard navigation takes a `hiddenRowIds` input and skips those rows; `←` on a child whose parent is hidden stays on the child; `aria-rowcount` is `totalRowCount` minus hidden rows in `rows()`, and a feature-overridden `totalRowCount` is left as is           | 12-19 | shipped                 | RSP P7; RSD D9        |

## Maintaining this log

Format contract: `~/.claude/conventions/doc-contracts/decisions-log.md`.

1. **Register before archiving.** A decision is registered here _before_ its work folder moves
   to `archive/`.
2. **Own numbering, one prefix (`RS`).** Never reuse a source folder's `D`/`P`-number as the
   row id; keep it in **Record**.
3. **Never renumber, never reuse.** Append with the next free number.
4. **Supersede forward, never delete.** A reversed decision keeps its row; its **Status** cell
   names the row that replaced it.
