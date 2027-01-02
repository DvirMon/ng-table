# Page order

A Doc Article page has these sections, in this order. Omit a section only where noted.

1. **Intro.** One short paragraph under the H1: what the feature does, in plain words.
2. **Live demo.** `<ngpt-demo-block demo="<feature>/<recipe>" />`, straight after the intro and
   before Import. The reader sees the feature working before any code.
3. **Import** (H2). One code block with the minimal import. See `code-samples.md`.
4. **Usage** (H2). The smallest working setup, then the main ways to drive it from code.
5. **Schema** (H2, optional). Only when the feature takes a `schema` option. Explain the shared
   `schema: (path) => { ... }` shape and which declarators exist. Leave out a feature that has no
   `schema`, such as Row Editing.
6. **Recipes** (H2). One H3 per recipe. A recipe is a short paragraph plus one code block, and
   a demo when `demos.md` says so.
7. **API Reference** (H2). H3s in this order: Config, Members, Declarators (if any), Types, Error
   handling (if any). Tables for members and declarators.
8. **Accessibility** (H2). What the library does and does not set, and what the consumer must set.
9. **Limitations** (H2). A bullet list. Each item starts with the limit in bold.

A feature page may open with a table that compares its shapes, as Row Editing does, between the
intro paragraph and Import. It does not replace the demo rule.

## Headings

- Only H2 and H3 get an `id`. The `id` is the manifest anchor. Compute it with
  `toHeadingAnchor` (lowercase, every run of non-letters and non-digits becomes one `-`).
- A repeated heading gets `-1`, `-2` in document order.
- A TOC link and a deep link (`/page#id`) must both scroll to the heading. This works only when
  the `id` exists in the DOM, which is why nothing is injected as HTML.
