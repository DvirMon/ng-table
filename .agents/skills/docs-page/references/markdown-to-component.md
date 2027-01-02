# Markdown to component

Write the element or component in the right column for each Markdown part. Import each component
in the page's `imports` array, from its own file (no barrels).

| Markdown                | Write                                                                 |
| ----------------------- | --------------------------------------------------------------------- |
| `# Title`               | `<h1>{{ pageState().h1 }}</h1>` inside `<article ngptProse>`          |
| `## H2`, `### H3`       | `<h2 id="anchor">`, `<h3 id="anchor">`                                |
| Paragraph               | `<p>`                                                                 |
| `` `inline code` ``     | `<code ngptCodeChip>` (never a plain `<code>`)                        |
| `**bold**`, `_italic_`  | `<strong>`, `<em>`                                                    |
| Fenced code block       | `<ngpt-code-block [code]="snippets.NAME" language="ts" />`            |
| `:::note/tip/warning`   | `<aside ngptCallout kind="note\|tip\|warning">` with a `<p>` inside   |
| `::demo feature/recipe` | `<ngpt-demo-block demo="feature/recipe" />`                           |
| Table                   | `<table>` with `<thead>` and `<tbody>`; cell code gets `ngptCodeChip` |
| Bullet / numbered list  | `<ul>` / `<ol>` with `<li>`                                           |

## Page shell

```html
<!-- page: /section/page -->
<ngpt-docs-shell [pageState]="pageState()">
  <article ngptProse>
    @if (pageState().eyebrow; as eyebrow) {
    <span ngptCategoryBadge>{{ eyebrow }}</span>
    }
    <h1>{{ pageState().h1 }}</h1>
    ...
  </article>
</ngpt-docs-shell>
```

## Template pitfalls

- A literal `{` or `}` in template text breaks the Angular parser. Write `&#123;` and `&#125;`.
- A literal `@` in text starts control flow. Put code that has `@` in a snippet constant, not in
  the template.
- Put code samples in `<page>.snippets.ts` as template-literal constants. Escape a backtick as
  `` \` ``.
