- `withOptimistic()`: `patchEdit` (or `captureEdit` then a write) before the
  call, `releaseEdit` on success, `revertEdit` on failure.
- Disabled state from `pending()`.
- Likely mistake: keeping a copy of the whole array and restoring it, which
  also undoes other rows saved meanwhile.
- The grader measures use of the library's per-row restore. A correct
  hand-written per-row rollback also fails it; read such failures by hand.
