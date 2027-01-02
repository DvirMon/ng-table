# Demos

## When a page gets one

- A feature page always has a live demo right after its intro (see `page-order.md`).
- A recipe gets its own demo when the reader can see the effect: sorting order, rollback, empty
  value placement. A recipe that is only a type or a config shape does not.

## How to add one

1. Make the folder `apps/site/src/app/demos/<feature>/<recipe>/` with:
   - `<recipe>.types.ts`: the row type.
   - `<recipe>.mock.ts`: in-memory data. A demo never calls a service.
   - `<recipe>.demo.ts`: the component, with its template and styles inline.
2. Add one line to `DEMO_LOADERS` in `apps/site/src/app/demos/demo.registry.ts`. The key is
   `<feature>/<recipe>`.
3. Put `::demo <feature>/<recipe>` in the Markdown, and `<ngpt-demo-block demo="<feature>/<recipe>" />`
   in the page.
4. Run `npm run site:content`. The generator writes the demo's files as its Source tab.

## The demo itself

- It is the code a reader copies, so it stays small and uses the real library API.
- A header control is a `<button>` and sets `aria-sort` from `sortDirections()` when it sorts.
- Read rows through `data()[row.sourceIndex]`. `renderRows()` rows carry `sourceIndex`, not the
  fields.
- Selector `ngpt-<feature>-<recipe>-demo`, class `<Feature><Recipe>Demo`, `OnPush`.

See `apps/site/src/app/demos/docs/decisions.md` for why demos are site-owned.
