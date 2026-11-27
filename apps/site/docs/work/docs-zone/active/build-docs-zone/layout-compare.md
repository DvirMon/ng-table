# Layout compare: built docs layout vs design frames

Reference: `design-handoff/frames/Doc Article.dc.html`, `specs/layout/*`, `specs/pages/Doc Article.md`.

| Area                                                                                 | Frame / spec                                     | Built                              | Change                                                                                          |
| ------------------------------------------------------------------------------------ | ------------------------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| Grid                                                                                 | `align-items:start`, `270px minmax(0,1fr) 220px` | no `align-items`; `1fr` track      | Added `align-items: start` (sticky sidebar/TOC stretched and never stuck); `minmax(0,1fr)`      |
| TOC visibility                                                                       | Only with 2+ H2s; else 2-column grid             | shown when any heading             | `showToc` computed (H2 count >= 2) + 2-column grid via `data-toc="hidden"`                      |
| Sidebar label margin                                                                 | `18px 0 8px` (frame)                             | 18px / 4px (`space-100`)           | bottom now `space-200`; spec CSS says 4px, frame wins                                           |
| Sidebar bg                                                                           | `--ngpt-bg-app`                                  | transparent                        | added background                                                                                |
| Prose `<p>`                                                                          | 14.5/1.65, tertiary, `0 0 24px`                  | unstyled (UA margins, base colour) | `.ngpt-prose p` rule: body-medium, `text-tertiary`, `space-600`                                 |
| Lede after H1                                                                        | 14.5/1.7, `0 0 28px`                             | unstyled                           | `h1 + ngpt-markdown-body > .markdown-html:first-child > p:first-child`: body-large, `space-700` |
| Content padding, H1/H2 margins, eyebrow gap, TOC padding/gaps, pagination border/gap | match                                            | match                              | none                                                                                            |

## Not matched (deliberate)

- Token vs frame sizes: frame H1 32px, H2 19px, body 14.5px, sidebar 13.5px; tokens (`typography.css`) give 28/18/14/13. Tokens are the source of truth; not changed.
- Code block bottom margin: frame 24px, code-block spec and component 28px (`space-700`). Component spec wins; left.
- Code block frame has a separate gutter column; built uses the opt-in counter gutter. Not touched.
- v3 floating panels / pill nav: not applied.
