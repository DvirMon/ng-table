- `withExpansion({ multi: false })`, not `withTree()`.
- `ngsTablePanelToggle` on a button, or `expansion.toggle` with
  `aria-expanded`.
- The panel row is hidden with `[hidden]` or `@if`. `inert` alone does not
  hide.
- Likely mistake: relying on `ngsTablePanel` to hide the panel.
