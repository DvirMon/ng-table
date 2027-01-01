# Step 2: NgTableDirective

## PR scope

`ng-table.directive.ts` — root store-anchor directive.

## Task type

code

## Depends on: Step 1

## Skills used

angular-developer

## Scaffolding agent

angular-implementer

## Files

- `libs/shared/design-system/src/ui/table/ng-table.directive.ts` (new)

## Why This Step Exists

`createTable()` returns a live store _instance_, not a class — there is no DI token for consumers to provide. `NgTableDirective` is the mechanism that gets the instance into DI: it takes the instance as a required input and self-provides itself under `NG_TABLE_STORE`, so every descendant directive can inject the token without the consumer writing any provider wiring. See `docs/3-ui/directives/core.md` — "Store Connection Pattern".

## What To Do

Implement per `core.md`'s `ngTable` spec, verbatim:

```ts
import { Directive, input, type InputSignal } from '@angular/core';

import { NG_TABLE_STORE } from './table.tokens';
import type { TableStore } from './table.types';

@Directive({
  selector: 'table[ngTable]',
  providers: [{ provide: NG_TABLE_STORE, useExisting: NgTableDirective }],
})
export class NgTableDirective {
  readonly store: InputSignal<TableStore<unknown>> = input.required<TableStore<unknown>>({
    alias: 'ngTable',
  });
}
```

## Implementation Notes

- `TableStore<unknown>` at the directive boundary is deliberate, not a gap to "fix" — directives never touch row shape, only `columns()` / `rows()` identity. Consumers keep their own narrow type on the instance they hold (see `core.md` and the ticket's deferred-questions list — do not widen this to a generic type param).
- `providers: [{ provide: NG_TABLE_STORE, useExisting: NgTableDirective }]` is the whole store-connection mechanism — no factory, no separate provider function.
- Explicit return type on `store` per repo TypeScript conventions (`InputSignal<TableStore<unknown>>`).

## Risks / Watchouts

- Do not add a `providers` array to any consumer `@Component` — the architecture doc explicitly rejects consumer-authored `useValue` providers as the wrong approach; the directive is the anchor, not the component.
- Do not template the store type param on the directive (e.g. `NgTableDirective<TRow>`) — `unknown` is the committed boundary type, not a placeholder for a later generic.

## Non-Goals

- No `ngTableCell` (Issue 03) or `ngTableColumn` (Issue 02) — this step is `ngTable` only.

## Acceptance Checks

- [ ] Selector is `table[ngTable]`
- [ ] `store` input is required, aliased to `ngTable`, typed `TableStore<unknown>`
- [ ] Self-provides via `useExisting` under `NG_TABLE_STORE`
- [ ] No `any` at the injection boundary
- [ ] `nx typecheck shared-design-system` passes

---

← [Step 1: DI tokens](step-1-di-tokens.plan.md) | [Step 3: NgTableRowDirective](step-3-ng-table-row-directive.plan.md) →
