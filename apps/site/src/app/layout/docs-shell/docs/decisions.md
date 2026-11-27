# Docs shell: decisions

## v3: three floating panels (2026-11-27)

The docs shell follows Doc Article v3: sidebar, content and TOC are separate panels on the app
background, each `--ngpt-bg-surface` with a 1px `--ngpt-comp-row-divider` border and an 18px radius
(`--ngpt-sys-shape-corner-panel`, new). Gutters are wider (32px outside, 20px between panels).

- **The panel fills its track.** The readable measure is the 760px content cap, centred inside the
  panel by `padding-inline: max(40px, (100% - cap) / 2)`, so the panel lines up with the sidebar and
  TOC instead of stopping at 760px.
- **Sidebar and TOC stay sticky** below the navbar, capped so their bottom edge keeps a 16px gap.
- **Items are pills.** The sidebar nav item is a 10px pill (see `nav-item/docs/decisions.md`); the
  TOC items match: no left border, the active item is accent text on `--ngpt-accent-bg`.
- **Below 1024px** the grid is one column with a 16px gutter; the sidebar and TOC stay hidden, as
  before.
- The v3 reference file (`Doc Article v3.dc.html`, design project "NG Signal Table Primitive") is not in
  this repo, so these values come from the plan's description (floating panels, 18px, pill items,
  wider gutters), not from its measurements. Re-check them against the reference when it is
  available.
