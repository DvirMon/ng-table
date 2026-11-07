# Review — feat/240-group-header-stops

- Reviewer: code-review:review
- Base: a4ae9b1730fbf478702ce4870991b58b7d5f07c8
- Reviewed head: 49cba67ecf1572468c451044a2d270d1a2f918bc
- Fix commits: ddf3a9e7 🩹 [#240 review] fix(table/keyboard): pass over unregistered group rows and stale remembered column
- Verdict: blocking: 1

## Still blocking

libs/table/src/directives/keyboard-nav.ts:167 — spec — Treegrid →/← on a group header does not expand or collapse it (issue #240 AC3); depends on #239, not in this branch. fix-side: code
