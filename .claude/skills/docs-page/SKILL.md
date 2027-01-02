---
name: docs-page
description: Write or update one docs page of the NG Signal Table site (apps/site) as a hand-written Angular component from its Markdown file in apps/site/content/. Use when asked to create, convert, rewrite or fix a docs page, or when a content/*.md page has no component yet.
---

# Docs page

The Markdown in `apps/site/content/` is the source of truth for routing, search and the TOC. The
page itself is an Angular component you write by hand from that Markdown. Nothing parses Markdown
or uses `[innerHTML]` at runtime.

Read the four files in `references/` before writing. They hold the rules; this file holds the steps.

| File                                  | Read it for                                           |
| ------------------------------------- | ----------------------------------------------------- |
| `references/page-order.md`            | which sections a page has and in what order           |
| `references/markdown-to-component.md` | which component or element each Markdown part becomes |
| `references/code-samples.md`          | how to write the Import block and every code block    |
| `references/demos.md`                 | when a page gets a live demo and how to add one       |

## Steps

1. **Read the Markdown.** `apps/site/content/<section>/<page>.md`. If its headings break the order in
   `page-order.md`, fix the Markdown first and tell the user. The Markdown is the source.
2. **Write the files** in `apps/site/src/app/pages/docs/<page>/`:
   - `<page>.page.html`. First line is `<!-- page: <slug> -->`.
   - `<page>.page.ts`. Standalone, `OnPush`, `injectPageState()`.
   - `<page>.snippets.ts`. One exported constant per code block. Skip it when the page has none.
3. **Add a demo** when `demos.md` says the page needs one.
4. **Map the route.** Add the slug to `PAGE_COMPONENTS` in `src/app/content/content.routes.ts`.
5. **Regenerate and check.**
   - `npm run site:content`
   - `npm run site:pages:check`
   - `npx nx run ng-table:typecheck`. If it reports a `.ts` error, fix it and run it again: `ngc`
     reaches the templates only on a clean second run.
6. **Report** the files written and the checks that ran. Do not run a build, a server or tests
   unless the user asks.

## What the check script enforces today

`site:pages:check` fails when a page's `<h2 id>` and `<h3 id>` list differs from the manifest's
headings for the same slug (order, anchor, text), or when the first line is not the
`<!-- page: <slug> -->` marker. It also fails on a `<code>` without `ngptCodeChip`, an
`<h2>`/`<h3>` without `id`, and `innerHTML` or `bypassSecurityTrust` in the page's `.html` or `.ts`.

Everything else in the references is by hand until the script grows. When you add a rule to a
reference file, say whether the script checks it.

## Never

- Do not use `[innerHTML]`, `bypassSecurityTrustHtml`, or a fetch of the `.md`.
- Do not write a plain `<code>`; use `<code ngptCodeChip>`.
- Do not edit the Markdown to fit the component. Edit the component to match the Markdown, unless
  step 1 applies.
- Do not leave a heading without an `id` that matches the manifest.
