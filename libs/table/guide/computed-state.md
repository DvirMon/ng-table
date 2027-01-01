---
id: computed-state
title: Derived values
summary: Add your own computed signals to the table with withComputed.
keywords: [computed, derived, totals, summary, counts, selector]
symbols: [withComputed, insertRow, patchRow]
example: examples/computed-state.example.ts
---

# Derived values

`withComputed()` adds signals to the table, next to the built-in ones.

Example: [computed-state.example.ts](examples/computed-state.example.ts)

## Use

```ts
withComputed(({ rows }) => ({
  count: computed(() => rows().length),
}));
```

The function receives the table built so far, read only. It must return an
object of signals. Anything else throws.

Most features also take such a block as a last argument. It sees that
feature's members:

```ts
withSelection(
  {},
  withComputed(({ selectedRows }) => ({
    selectedCount: computed(() => selectedRows().size),
  })),
);
```

## Limits

- Order matters. A block sees only features listed before it.
- The store it gets has no `update` on `value` or `columns`.
- Member names must not repeat a member that already exists.
- An error inside a derived signal is logged and thrown again.
