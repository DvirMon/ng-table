**Issue:** #297
**Branch:** feat/297-row-schema
**Worktree:** .claude/worktrees/feat-297-row-schema

```mermaid
graph LR
  S2 --> S3
  S2 --> S4
  S2 --> S5
  S3 --> S6
  S3 --> S7
  S4 --> S8
  S5 --> S8
  S6 --> S8
  S7 --> S8
  S1 --> S9
  S4 --> S9
  S5 --> S9
  S6 --> S9
  S7 --> S9
```

Open items in the test plans are settled in [1-decisions.md](../1-decisions.md) (P1–P10).

Parallel-safe: [S1, S2]; [S3, S4, S5] after S2; [S6, S7] after S3. S1 and S6 both touch selection story fixtures (merge conflict, not a hard edge).

| Step | Title | Status |
|---|---|---|
| 1 | Rename column visible to hidden | ⬚ pending |
| 2 | Row rule state in the engine | ⬚ pending |
| 3 | Feature schema plumbing, withRowSchema, hidden rule | ⬚ pending |
| 4 | Row directive writes data-* attributes | ⬚ pending |
| 5 | Keyboard nav and aria-rowcount skip hidden rows | ⬚ pending |
| 6 | selectable rule, remove enableRowSelection | ⬚ pending |
| 7 | expandable rule, remove isExpandable | ⬚ pending |
| 8 | Row schema story | ⬚ pending |
| 9 | Docs, ADR-0022 note, invariants | ⬚ pending |
