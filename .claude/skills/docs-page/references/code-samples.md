# Code samples

## The Import block

- It holds only the names the page's first example needs. For Sorting that is
  `createTable, withSorting`. Names a later recipe needs (`sortFn`, `sortNulls`) are not listed.
- Three or more names go one per line, as the angularprimitives.com menu page does. A short import
  of one or two names may stay on one line.
- The module is `ng-signal-table`.

```ts
import { createTable, withOptimistic, withRowEdit } from 'ng-signal-table';
```

## Every other sample

- Multi-line TypeScript, formatted as Prettier would. Never a long one-liner.
- A call with an options object is written out: `createTable(` then `data,`, the options object on
  its own lines, then the features, one per line.
- An arrow function with a body used in a callback is written with braces and a `return`, not
  squeezed on one line, when it would pass about 80 characters.
- Show the code-driven API next to the click-driven one. For Sorting that is `setSorting([...])`
  and `clearSorting()`, not only `toggleSort()`.
- A comment explains what the line does, in a few words, at the end of the line.

## In the page

- Each sample is a constant in `<page>.snippets.ts`, passed as `[code]` to `<ngpt-code-block>`.
- Set `language` to the real one: `ts`, `html`, `css`.
- A sample that shows a fix or a limit stays small. Cut anything that is not the point.
