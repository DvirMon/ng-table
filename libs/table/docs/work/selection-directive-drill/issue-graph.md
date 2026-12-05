# Issue graph — selection-directive-drill epic (#61)

[Index](index.md) · [PRD](prd.md) · [Decisions](decisions.md) · [Spec](spec.md) · [Design](design.md) · [Progress](tasks\progress.md) <!-- nav -->

Epic: [#61](https://github.com/DvirMon/ng-table/issues/61) — build the selection UI contract drilled in #61 (ARIA states, checkbox directives, range select, announcements).

## Nodes

| # | Title | Slice slug | Depends on | Blocks |
|---|---|---|---|---|
| [#288](https://github.com/DvirMon/ng-table/issues/288) | Range store: anchor() and selectRange() in withSelection() | range-store | — | #291 |
| [#289](https://github.com/DvirMon/ng-table/issues/289) | ARIA selection states on the row and the table host | aria-states | — | — |
| [#290](https://github.com/DvirMon/ng-table/issues/290) | Selection checkbox and select-all directives | checkbox-directives | — | #291 |
| [#291](https://github.com/DvirMon/ng-table/issues/291) | Range gestures: Shift-click, Shift+Space, Shift+Arrow, Ctrl/Cmd+A | range-gestures | #288, #290 | #292 |
| [#292](https://github.com/DvirMon/ng-table/issues/292) | Bulk announcements for range, select-all and Ctrl/Cmd+A | bulk-announcements | #291 | — |

The slice slug is what `/to-tasks` uses in the issue's branch name, `<type>/<NN>-<slice-slug>`.

## Graph

```
#288 range-store ──┐
                   ├──► #291 range-gestures ──► #292 bulk-announcements
#290 checkboxes ───┘
#289 aria-states   (independent)
```

## Summary

- **Parallel-safe:** #288, #289, #290 share no edge; #291 joins #288 and #290.
- **Sequenced:** #288 + #290 → #291 (range gestures call the store verb and need the checkbox directive for the native Shift+Space test) → #292 (announcements cover the range and select-all writes). #292 delivery also waits on the shared announcer, #286, which is outside this epic.
- **Starting frontier:** #288, #289, #290.

## Source

Edges confirmed by the user on 2026-12-05 from the spec's checklist ([spec.md](spec.md)). Titles pulled from the GitHub tracker on 2026-12-05. Related docs: [spec.md](spec.md), [decisions.md](decisions.md), [3-ui/directives/selection.md](../../3-ui/directives/selection.md).
