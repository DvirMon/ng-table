---
id: filtering
title: Filtering
summary: Declare filters in a schema, then bind their values to inputs.
keywords: [filter, search, range, date range, faceted, server filtering, criteria]
symbols:
  [
    withFiltering,
    equals,
    contains,
    inRange,
    inDateRange,
    hasAny,
    hasNone,
    filter,
    anyOf,
    isEqual,
    isContaining,
    isInRange,
    isInDateRange,
    hasAnyOf,
    hasNoneOf,
  ]
example: examples/filtering.example.ts
---

# Filtering

You declare filters once. Each becomes a writable value on `table.filters`.
Rows must pass every active filter.

Example: [filtering.example.ts](examples/filtering.example.ts)

## Config

| Field                | Default | Meaning                                                 |
| -------------------- | ------- | ------------------------------------------------------- |
| `schema`             | none    | `(path) => ({ key: rule })`. **Must return an object.** |
| `manual`             | `false` | Keep the model, do not filter locally.                  |
| `includeDescendants` | `false` | With a tree, keep a match's children too.               |

Without `schema` there is no `table.filters`.

## Rules

| Rule                                           | Value type      | Matches                   |
| ---------------------------------------------- | --------------- | ------------------------- |
| `equals(path.x)`                               | value or `null` | `===`                     |
| `contains(path.x)`                             | `string`        | substring, ignores case   |
| `inRange(path.x)`                              | `{ min, max }`  | inclusive, `null` is open |
| `inDateRange(path.x)`                          | `{ from, to }`  | inclusive, `null` is open |
| `hasAny(path.x)`                               | array           | array cell shares an item |
| `hasNone(path.x)`                              | array           | array cell shares none    |
| `filter(path.x, (cell, criterion) => boolean)` | yours           | yours                     |
| `anyOf([contains(path.a), contains(path.b)])`  | shared          | any child (OR)            |

Every rule except `anyOf` takes options: `source` (reactive default),
`emptyValue`, `isEmpty`, `when` (`(ctx) => boolean`; the filter applies only
while it returns true).

`filter()` is never empty unless you pass `isEmpty` or `emptyValue`.

The matchers `isEqual`, `isContaining`, `isInRange`, `isInDateRange`,
`hasAnyOf` and `hasNoneOf` are exported for your own predicates.

## Members added

| Member                                   | Meaning                                    |
| ---------------------------------------- | ------------------------------------------ |
| `filters.<key>().value`                  | Writable signal. Call `.set()`.            |
| `filters.<key>().criterion()`            | Active value, or `undefined`.              |
| `filters.<key>().isActive()`, `.reset()` | State and reset.                           |
| `filters().value`                        | All values as one writable signal.         |
| `filters().criteria()`                   | Active values only. Good for query params. |
| `filters().isActive()`, `.reset()`       | Same, for all filters.                     |

## Binding a dropdown with an "All" option

For `equals`, `null` means "no filter". An empty string is a real value
and matches nothing, so turn it into `null`:

```ts
this.table.filters.category().value.set(select.value || null);
```

## Server filtering

```ts
withFiltering({ manual: true, schema: (path) => ({ name: contains(path.name) }) });
// later
const params = computed(() => table.filters().criteria());
```

## Limits

- Filter paths are declared column ids, not row keys.
- `reset(null)` means "empty". To store `null`, use `value.set(null)`.
