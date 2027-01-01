---
name: build-ng-signal-table
description: Build or change a data table in an Angular project with ng-signal-table - columns, sorting, filtering, selection, detail panels, tree or grouped rows, row editing, optimistic saves, pagination, or a port from TanStack Table or another grid. Use whenever the task touches a table and the project depends on ng-signal-table, or imports createTable from it.
license: MIT
---

# Build a table with ng-signal-table

`ng-signal-table` is not TanStack Table. Do not write its API from memory.
All paths below are from the project root. The docs match the installed
version. If the package is nested or hoisted, find it first.

Docs: `node_modules/ng-signal-table/docs/`

## 1. Read

1. `node_modules/ng-signal-table/docs/index.md`: pick the pages you need. It also
   lists what the library does not provide.
2. `node_modules/ng-signal-table/docs/getting-started.md`, unless you already
   have.

## 2. Read the row type

- Find the row type and its unique id.
- Find where the rows come from and who writes them (local, server).
- In a change to an existing table, read the component and template first.

## 3. Choose features

1. Map each requirement to a page in the index.
2. Check the set against "Feature compatibility" in
   `node_modules/ng-signal-table/docs/mistakes.md`.
3. Read each chosen page, including its "Limits".
4. If a requirement has no feature, say so to the user. Then follow
   `node_modules/ng-signal-table/docs/custom-feature.md` or handle it outside the
   table. Never invent an API.

## 4. Start from the nearest example

Each feature page links one complete component in
`node_modules/ng-signal-table/docs/examples/`. Copy its shape: providers,
`imports`, template structure. Then adapt it to the row type.

## 5. Write

- Follow the project's own component conventions and styles.
- The markup and accessibility states that a page says are yours, you write.
- For a signature that a page does not show, read the package type
  declarations.

## 6. Typecheck, templates included

Plain `tsc` never checks templates. Use the project's Angular check:

- a `typecheck` script or target, if it exists;
- else `npx ngc -p <tsconfig> --noEmit` with `strictTemplates` on.

`ngc` stops at the first TypeScript error. Fix it and run again until the
run is clean. Do not start builds, servers or tests the user did not ask for.

## 7. Review

A clean typecheck does not prove the table works. Some mistakes are silent.

1. Go through every row of "Common mistakes" in
   `node_modules/ng-signal-table/docs/mistakes.md`.
2. Check each directive attribute in the template has its class in `imports`.
3. Re-read the "Limits" of each feature used.
4. Tell the user what was not verified.
