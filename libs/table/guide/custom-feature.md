---
id: custom-feature
title: Custom features
summary: Write your own feature with members and pipeline stages.
keywords: [plugin, extend, custom feature, pagination, paging, pipeline stage, compose]
symbols:
  [
    createTableFeature,
    stageSchema,
    stage,
    composeFeatures,
    Feature,
    TableFeatureSpec,
    PipelineStageRegistry,
    RenderStageRegistry,
    createWritableView,
    pruneByIds,
    resolveIndex,
    mapNodes,
    Shape,
    RowOf,
  ]
example: examples/custom-feature.example.ts
---

# Custom features

A feature is a function. It receives the table so far and returns what it
adds. The example is client-side paging.

Example: [custom-feature.example.ts](examples/custom-feature.example.ts)

## What a feature returns

| Field                         | Purpose                                                    |
| ----------------------------- | ---------------------------------------------------------- |
| `members`                     | Signals and methods added to the table.                    |
| `stages`                      | Row transforms, from `stageSchema('pipeline', ...)`.       |
| `renderStages`                | Render tree transforms, from `stageSchema('render', ...)`. |
| `columnRules`                 | Extra column rules.                                        |
| `expandedRows`, `contextRows` | Id sets the renderer reads.                                |
| `parentLink`                  | Row to parent id. One feature only.                        |
| `setup`, `onDestroy`          | Lifecycle. `setup` may create effects.                     |
| `onRowsRemoved`               | Drop state for removed ids.                                |

## Stages

Pipeline order is `filter`, `group`, `sort`. Render order is `group`, `tree`.

- Claim a built-in slot: `stage(s.sort, { run })`.
- Add a stage: `stage(s.sort, { name, placement: 'after', run })`. The name
  must be added to `PipelineStageRegistry` or `RenderStageRegistry` with
  `declare module 'ng-signal-table'`. You cannot anchor on the `group` pipeline
  stage.

## Helpers

`createWritableView(read, write)` builds a read plus `.update()` member.
`pruneByIds` and `resolveIndex` help with id state. `mapNodes` walks render
nodes.

## Grouping features

`composeFeatures(a, b)` packs several features into one argument.
`createTable()` types up to 15 arguments.

## Limits of the paging example

- `rows()` holds only the current page. So `aria-rowcount`, `aria-rowindex`,
  `selectAllIds` and totals cover the page only.
- It does not move to page 0 when filters or sort change.
- Paging counts data rows, so it is not tested with grouping or tree rows.
