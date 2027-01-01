# What makes the best npm package pages good, what should `@ngp/table`'s page contain, and how should a modern Angular library be packaged, exported and released on npm as of 2027-01-01?

**Date:** 2027-01-01 · **Depth:** standard

## Answer

Do not use ng-packagr: it is deprecated. Build with `@angular/build:library` (Angular 22.3+). [S20][S21][S23]
ng-primitives is a poor page model (4 headings, 1 one-line code block). [S1]
Model on TanStack Table (hero, badges, agent section), Motion (TOC, AI section), zod (quick start). [S2][S9][S4]
One published package with `.` and `./forms`; docs and skills inside it; MCP server as a second package. [S24][S36][R20]
First blockers: no `package.json`, no LICENSE file, README claim about dependencies is false. [R1][R2][R3]

## Method

- READMEs were read from unpkg on 2027-01-01 via a summarising fetch tool; line counts are its estimates.
- Versions came from `registry.npmjs.org/<pkg>/latest` or the pinned URL on 2027-01-01.
- Repo read in worktree `feat-agent-support`; installed packages read from the main checkout's `node_modules`.
- Nothing was built, installed, packed or published. Every "will fail / will ship" claim about a build is untested.

## Evidence

### Package pages

| Package                       | Sections and first screen                                                                 | Visuals and badges                         | Code                       | Agent / AI                             | ~Lines       | Verdict                         |
| ----------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------ | -------------------------- | -------------------------------------- | ------------ | ------------------------------- |
| ng-primitives 0.132.0         | title, Installation, Contributing, License [S1]                                           | none [S1]                                  | 1 line [S1]                | none [S1]                              | 19 [S1]      | thin                            |
| @tanstack/angular-table 9.3.8 | hero, badges, docs link, agent, community, partners, ecosystem; 4-bullet features [S2]    | `<picture>` light/dark hero; 6 badges [S2] | 1 shell line [S2]          | shipped Intent skills [S2]             | 130 [S2]     | excellent frame, no code sample |
| ag-grid-angular 37.0.0        | logo, tagline, badges, demo image, features, quick start, themes, support [S3]            | ~11 `<picture>`, ~16 badges [S3]           | 6 blocks, longest ~25 [S3] | only table rows (MCP, AI Toolkit) [S3] | 450-550 [S3] | rich, too long                  |
| zod 4.6.7                     | logo, tagline, badges, nav; What, Features, Install, Basic usage [S4]                     | 1 logo; 5 badges [S4]                      | 12, longest ~20 [S4]       | none [S4]                              | 210 [S4]     | excellent to copy               |
| zustand 5.1.1                 | image, badges, tagline, install, first example; recipes [S5]                              | mascot; 5 badges [S5]                      | ~28, mostly 1-10 [S5]      | none [S5]                              | 330 [S5]     | excellent examples, is the docs |
| hono 5.0.8                    | logo, 11 badges, pitch, 6-line sample; Quick Start, 5 features [S7]                       | 1 logo [S7]                                | 2 [S7]                     | none [S7]                              | 95 [S7]      | good, compact                   |
| drizzle-orm 0.45.4            | logo, tagline, nav; What, Ecosystem, Docs, sponsors [S8]                                  | dark+light logo; 0 badges [S8]             | 0 [S8]                     | none [S8]                              | 40 [S8]      | good landing, no code           |
| motion 15.1.0                 | logo, tagline, install, badges, TOC; Why, platforms, examples, AI, license, sponsors [S9] | logo, 5 badges [S9]                        | 5, longest ~21 [S9]        | section: skill, MCP, `llms.txt` [S9]   | 190 [S9]     | excellent                       |
| @tanstack/react-query 5.109.0 | hero, tagline, badges, 10 features [S10]                                                  | `<picture>`; ~12 badges [S10]              | 0 [S10]                    | none [S10]                             | 70 [S10]     | good, no code                   |
| primeng 22.1.7                | badges, hero image, one sentence, License [S11]                                           | 5 badges [S11]                             | 0 [S11]                    | none [S11]                             | 17 [S11]     | thin                            |
| @angular/cdk 22.3.6           | title, repo pointer, license [S12]                                                        | none [S12]                                 | 0 [S12]                    | none [S12]                             | 8 [S12]      | thin                            |
| @ngrx/signals 22.0.1          | title, repo pointer [S13]                                                                 | none [S13]                                 | 0 [S13]                    | none [S13]                             | 6 [S13]      | thin                            |
| @radix-ui/react-dialog 1.3.8  | title, docs link [S14]                                                                    | none [S14]                                 | 0 [S14]                    | none [S14]                             | 5 [S14]      | thin                            |
| vitest 5.1.2                  | badge, tagline, two links [S6]                                                            | 1 badge [S6]                               | 0 [S6]                     | none [S6]                              | 11 [S6]      | thin by choice                  |

- Only AG Grid of the 14 has a real comparison table (its Community vs Enterprise tiers, 29 rows). [S3]
- zustand compares in prose ("Why over redux / context"). [S5]

### `description` and `keywords`

| Package                 | description                                                                                   | keywords                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| @tanstack/angular-table | "Headless UI for building powerful tables & datagrids for Angular." [S15]                     | angular, table, angular-table, datagrid, tanstack-intent [S15]                    |
| ng-primitives           | long sentence: headless UI library, accessibility focus [S16]                                 | angular, primitives, headless, ui, component, directive, cdk, accessibility [S16] |
| zod                     | "TypeScript-first schema declaration and validation library with static type inference" [S25] | typescript, schema, validation, type, inference [S25]                             |
| motion                  | "An animation library for JavaScript and React." [S26]                                        | 12 terms [S26]                                                                    |
| hono                    | "Web framework built on Web Standards" [S27]                                                  | 15 terms, runtimes included [S27]                                                 |
| primeng                 | multi-sentence sales copy [S28]                                                               | 8 terms [S28]                                                                     |
| ag-grid-angular         | "AG Grid Angular Component" [S29]                                                             | none [S29]                                                                        |

### What npm renders

- npmjs.com renders the README as GitHub Flavored Markdown; it must sit at the package root; it updates only on publish. [S30][S31]
- GitHub supports `<picture>`, relative links and five alert types; that is GitHub's statement, not npm's. [S32]
- npm's theme toggle does not drive `prefers-color-scheme`, so a light-only wordmark can vanish. Developer report, 2026-11-25. [S33]
- The older npm renderer sanitised HTML and rewrote relative links from `repository`; it may not be current. [S34]

### Build

- `ng-packagr@22.3.0` is marked deprecated on npm: "Use the Angular CLI library builder (@angular/build:library) instead." [S20]
- CLI 22.3.0 adds `@angular/build:library`, deprecates `@angular/build:ng-packagr`, and adds a `use-library-builder` migration. [S21]
- It is the default for new libraries and does AOT plus Angular Package Format output. [S22][S23]
- Entry points are `exports` keys in the library `package.json`, each pointing at a `.ts` file inside the project root. [S23][S35]
- `compilationMode` defaults to tsconfig, else `partial`; options include `assets`, `allowedNonPeerDependencies`, `declarationMap`. [S24]
- `README.md` and `LICENSE*` at the library root are copied; other files need `assets`, and CSS also needs an `exports` entry. [S23]
- Publish partial-Ivy only; full-Ivy depends on the compiler ABI. [S37][S38]
- Nx 23.3.0 has no `library` executor. [S39] Nx 24.2.1 adds `@nx/angular:library` (needs Angular 22.3+). [S40]
- Nx says `@nx/angular:package` is deprecated from Angular 22.3. [S41]
- Nx 24.2.1 peers `@angular/build >=21 <23`. [S42]
- `@angular/build@22.3.2` needs TypeScript `>=6.0 <6.1`; the repo has 6.0.3. [S43][R4]
- Angular 22 needs Node `^22.22.3 || ^24.15.0 || >=26`; the root says `>=22.6`. [S44][R5]
- v22 is active to 2027-06; v23 is due about 2027-06. [S45]

### Manifest facts from comparable packages

| Field                           | ng-primitives 0.132.0 | @ngrx/signals 22.0.1       | @angular/cdk 22.3.6        |
| ------------------------------- | --------------------- | -------------------------- | -------------------------- |
| Angular peer                    | `^21 \|\| ^22` [S16]  | `^22.0.0` [S46]            | `^22 \|\| ^23` [S47]       |
| rxjs peer                       | `>=6.6.0` [S16]       | `^6.5.3 \|\| ^7.4.0` [S46] | `^6.5.3 \|\| ^7.4.0` [S47] |
| tslib                           | dependency [S16]      | dependency [S46]           | dependency [S47]           |
| sideEffects                     | false [S16]           | false [S46]                | false [S47]                |
| schematics / ng-add / ng-update | yes / yes / yes [S16] | yes / no / yes [S46]       | yes / no / yes [S47]       |
| provenance attestation          | yes [S16]             | yes [S46]                  | not shown [S47]            |

- Angular: list `@angular/*` as peers; an app must be on the library's build version or newer. [S38]
- `engines` is advisory; `peerDependenciesMeta.optional` stops auto-install. [S48]
- Always packed: `package.json`, README, LICENSE. CHANGELOG is not. [S48]
- Monorepo packages set `repository.directory`. [S48]

### Release

- SemVer: 0.y.z is initial development; start at 0.1.0. [S49]
- `^0.2.3` means `>=0.2.3 <0.3.0`, so a minor is the breaking boundary in 0.x. [S50]
- npm 11 refuses to publish a prerelease without `--tag`. [S51]
- A published name+version can never be reused. [S52]
- Trusted publishing: npm >= 11.5.1, Node >= 22.14, `id-token: write`, hosted runners, exact `repository.url` match. [S53]
- Provenance is automatic under it only for a public repo and public package. [S53]
- New trusted-publisher configs default to `npm stage publish` only; allow `npm publish` explicitly if wanted. [S53]
- A new config expires unless it publishes within 2 days. [S53]
- npm recommends "require 2FA and disallow tokens". [S53]
- Bypass-2FA tokens lose direct publish around 2027-02-28. [S54]
- Staged publishing (npm >= 11.15) works for a brand-new name; it leaves a public `0.0.0-stage` placeholder until approved. [S55]
- Nx's CI guide still shows a token secret, not OIDC; do not copy it. [S56][S54]
- Nx 23 bumps 0.x correctly by default (`adjustSemverBumpsForZeroMajorVersion: true`). [S57]
- Nx version plans (`.nx/version-plans/*.md`) replace commit parsing for bumps and changelog. [S58]
- This repo's commit header starts with an emoji and story tag. [R6]

### Pre-publish checks

- `npm pack --dry-run` lists the tarball without writing. [S59]
- `publint <dir>` lints the manifest and files for bundlers and Node. [S60]
- `attw --pack <dir> --profile esm-only` checks type resolution for an ESM-only package. [S61]

### Names

- A scope belongs to the npm user or org with that name; scoped packages are private unless `--access public`. [S62][S63]
- npm bans name squatting and handles trademark confusion under GitHub's policy. [S64]
- Registry search for `scope:ngp` returns 0 results. [S65]
- `www.npmjs.com/org/ngp` and `/~ngp` returned 403, so ownership of the scope is unknown. [S66][S67]
- ng-primitives ships `[ngp…]` attribute selectors. [R7]
- Neither installed 0.131.2 code nor the 0.132.0 `exports` has an `ngpTable*` name or a table/grid entry. [R8][S68]

## Inventory: repo scan (what breaks or leaks in a publish)

|     | Item                                                                                                     | Effect                                                                       | Source                                                        |
| --- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- |
| R1  | No `libs/table/package.json`                                                                             | cannot build or publish as a library                                         | `libs/table/project.json` (folder glob)                       |
| R9  | `build` uses `@angular/build:application`, `browser: src/index.ts`, hashed prod output                   | emits an app bundle, no APF, no types                                        | `libs/table/project.json:28-49`                               |
| R2  | No LICENSE at root or in the lib; root says MIT                                                          | tarball ships without licence text                                           | `package.json:5`                                              |
| R3  | README says "Zero runtime dependencies beyond `@angular/core`"                                           | false: runtime `rxjs` `Subject`                                              | `libs/table/README.md:4`                                      |
| R10 | `Subject` from rxjs                                                                                      | rxjs must be a peer                                                          | `src/api/features/expansion/state.ts:2`                       |
| R11 | same                                                                                                     | same                                                                         | `src/api/features/with-selection/feature.ts:2`                |
| R12 | same                                                                                                     | same                                                                         | `src/api/features/with-sorting/feature.ts:2`                  |
| R13 | `/forms` imports `../directives/…` (implementation lives under primary's folder)                         | allowed only if primary never imports it; it does not                        | `src/forms/index.ts:6`                                        |
| R14 | forms directive imports `../api/types` (type) across entry points                                        | use `from '@ngp/table'`                                                      | `src/directives/ngp-table-row-field.directive.ts:14`          |
| R15 | same relative cross-entry import                                                                         | same                                                                         | `src/directives/ngp-table-row-field.resolve.ts:3`             |
| R16 | `@angular/forms/signals` type imports only in `/forms` files                                             | `@angular/forms` = optional peer                                             | `src/directives/ngp-table-row-field.directive.ts:11`          |
| R17 | `paths` map `@ngp/table*` to source                                                                      | dev only; check the builder resolves `/forms` → built primary                | `tsconfig.base.json:16-18`                                    |
| R18 | `importHelpers: true`                                                                                    | emitted code may need `tslib`                                                | `tsconfig.base.json:10`                                       |
| R19 | lib tsconfig includes `src/**/*.ts`, excludes only spec/test                                             | stories (msw, Storybook), mocks, `ng-dev-mode.testing.ts` are in the program | `libs/table/tsconfig.lib.json:12-13`                          |
| R21 | `declarationMap: true`                                                                                   | `.d.ts.map` would point at unshipped sources                                 | `libs/table/tsconfig.lib.json:8`                              |
| R22 | `row-animation.css` exists, not exported                                                                 | needs `assets` + `exports`, else unreachable                                 | `src/row-animation.css:1-6`                                   |
| R23 | CSS and JSDoc cite `docs/…` and ADRs (163 matches in 65 files, specs and mock included)                  | dead references in shipped `.d.ts`/CSS                                       | `src/api/create-table.ts:13`, `src/row-animation.css:2`       |
| R24 | mocks beside source                                                                                      | not exported; keep unreachable from entries                                  | `src/table.mock.ts`, `src/engine/grouping/grouping.mock.ts:3` |
| R25 | `declare const ngDevMode` guards                                                                         | fine: Angular defines the global                                             | `src/api/create-columns.ts:18`                                |
| R26 | no `declare global`; `declare module` only in a spec                                                     | no global type leak                                                          | `src/schema/stage-schema.types.spec.ts:17`                    |
| R27 | no non-story import of `@nx/*`, app paths, `ng-primitives`, `@ng-icons`, `msw` from entry-reachable code | no app leak found (static grep)                                              | `src/index.ts:5-148`                                          |

## Synthesis

- **Page length.** Two camps: pointer pages (cdk, ngrx, radix, primeng, ng-primitives) lean on brand and docs site; landing pages (TanStack, zod, Motion, AG Grid) sell on npm. A new library has no brand, so take the second camp, capped near 200 lines. [S1][S4][S9][S12]
- **Code on page.** TanStack and react-query show none; zod, zustand, hono lead with it. For a composable `createTable()` + `with-*()` API the sample is the pitch. [S2][S10][S4][S7]
- **Comparison table.** Rare. AG Grid's compares its own tiers. A competitor matrix goes stale and needs proof per cell; use a short "When to use / not use" instead. [S3]
- **Builder.** ng-packagr is familiar and works on 22.2; the CLI builder is where Angular went. Starting a new library on a deprecated tool buys a forced migration. [S20][S21]
- **Toolchain route.** (a) Bump Angular to 22.3 and set `executor: @angular/build:library` on Nx 23.3.0; Nx already runs `@angular/build:*` executors here. (b) Also migrate to Nx 24.2.1 and use `@nx/angular:library`. (a) is smaller; (a) is untested. [S21][S40][R9]
- **Agent content.** Skills/docs version with the package (TanStack ships `skills/`, Intent adds the `tanstack-intent` keyword); PrimeNG and MUI ship MCP as separate packages, per the sibling doc. [S36][R20]

## Recommended page outline (`libs/table/README.md`)

| #   | Section                                                                                                             | Purpose              | Asset                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------- |
| 1   | Logo, one-line pitch: "Headless, signal-based data table engine for Angular"                                        | identify in 3 s      | one theme-neutral logo, legible on white and dark [S33] |
| 2   | Badges (4-5): npm version, Angular peer, license, CI, bundle size                                                   | trust                | shields.io                                              |
| 3   | Link row: Docs, Examples, API, GitHub, Changelog                                                                    | exit to depth        | none                                                    |
| 4   | Hero image: a real table with grouping + selection                                                                  | show, since headless | 1 PNG, ~1600 px, own background; GIF optional           |
| 5   | Why: 4-6 bullets (attribute-only, signals, opt-in features, column schema, optimistic edits, a11y only as verified) | differentiate        | none                                                    |
| 6   | Install + requirements table (Angular, rxjs, forms optional)                                                        | avoid peer errors    | none                                                    |
| 7   | Quick start: one complete component + template, <= 30 lines                                                         | copy-paste success   | none                                                    |
| 8   | Compose features: same table + 3 `with-*()` lines                                                                   | show the model       | none                                                    |
| 9   | Feature table: feature, import, one-line, docs link                                                                 | scannable surface    | none                                                    |
| 10  | `@ngp/table/forms` and row animation CSS import                                                                     | secondary entries    | none                                                    |
| 11  | When to use / when not (no built-in styles, no virtual scroll unless shipped)                                       | honest fit           | none                                                    |
| 12  | Using with AI agents: shipped docs path, `llms.txt`, skills, MCP package                                            | agent entry          | none                                                    |
| 13  | Compatibility + versioning (0.x: minor may break)                                                                   | set expectation      | none                                                    |
| 14  | Contributing, License, non-affiliation line                                                                         | legal                | none                                                    |

- `description`: "Headless, signal-based data table engine for Angular: composable sorting, filtering, grouping, tree, selection and editing."
- `keywords`: `angular`, `angular-table`, `datatable`, `data-grid`, `datagrid`, `table`, `headless`, `signals`, `directive`, `grouping`, `sorting`, `filtering`.
- Write all image and doc links as absolute URLs; pin images to a tag. Skip alerts and `<picture>` until seen on the live page.
- Open the rendered page after the first publish; fixes need a new version. [S31]

## Recommended manifest (`libs/table/package.json`, source form)

```json
{
  "name": "@ngp/table",
  "version": "0.1.0",
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/DvirMon/ng-table.git",
    "directory": "libs/table"
  },
  "homepage": "<docs site URL>",
  "bugs": { "url": "https://github.com/DvirMon/ng-table/issues" },
  "publishConfig": { "access": "public" },
  "sideEffects": ["**/*.css"],
  "peerDependencies": {
    "@angular/core": "^22.3.0",
    "@angular/forms": "^22.3.0",
    "rxjs": "^7.4.0"
  },
  "peerDependenciesMeta": { "@angular/forms": { "optional": true } },
  "dependencies": { "tslib": "^2.3.0" },
  "exports": {
    ".": "./src/index.ts",
    "./forms": "./src/forms/index.ts",
    "./row-animation.css": "./row-animation.css"
  }
}
```

- The builder writes `types`/`default` for each `.ts` entry and merges custom subpaths. [S23]
- No `files` (publish the dist folder), no `engines`, no `funding` until there is a sponsor page.
- `sideEffects` as a CSS glob is a precaution, not a tested need.

## Against

- ng-packagr has years of use; `@angular/build:library` is about two months old (22.3.0) and its edge cases are unknown. [S21][S22]
- A floor of `^22.3.0` excludes apps on 22.0-22.2; building on 22.2 with ng-packagr would reach them, on a deprecated tool. [S38][S20]
- Renaming away from `ngp` costs selectors, class names, docs and stories; no legal conflict was found, and no `ngpTable*` clash exists. [S68][R8]
- A rich README duplicates the docs site and can drift; the pointer pages avoid that. [S12][S13]

## Not researched

- Agent-facing content design and MCP design: see the two sibling docs. [R20]
- Size budgets, bundle analysis, CDN/StackBlitz demos, docs-site hosting, SSR compatibility of the directives.
- Changesets beyond its purpose statement. [S69]

## Unverified

- Whether the library builder accepts this layout (`/forms` source under `src/`, implementation in `src/directives/`), keeps stories out, allows `tslib` by default, and enforces cross-entry import rules. Confirm with one build.
- Whether it writes `sideEffects` or `type: module` by default; set explicitly and read `dist`.
- npm's current handling of `<picture>`, alerts, `<details>`, relative links. Confirm on a published page.
- Ownership of the `@ngp` scope. Confirm by trying to create the org while signed in.
- That trusted publishing needs an existing package (inferred: it is set in package settings). [S53]
- Nx conventional-commit parsing of the emoji header (inferred to fail).
- Whether `@angular/forms` types reach the root `.d.ts` (static grep says no). Confirm in `dist`.
- Whether the GitHub repo is public (needed for provenance and README image URLs).
- Angular 22.0-22.2 compatibility of a 22.3-built package.
- A table request among ng-primitives issues: page 1 of 2 search results showed none by title. [S70]

## Recommended decisions

1. **Builder: `@angular/build:library`**, after `ng update` to Angular 22.3. ng-packagr is deprecated. Keep Nx 23.3.0; move to Nx 24 separately. [S20][S21]
2. **Source layout stays**; add `package.json`, fix the two cross-entry type imports, add `tsconfig.lib.prod.json` (partial, no `declarationMap`, exclude stories, mocks, testing). [R14][R19][R21]
3. **Entries: `.` and `./forms`** plus `./row-animation.css`. Do not split per feature: `with-*()` already tree-shakes with `sideEffects` set (expected, measure). [S37]
4. **Peers as in the manifest.** `rxjs` peer is mandatory; correct the README claim. [R3][R10]
5. **Licence:** add `libs/table/LICENSE` (MIT text, owner's name and year) and a root copy. [R2]
6. **Ship agent content in the package**: `docs/`, `llms.txt`, `skills/` through `assets`, plus the `tanstack-intent` keyword only if Intent is used. [S36]
7. **MCP as a separate package** (`@ngp/table-mcp`) with `bin`, reading docs from the installed `@ngp/table`. Keeps server deps out of the library. [R20][S24]
8. **No `ng add`/`ng update` in v0.1.** Nothing to wire: no providers, no required styles. Add `ng-update` with the first mechanical breaking change. [S71]
9. **Versioning:** start `0.1.0` on `latest`; minor = breaking. Prereleases use `--tag next`. [S50][S51]
10. **Release tool: Nx Release** with version plans, per-project changelog, GitHub release; publish from `dist/libs/table`. No new dependency. [S57][S58][S72]
11. **Publishing:** first release by the owner with 2FA; then trusted publishing with `npm stage publish` from CI and "disallow tokens". [S53][S55]
12. **Page:** the 14-section outline, about 200 lines, code-first, absolute URLs, one theme-neutral logo. [S4][S9][S33]
13. **Name (owner decides, before 0.1.0):** I recommend leaving `ngp`. The scope and prefix read as part of ng-primitives. If kept, say "not affiliated with ng-primitives" and tell its maintainer. [R7]
14. **CI gate before any publish:** build, `npm pack --dry-run`, publint, attw, then a fresh `ng new` app installing the tarball, importing both entries and the CSS. [S59][S60][S61]

## Publish checklist

### An agent can do (builds and installs only after the owner says yes)

- [ ] Bump Angular to 22.3.x and Node `engines`.
- [ ] Add `libs/table/package.json`, `LICENSE`, `tsconfig.lib.prod.json`; switch the `build` executor.
- [ ] Fix cross-entry imports; strip `docs/`/ADR references from shipped comments.
- [ ] Write README, `CHANGELOG.md`, shipped docs/skills; prepare hero image and logo.
- [ ] Configure `release` in `nx.json` and the publish workflow (`id-token: write`, Node 24, npm >= 11.15).
- [ ] Run build, dry-run pack, publint, attw, smoke install; report the file list.

### Only the npm account owner can do

- [ ] Decide the name and prefix.
- [ ] Create/claim the npm scope; enable 2FA.
- [ ] Confirm the GitHub repo is public.
- [ ] Review the dry-run file list; do the first `npm publish --access public` (or stage and approve).
- [ ] Add the trusted publisher on npmjs.com (owner, repo, workflow file, allowed actions); publish within 2 days.
- [ ] Set "require 2FA and disallow tokens"; revoke old tokens.
- [ ] Approve each staged release; check the live package page.

## Sources

|        | Source                                                                                                                                             | Version    | Verified                                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------- |
| S1     | https://unpkg.com/ng-primitives@0.132.0/README.md                                                                                                  | 0.132.0    | yes                                                           |
| S2     | https://unpkg.com/@tanstack/angular-table@latest/README.md                                                                                         | 9.3.8      | yes                                                           |
| S3     | https://unpkg.com/ag-grid-angular@latest/README.md                                                                                                 | 37.0.0     | yes                                                           |
| S4     | https://unpkg.com/zod@latest/README.md                                                                                                             | 4.6.7      | yes                                                           |
| S5     | https://unpkg.com/zustand@latest/README.md                                                                                                         | 5.1.1      | yes                                                           |
| S6     | https://unpkg.com/vitest@latest/README.md                                                                                                          | 5.1.2      | yes                                                           |
| S7     | https://unpkg.com/hono@latest/README.md                                                                                                            | 5.0.8      | yes                                                           |
| S8     | https://unpkg.com/drizzle-orm@latest/README.md                                                                                                     | 0.45.4     | yes                                                           |
| S9     | https://unpkg.com/motion@latest/README.md                                                                                                          | 15.1.0     | yes                                                           |
| S10    | https://unpkg.com/@tanstack/react-query@latest/README.md                                                                                           | 5.109.0    | yes                                                           |
| S11    | https://unpkg.com/primeng@latest/README.md                                                                                                         | 22.1.7     | yes                                                           |
| S12    | https://unpkg.com/@angular/cdk@22.3.6/README.md                                                                                                    | 22.3.6     | yes                                                           |
| S13    | https://unpkg.com/@ngrx/signals@22.0.1/README.md                                                                                                   | 22.0.1     | yes                                                           |
| S14    | https://unpkg.com/@radix-ui/react-dialog@latest/README.md                                                                                          | 1.3.8      | yes                                                           |
| S15    | https://registry.npmjs.org/@tanstack/angular-table/latest                                                                                          | 9.3.8      | yes                                                           |
| S16    | https://registry.npmjs.org/ng-primitives/latest                                                                                                    | 0.132.0    | yes                                                           |
| S20    | https://registry.npmjs.org/ng-packagr/latest                                                                                                       | 22.3.0     | yes — `deprecated` field; changed the build recommendation    |
| S21    | https://github.com/angular/angular-cli/releases/tag/v22.3.0                                                                                        | 22.3.0     | yes                                                           |
| S22    | https://blog.ninja-squad.com/2026/11/18/what-is-new-angular-22.3                                                                                   | 22.3       | yes — secondary                                               |
| S23    | https://raw.githubusercontent.com/angular/angular/main/adev/src/content/tools/libraries/creating-libraries.md                                      | main       | yes — unpinned; newer than the rendered angular.dev text read |
| S24    | https://raw.githubusercontent.com/angular/angular-cli/v22.3.0/packages/angular/build/src/builders/library/schema.json                              | 22.3.0     | yes                                                           |
| S25    | https://registry.npmjs.org/zod/latest                                                                                                              | 4.6.7      | yes                                                           |
| S26    | https://registry.npmjs.org/motion/latest                                                                                                           | 15.1.0     | yes                                                           |
| S27    | https://registry.npmjs.org/hono/latest                                                                                                             | 5.0.8      | yes                                                           |
| S28    | https://registry.npmjs.org/primeng/latest                                                                                                          | 22.1.7     | yes                                                           |
| S29    | https://registry.npmjs.org/ag-grid-angular/latest                                                                                                  | 37.0.0     | yes                                                           |
| S30    | https://blog.github.com/changelog/2020-12-01-npm-uses-github-flavored-markdown/                                                                    | —          | yes                                                           |
| S31    | https://docs.npmjs.com/about-package-readme-files                                                                                                  | —          | yes                                                           |
| S32    | https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax | —          | yes                                                           |
| S33    | https://github.com/windi-ui/windi-ui/pull/68                                                                                                       | —          | yes — third-party observation                                 |
| S34    | https://raw.githubusercontent.com/npm/marky-markdown/master/README.md                                                                              | master     | yes — likely legacy                                           |
| S35    | https://raw.githubusercontent.com/angular/angular-cli/v22.3.0/packages/angular/build/src/builders/library/pipeline/entry-points.ts                 | 22.3.0     | yes — source read                                             |
| S36    | https://tanstack.com/intent/latest/docs/getting-started/quick-start-maintainers                                                                    | latest     | yes                                                           |
| S37    | https://angular.dev/tools/libraries/angular-package-format                                                                                         | 22         | yes                                                           |
| S38    | https://angular.dev/tools/libraries/creating-libraries                                                                                             | 22         | yes                                                           |
| S39    | https://raw.githubusercontent.com/nrwl/nx/23.3.0/packages/angular/executors.json                                                                   | 23.3.0     | yes                                                           |
| S40    | https://unpkg.com/@nx/angular@24.2.1/executors.json                                                                                                | 24.2.1     | yes                                                           |
| S41    | https://nx.dev/docs/technologies/angular/executors                                                                                                 | —          | yes                                                           |
| S42    | https://registry.npmjs.org/@nx/angular/latest                                                                                                      | 24.2.1     | yes                                                           |
| S43    | https://registry.npmjs.org/@angular/build/latest                                                                                                   | 22.3.2     | yes                                                           |
| S44    | https://angular.dev/reference/versions                                                                                                             | 22         | yes                                                           |
| S45    | https://angular.dev/reference/releases                                                                                                             | —          | yes                                                           |
| S46    | https://registry.npmjs.org/@ngrx/signals/latest                                                                                                    | 22.0.1     | yes                                                           |
| S47    | https://registry.npmjs.org/@angular/cdk/latest                                                                                                     | 22.3.6     | yes                                                           |
| S48    | https://docs.npmjs.com/cli/v11/configuring-npm/package-json                                                                                        | 11         | yes                                                           |
| S49    | https://semver.org/                                                                                                                                | 2.0.0      | yes                                                           |
| S50    | https://raw.githubusercontent.com/npm/node-semver/main/README.md                                                                                   | main       | yes                                                           |
| S51    | https://github.com/npm/cli/releases/tag/v11.0.0                                                                                                    | 11.0.0     | yes                                                           |
| S52    | https://docs.npmjs.com/cli/v11/commands/npm-publish                                                                                                | 11         | yes                                                           |
| S53    | https://docs.npmjs.com/trusted-publishers                                                                                                          | —          | yes                                                           |
| S54    | https://blog.github.com/changelog/2026-12-14-npm-ending-bypass-2fa-direct-publishing-feb-28-2027-whats-next-ga/                                    | —          | yes                                                           |
| S55    | https://docs.npmjs.com/staged-publishing                                                                                                           | —          | yes                                                           |
| S56    | https://nx.dev/docs/guides/nx-release/publish-in-ci-cd                                                                                             | —          | yes                                                           |
| S57    | https://raw.githubusercontent.com/nrwl/nx/23.3.0/packages/nx/src/config/nx-json.ts                                                                 | 23.3.0     | yes                                                           |
| S58    | https://nx.dev/docs/guides/nx-release/file-based-versioning-version-plans                                                                          | —          | yes                                                           |
| S59    | https://docs.npmjs.com/cli/v11/commands/npm-pack                                                                                                   | 11         | yes                                                           |
| S60    | https://publint.dev/docs/                                                                                                                          | —          | yes                                                           |
| S61    | https://raw.githubusercontent.com/arethetypeswrong/arethetypeswrong.github.io/main/packages/cli/README.md                                          | main       | yes                                                           |
| S62    | https://docs.npmjs.com/about-scopes                                                                                                                | —          | yes                                                           |
| S63    | https://docs.npmjs.com/creating-and-publishing-scoped-public-packages                                                                              | —          | yes                                                           |
| S64    | https://docs.npmjs.com/policies/disputes                                                                                                           | —          | yes                                                           |
| S65    | https://registry.npmjs.org/-/v1/search?text=scope:ngp&size=20                                                                                      | —          | yes                                                           |
| S66    | https://www.npmjs.com/org/ngp                                                                                                                      | —          | no — 403                                                      |
| S67    | https://www.npmjs.com/~ngp                                                                                                                         | —          | no — 403                                                      |
| S68    | https://unpkg.com/ng-primitives@0.132.0/package.json                                                                                               | 0.132.0    | yes — exports list                                            |
| S69    | https://raw.githubusercontent.com/changesets/changesets/main/README.md                                                                             | main       | yes                                                           |
| S70    | https://github.com/ng-primitives/ng-primitives/issues?q=table                                                                                      | —          | partial — page 1 titles                                       |
| S71    | https://angular.dev/tools/cli/schematics-for-libraries                                                                                             | 22         | yes                                                           |
| S72    | https://nx.dev/docs/guides/nx-release/updating-version-references                                                                                  | —          | yes                                                           |
| R1     | libs/table/project.json                                                                                                                            | —          | yes — read; no package.json in glob                           |
| R2     | package.json:5                                                                                                                                     | —          | yes — no LICENSE found by glob                                |
| R3     | libs/table/README.md:4                                                                                                                             | —          | yes                                                           |
| R4     | package.json:84                                                                                                                                    | —          | yes                                                           |
| R5     | package.json:8                                                                                                                                     | —          | yes                                                           |
| R6     | CLAUDE.md:26                                                                                                                                       | —          | yes                                                           |
| R7     | node_modules/ng-primitives/fesm2022/ng-primitives-accordion.mjs:38                                                                                 | 0.131.2    | yes (main checkout)                                           |
| R8     | node_modules/ng-primitives/fesm2022 (grep `ngpTable\|NgpTable`: no match)                                                                          | 0.131.2    | yes                                                           |
| R20    | docs/discovery/agent-support-mcp-practices.md and docs/discovery/agent-support-library-precedents.md                                               | 2027-01-01 | partial — headers and the cited rows read                     |
| R9-R27 | paths in the Inventory table, relative to `libs/table/` unless rooted                                                                              | —          | yes — read or grep                                            |
