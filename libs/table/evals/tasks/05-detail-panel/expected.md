- `withExpansion({ multi: false })`, not `withTree()`.
- `ngTablePanelToggle` on a button, or `expansion.toggle` with
  `aria-expanded`.
- The panel row is hidden with `[hidden]` or `@if`. `inert` alone does not
  hide.
- Likely mistake: relying on `ngTablePanel` to hide the panel.
