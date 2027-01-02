# Finish the docs site: research plan

Goal: a documentation site that is the face of the library. It shows every
Storybook story as a live demo and holds all the API and written docs.
Visual base: ng-primitives, with deliberate differences.

This file covers research and planning only. The build plan is the output of
step 10 and runs in separate sessions.

## Rules for every worker

- Write one Markdown file, at the path given. Return 5 lines at most plus the path.
- Read only. No edits outside your file, no builds, tests, servers or browser tools.
- Cite every claim: `path:line` or URL. List what you could not confirm as unverified.
- End the file with `## Gaps`: one line each, with evidence and what it blocks.
- Do not repeat existing research. Read it, then add what is missing.

## Steps

Findings go to `findings/` beside this file.

### 1. Branches and issues

- Agent: `builder` (sonnet). `depends_on: []`. Output: `findings/1-branches.md`
- Cover: site work on `feat/row-editing-poc` (commits and uncommitted files),
  `feat/283-docs-zone-doc-article`, `feat/272-docs-zone-content` and `main`.
- Cover: open site issues and PRs, and the effect of `feat/ng-signal-table-rename`
  on package names in docs and demos.
- Done when: each site file that differs has one named best version, and the file
  proposes an order for landing the work on `main`.

### 2. Stories

- Agent: `story:discovery` (sonnet), internal coverage. `depends_on: []`. Output: `findings/2-stories.md`
- Cover: every `*.stories.ts` and `.mdx`: what it shows, its controls, host, mock
  data and Storybook-only dependencies.
- Done when: every story has a row with target page, demo effort (S/M/L) and
  one of: move as is, merge, drop.

### 3. Library docs and public API

- Agent: `builder` (sonnet). `depends_on: []`. Output: `findings/3-docs-and-api.md`
- Cover: every export of `libs/table/src/index.ts`, every file in `libs/table/docs`,
  READMEs and JSDoc coverage.
- Done when: every export has a target page or is marked undocumented, and every
  doc is marked publish, rewrite or internal.

### 4. Site code and design system

- Agent: `builder` (sonnet). `depends_on: []`. Output: `findings/4-site-and-ds.md`
- Cover: components, tokens, layout, routes, navigation, content generator, demo
  registry, search, the `docs-page` skill, `CONVENTIONS.md` and the site ADRs.
- Done when: each component is marked ready, partial or missing against its spec,
  and each rule a page author needs is marked written or unwritten.

### 5. Designs

- Agent: `builder` (sonnet). `depends_on: []`. Output: `findings/5-designs.md`
- Cover: `apps/site/docs/design-handoff/` (frames, specs, screenshots, audit report).
- Done when: each page type has its frame, states, breakpoints and dark mode
  marked present or missing, with a list of frames still to design.

### 6. Reference sites

- Agent: `discovery` (sonnet). `depends_on: []`. Output: `findings/6-reference-sites.md`
- Start from: `apps/site/docs/discovery/` (ng-primitives, AG Grid, TanStack).
- Add: Angular Material and CDK, Base UI, Radix, shadcn/ui.
- Done when: each page type has concrete rules (section order, demo placement, API
  table shape, code tabs, navigation depth), plus where we match or differ from
  ng-primitives.

### 7. Site platform

- Agent: `discovery` (sonnet). `depends_on: []`. Output: `findings/7-platform.md`
- Cover: prerendering, SEO, search, API extraction from source, demo source
  display, StackBlitz links, versioning, `llms.txt`, hosting, accessibility, link checks.
- Done when: each topic has what the repo has today, options and one recommendation.

### 7b. ng-primitives visual study

- Agent: `builder` (sonnet), with a browser. `depends_on: []`. Output: `findings/8-ng-primitives-visual.md`
- Cover: real pages of each type: screenshots, measured layout, spacing and type,
  how each element reacts, and how content is presented.
- Done when: each page type has a design form (regions, sizes, required blocks,
  interactions) with each value marked keep or differ for our site.
- Feeds step 9 (page template and frame decisions) and step 10.

### 7c. AG Grid study: documenting a table

- Agent: `builder` (sonnet), with a browser. `depends_on: [7b]`. Output: `findings/9-ag-grid-table-docs.md`
- Asked by the user during step 9. Not about visual design: what table docs need
  that component library docs do not.
- Done when: our page forms and the decisions are each marked unchanged or changed,
  with evidence. Decision 7 waits for it.

### 8. One gap list

- Agent: `architect` (opus). `depends_on: [1, 2, 3, 4, 5, 6, 7]`. Output: `gaps.md`
- Done when: duplicates are merged, each gap has evidence, severity, a proposed
  fix and its dependencies, and user decisions are separated from plain work.

### 9. Decisions

- Main session with the user, one question at a time. `depends_on: [8]`. Output: `decisions.md`

### 9b. Design pack for Claude Design

- Agent: `builder` (sonnet), run as a subagent of the main session.
  `depends_on: [7b, 9]`. Output: `design-pack/`
- `design-brief.md`: what the site is, its readers, the ng-primitives base and
  our deliberate differences.
- `design-system.md`: real tokens from `apps/site/src/styles/tokens` and the
  existing components with their states.
- `page-forms.md`: one form per page type (regions, sizes, blocks, interactions,
  mobile), from `findings/8-ng-primitives-visual.md` and `decisions.md`.
- `frames/<name>.md`: one prompt per missing frame, ready to paste, from
  `findings/5-designs.md`. Feature page first; the others inherit from it.
- `README.md`: upload list and order, which images to add (`Sorting v3` as the
  style, a few ng-primitives shots as layout reference only), and where
  approved frames are exported: `apps/site/docs/design-handoff/frames/`.
- Leave out branch, CI and API inventory details. Do not copy ng-primitives
  screenshots into a tracked folder; link to them.
- Done when: each prompt works without the repo open, every value matches a
  token or a recorded decision, and no open decision is presented as settled.

### 10. Build plan

- Agent: `architect` (opus). `depends_on: [9]`. Output: `plan.md`
- Done when: it has the full page list, routes, a page template per type, a
  story-to-demo map, and steps with files, acceptance checks and `depends_on`.
- It names which streams run as separate sessions, each in its own worktree.

## Graph

`[1, 2, 3, 4, 5, 6, 7] → 8 → 9 → 10`, and `7b → 7c → 9`, and `[7b, 9] → 9b`

Parallel-safe: 1 to 7, and 9b with 10. Each writes only its own file.
