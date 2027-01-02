# Site platform: what the docs site needs before a public launch

**Date:** 2027-01-02 · **Depth:** standard

## Corrections from checking `origin/main`

The report below read a checkout 42 commits behind `origin/main`. These points
replace what it says about the library package and API extraction:

- **Package: built, not missing.** `libs/table/package.json` exists (`@ngp/table`
  0.1.0), `build` uses `@angular/build:library`, and `release.yml` stages the
  npm release. Its header says the owner publishes the first version by hand.
  Whether that happened is not checked. `feat/ng-signal-table-rename` renames
  the package to `ng-signal-table`.
- **API extraction: a catalog already exists.** `libs/table/tools/generate-catalog.ts`
  writes `libs/table/guide/api.json` from both public entry points: kind, area,
  signature, summary, members, related symbols. Start the API pages from it,
  not from a new extractor. Directive entries include selector and inputs (checked).
- **Consumer docs exist.** `libs/table/guide/` holds guides for getting started
  and each feature, plus examples that CI compiles.
- **CI:** still does not run `site:content:check` or `site:pages:check`, and still
  excludes site tests. That part of the report holds.

## Answer

Launch blockers: a published library package, static prerender, per-page SEO basics, a host with
preview builds and a real 404, and the existing content checks run in CI. Recommended shape:
`@angular/ssr` with `outputMode: static`, on Cloudflare Pages, with no new runtime services.
Search already has a settled decision and needs no library. API extraction, StackBlitz,
versioning and analytics can follow launch, unless the API reference is a launch page.
[R1][R5][S1][S14]

## Method

- Installed in the repo: Angular 22.2.2, compiler-cli 22.2.2, shiki `^4.6.0`, marked `^18.3.0`,
  playwright `^1.64.0`, TypeScript 6.0.3. [R3]
- Tool versions are the npm registry `latest` on 2027-01-02.
- Hosting and analytics pages carry no version. They were read on 2027-01-02.
- Nothing was built or run. Every statement about how prerendering will behave is an inference.

## Summary

| Topic                      | Recommendation                                                | Effort | Blocker                          |
| -------------------------- | ------------------------------------------------------------- | ------ | -------------------------------- |
| Installable package        | Give `libs/table` a library build and publish it              | M      | yes                              |
| Prerender                  | `@angular/ssr`, `outputMode: static`                          | M      | yes                              |
| SEO                        | Titles exist; add description, canonical, OG, sitemap, robots | M      | yes                              |
| Search                     | Keep the built-in search (settled)                            | S      | no                               |
| API reference              | Angular compiler extractor to JSON                            | L      | only if API pages ship at launch |
| Demo source                | Keep; highlight at build time                                 | S      | no                               |
| StackBlitz                 | `@stackblitz/sdk`, after publish                              | M      | no                               |
| Versioned docs             | One "latest" site plus a version label                        | S      | no                               |
| llms.txt and `.md` copies  | Generate from the content generator                           | S      | no                               |
| Hosting and previews       | Cloudflare Pages                                              | S-M    | yes                              |
| Accessibility checks       | axe through Playwright on built pages                         | M      | no (one manual pass: yes)        |
| Link and stale-demo checks | Run existing `--check` scripts in CI, then add a link check   | S      | yes                              |
| Performance budget         | Keep Angular budgets; add Lighthouse CI later                 | S      | no                               |
| Analytics                  | Cloudflare Web Analytics, or none                             | S      | no                               |
| 404 and redirects          | Prerendered `404.html`; no redirects at launch                | S      | yes (404)                        |

## Evidence by topic

### 0. Installable package (found while checking StackBlitz and versioning)

- Today: `libs/table` has no `package.json` or `ng-package.json`. Its `build` target is the
  application builder on `index.ts`. The root package is private. [R2][R3:6]
- Demos import `@ngp/table`, which resolves only through a path alias. [R4]
- Options: ng-packagr library build and npm publish; or launch as "not yet installable".
- Recommendation: publish first. Settle the name before that (see step 1 of the research plan on
  the rename branch). **M. Blocker: yes.**

### 1. Prerendering / SSR

- Today: browser-only build, no `server` or `outputMode` option [R1:9-25]. Providers have no
  hydration [R5:10-17].
- `outputMode: static` prerenders at build time; `getPrerenderParams` covers parameter routes;
  `ng add @angular/ssr` adds it to an existing app. [S1]
- The guide says server rendering cannot use `window`, `document`, `navigator` or `location`;
  `afterNextRender` is skipped on the server. [S1]
- Hydration needs an explicit `<tbody>` and valid HTML. Direct DOM writes break it. The
  server-side sorting demo already declares `<tbody>`. [S2][R6:32]
- Risk (inference): `window.scrollTo` runs in a router event subscription and will likely throw on
  the server [R7:21-28].
- Risk (inference): page bodies and demo source use native `fetch` of files that no server serves
  during the build [R8:44-45][R9:17]. `resource()` registers a pending task, so the render waits
  for the loader [R10:404].
- Options: (a) static prerender; (b) request-time SSR, which needs a server for static content;
  (c) client-only, which serves an empty shell to crawlers.
- Recommendation: (a). Have the generator emit page bodies and demo sources as lazy TypeScript
  modules, so server and client load them the same way. Test interactive demos after hydration.
  **M. Blocker: yes.**

### 2. SEO

- Today: one static `<title>`, no description, canonical, OG or Twitter tags [R11:3-14]. Route
  titles are resolved per page [R12:57-58]. `public/` has no robots or sitemap file [R13].
- Settled: title format, and `hidden` pages excluded from the sitemap. [R14]
- The OG image (1200×630), favicon and logo do not exist. One OG image is enough for now. [R15]
- The generator rejects unknown frontmatter keys, so `description` must be added there.
  [R16:61]
- Options: Angular `Meta`/`Title` services plus a generated sitemap; or post-process built HTML.
- Recommendation: add `description` to frontmatter, set tags from page state so prerender writes
  them, and have `generate-content.mts` emit `sitemap.xml` and `robots.txt`. **M. Blocker: yes.**

### 3. Search

- Today: one generator writes `search-index.json` (page plus H2/H3 records), fetched when the
  overlay first opens. The overlay is mounted in `app.html`. [R16:393-416][R17]
- Settled: no search library; DocSearch rejected; hidden pages not indexed; word-start matching.
  API names as their own rows is open. [R18]
- Recommendation: keep it. Before launch, confirm that recent searches use browser storage: the
  mock file is in memory only [R19], while the spec says local to the browser [R20]. **S. Blocker:
  no.**

### 4. API reference from source

- Today: no extractor. The spec wants one table per surface with the same columns [R21]. The
  directives use signal inputs [R22:44]. `create-table.ts` has one `/**` block, so coverage needs
  the step 3 audit [R23].

| Tool                                      | Knows Angular selectors and signal inputs                 | Fit                               | Note                                                       |
| ----------------------------------------- | --------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------- |
| compiler-cli 22.2.2 `getApiDocumentation` | yes: selector, `exportAs`, input alias, required [R24]    | JSON for our own pages            | Installed; not a documented public API (inference) [R25]   |
| TypeDoc 0.28.20                           | no Angular support found (inference) [S3]                 | Generic TS reference              | Peer range includes TS 6.0 [S3]                            |
| Compodoc 2.0.0                            | changelog lists signal inputs, `model()`, `output()` [S4] | Its own docs UI                   | TS compatibility not checked [S5]                          |
| API Extractor 7.61.3                      | no Angular support checked                                | API report, breaking-change guard | Depends on TS 6.0.3 [S6]                                   |
| ng-doc 22.2.4                             | not checked                                               | Whole docs framework              | Requires `@angular/build` 22; would replace this site [S7] |

- ng-primitives runs its own `api-extraction` target before build and llms. [S8]
- Recommendation: a small script over `getApiDocumentation` that writes JSON, rendered by the
  existing table components. It reuses the compiler that builds the library. Pin it to the
  Angular version and fail CI on drift. Spike it first: signal inputs, functions and the generated
  `createTable` overloads were not run. Fallback: TypeDoc JSON. **L. Blocker: only if API pages
  ship at launch.**

### 5. Demo source with highlighting

- Today: the generator formats each demo's `.ts` files with Prettier into JSON [R16:281-307]; the
  demo block fetches them for a Source tab [R26]; Shiki is imported on first use [R27:19].
- Only `.ts` files are collected, so an external `.html` or `.css` would be silently missing from
  the Source tab. [R16:287-289]
- The full `shiki` entry is 6.4 MB minified (1.2 MB gzip) of themes and languages; its docs
  recommend fine-grained imports for web apps. [S9]
- Recommendation: highlight in the generator and ship tokens, or use `shiki/core` with only the
  languages used. Add a check that demo folders hold no non-`.ts` sources. **S. Blocker: no.**

### 6. StackBlitz

- Today: none.
- `@stackblitz/sdk` 1.11.1 `openProject` takes text files and a template. `angular-cli` runs on
  EngineBlock; `node` runs on WebContainers and needs a `package.json`. [S10][S11]
- WebContainers support is full on Chromium and beta on Firefox and Safari. [S12]
- Options: SDK from the demo JSON; a link to a maintained starter repo; none.
- Recommendation: after publish, "Open in StackBlitz" through the SDK with the `node` template
  and one shared scaffold. Demos depend on the published package. **M. Blocker: no.**

### 7. Versioned docs

- Today: none; the library has no version of its own. [R2]
- Options: version switcher with multiple builds; one build per release on separate subdomains;
  latest only.
- Recommendation: latest only, with the version shown in the navbar. Keep git tags so an old
  build can be deployed at the first breaking major. **S. Blocker: no.**

### 8. llms.txt and Markdown copies

- Today: the repo-root `llms.txt` is a contributor map of `CONTEXT.md` files, not consumer docs
  [R28:1-18]. `public/content/<slug>.md` already holds each page body without frontmatter
  [R16:515-518].
- Those copies have no H1 and keep `::demo` lines. Four pages render from hand-written
  components, and the check compares only their headings, so prose can drift from the Markdown.
  [R16:517][R29:10-24][R30:1-10]
- The spec: H1, summary, H2 link lists; `.md` versions at `page.md`; advertise them with
  `rel="alternate" type="text/markdown"`. [S13]
- Recommendation: the site generator emits `public/llms.txt` and clean `.md` files (add the H1,
  replace `::demo` with the source). Leave the root generator alone. **S. Blocker: no.**

### 9. Hosting, deployment, previews

- Today: no deploy workflow among the six workflows, and no host config. CI builds affected
  projects only. [R31][R32:41-42]

| Host                             | PR previews                  | Previews noindexed    | 404                                  |
| -------------------------------- | ---------------------------- | --------------------- | ------------------------------------ |
| Cloudflare Pages                 | yes, for same-repo PRs [S14] | yes, by default [S14] | nearest `404.html` [S15]             |
| Netlify                          | yes [S16]                    | yes, header [S16]     | not checked                          |
| Cloudflare Workers static assets | not checked                  | not checked           | `not_found_handling: 404-page` [S17] |
| GitHub Pages                     | not checked                  | not checked           | `404.html` [S18]                     |

- Recommendation: Cloudflare Pages. It covers previews, `_redirects` [S19] and analytics in one
  account. Netlify is an equal fallback. Pricing and fork-PR behavior are unverified.
  **S-M. Blocker: yes.**

### 10. Accessibility checks

- Today: the a11y addon is in the site's Storybook only [R33:5]. No check of site pages.
- Options: `@axe-core/playwright` 4.14.1 on the built site [S20]; Lighthouse CI accessibility
  category [S21]; manual only.
- Recommendation: axe over every prerendered route, including one interaction per demo. Do one
  manual keyboard and screen-reader pass before launch. **M. Blocker: no for the CI gate, yes for
  the manual pass.**

### 11. Broken links and stale demos

- Today: `site:content:check` (stale generated files, missing demo folder, anchor mismatch) and
  `site:pages:check` (component headings) exist [R3:25-26][R16:532-540], but CI runs neither
  [R32:26-42]. Site tests are excluded from CI [R32:38-40].
- Typecheck compiles the demos (inference from the import graph) [R1:68-75]. A `::demo` id absent
  from `DEMO_LOADERS` fails only at runtime [R26][R34].
- No relative or in-site Markdown links were found in `apps/site/content/`. [P1]
- Options for a crawl: `linkinator` 8.1.0 (Node 22 or later) [S22]; own checker in the generator.
- Recommendation: add both checks to the CI matrix now. Add a registry-versus-`::demo` check.
  After prerender, crawl the output with linkinator for internal links on PRs. **S. Blocker:
  yes.**

### 12. Performance budget

- Today: initial bundle 500 kB warn, 1 MB error; component style 4 kB / 8 kB [R1:28-39]. CI
  builds production by default, so errors already gate [R1:12][R32:41-42]. Current size unknown.
- Fonts load from Google Fonts, a decision on record. [R15]
- Option: `@lhci/cli` 0.18.0 with `staticDistDir` and assertions. [S21][S23]
- Recommendation: keep the budgets; add Lighthouse CI as warn-only after prerender. **S.
  Blocker: no.**

### 13. Analytics and privacy

- Today: none. Google Fonts is already a third-party request, with the privacy cost accepted. [R15]
- Cloudflare Web Analytics: free, no cookies or localStorage, no fingerprinting, needs a
  script. [S24]
- Plausible: no cookies; a daily salted hash of IP and user agent; paid subscription. [S25]
- Recommendation: Cloudflare Web Analytics if hosted there, otherwise none. Add one line of
  privacy text. Whether a consent banner is needed is a legal question, not answered here.
  **S. Blocker: no.**

### 14. 404 and redirects

- Today: `**` route renders Not Found, client-side only [R35:11-16].
- Settled: a real HTTP 404 is required [R36]; no redirect table in route resolution, and
  trailing-slash canonical form is a deployment choice [R14].
- Pages serves `index.html` for unknown paths unless a top-level `404.html` exists. [S15]
- Recommendation: prerender a Not Found route and copy it to `404.html` (inference: needs a
  small post-build step). No redirects at launch. If a slug changes after launch, ask whether a
  host `_redirects` file is compatible with the settled rule. **S. Blocker: yes.**

## Synthesis

- Prerender is the hinge. SEO tags, the real 404, link crawling, axe and Lighthouse all read
  the built HTML. Do it first.
- The package is the second hinge. Installation docs, StackBlitz and versioning wait on it.
- Suggested order: CI checks, package, prerender, host, SEO, then the rest.

## Against

- Prerender could wait: a client-only launch is cheaper. It would then lack a real 404 without
  extra host work, and per-page tags would exist only after scripts run.
- The compiler extractor has no stability promise that was found. TypeDoc is safer to maintain
  if selector and alias columns are not needed.

## Not researched

- Vercel, Firebase Hosting, lychee, DocSearch (already settled).
- Custom domain, cost, CDN caching headers, security headers.

## Unverified

- Prerender behavior in this app. A trial build would confirm the `window` and `fetch` risks.
- Whether `getApiDocumentation` reports signal inputs and overloads usefully. A spike would.
- Whether `@ngp/table` is free on npm. Not queried, to keep project names out of requests.
- Repository visibility and host plan limits.
- Why site tests are excluded from CI beyond the workflow's comment about a known failure.

## Sources

|     | Source                                                                                                                   | Version  | Verified                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------ | -------- | ----------------------------------------------------- |
| R1  | `apps/site/project.json`                                                                                                 | —        | read                                                  |
| R2  | `libs/table/project.json:28-49`; file search for `libs/table/package.json`, `ng-package.json`                            | —        | read; none found                                      |
| R3  | `package.json`                                                                                                           | —        | read                                                  |
| R4  | `tsconfig.base.json:17-18`                                                                                               | —        | search hit                                            |
| R5  | `apps/site/src/app/app.config.ts`                                                                                        | —        | read                                                  |
| R6  | `apps/site/src/app/demos/sorting/server-side-sorting/server-side-sorting.demo.ts`                                        | —        | read                                                  |
| R7  | `apps/site/src/app/scroll-to-top.ts`                                                                                     | —        | read                                                  |
| R8  | `apps/site/src/app/pages/doc-article/doc-article.ts`                                                                     | —        | read                                                  |
| R9  | `apps/site/src/app/content/markdown-body/demo-block/demo-block.source.ts`                                                | —        | read                                                  |
| R10 | `node_modules/@angular/core/fesm2022/_resource-chunk.mjs:404`                                                            | 22.2.2   | search hit                                            |
| R11 | `apps/site/src/index.html`                                                                                               | —        | read                                                  |
| R12 | `apps/site/src/app/content/page-state.ts`                                                                                | —        | read                                                  |
| R13 | `apps/site/public/` file listing                                                                                         | —        | listed                                                |
| R14 | `apps/site/docs/design-handoff/specs/Routing and Page State.md:40-134`                                                   | —        | read                                                  |
| R15 | `apps/site/docs/design-handoff/specs/Assets and Content Source.md:32-110`                                                | —        | read                                                  |
| R16 | `apps/site/tools/generate-content.mts`                                                                                   | —        | read                                                  |
| R17 | `apps/site/src/app/app.html:2`                                                                                           | —        | search hit                                            |
| R18 | `apps/site/docs/work/docs-zone/active/build-docs-zone/search-decisions.md`                                               | —        | read                                                  |
| R19 | `apps/site/src/app/design-system/search/search.mock.ts:4`                                                                | —        | search hit                                            |
| R20 | `apps/site/docs/design-handoff/specs/Search Index.md:110-114`                                                            | —        | read                                                  |
| R21 | `apps/site/docs/design-handoff/specs/pages/API Reference.md`                                                             | —        | read                                                  |
| R22 | `libs/table/src/directives/ngp-table-row.directive.ts`                                                                   | —        | read                                                  |
| R23 | `libs/table/src/api/create-table.ts`                                                                                     | —        | search count only                                     |
| R24 | `node_modules/@angular/compiler-cli/bundles/chunk-XQQEZSMN.js:685-732`                                                   | 22.2.2   | source read                                           |
| R25 | `node_modules/@angular/compiler-cli/src/ngtsc/program.d.ts:58`                                                           | 22.2.2   | search hit                                            |
| R26 | `apps/site/src/app/content/markdown-body/demo-block/demo-block.ts`                                                       | —        | read                                                  |
| R27 | `apps/site/src/app/design-system/code-block/code-block.highlight.ts`                                                     | —        | read                                                  |
| R28 | `tools/generate-llms-txt.mts`                                                                                            | —        | read                                                  |
| R29 | `apps/site/src/app/content/content.routes.ts`                                                                            | —        | read; file is not valid UTF-8 (one comment character) |
| R30 | `apps/site/tools/check-page-components.mts`                                                                              | —        | first 50 lines read                                   |
| R31 | `.github/workflows/` file listing                                                                                        | —        | listed                                                |
| R32 | `.github/workflows/ci.yml`                                                                                               | —        | read                                                  |
| R33 | `apps/site/.storybook/main.ts:5`                                                                                         | —        | search hit                                            |
| R34 | `apps/site/src/app/demos/demo.registry.ts`                                                                               | —        | read                                                  |
| R35 | `apps/site/src/app/app.routes.ts`                                                                                        | —        | read                                                  |
| R36 | `apps/site/docs/design-handoff/specs/pages/Not Found.md:29-33`                                                           | —        | read                                                  |
| P1  | search for `](/`, `](#`, `](.` in `apps/site/content/`                                                                   | —        | ran                                                   |
| S1  | https://raw.githubusercontent.com/angular/angular/v22.2.2/adev/src/content/guide/ssr.md                                  | 22.2.2   | fetched                                               |
| S2  | https://raw.githubusercontent.com/angular/angular/v22.2.2/adev/src/content/guide/hydration.md                            | 22.2.2   | fetched                                               |
| S3  | https://registry.npmjs.org/typedoc/latest                                                                                | 0.28.20  | metadata only; one doc page read, no Angular mention  |
| S4  | https://raw.githubusercontent.com/compodoc/compodoc/develop/CHANGELOG.md                                                 | unpinned | first 100,000 of 140,121 characters                   |
| S5  | https://registry.npmjs.org/@compodoc/compodoc/latest                                                                     | 2.0.0    | metadata only                                         |
| S6  | https://registry.npmjs.org/@microsoft/api-extractor/latest                                                               | 7.61.3   | metadata only                                         |
| S7  | https://registry.npmjs.org/@ng-doc/builder/latest                                                                        | 22.2.4   | metadata only                                         |
| S8  | https://raw.githubusercontent.com/ng-primitives/ng-primitives/main/apps/documentation/project.json                       | unpinned | fetched                                               |
| S9  | https://raw.githubusercontent.com/shikijs/shiki/v4.6.0/docs/guide/bundles.md                                             | 4.6.0    | fetched                                               |
| S10 | https://developer.stackblitz.com/platform/api/javascript-sdk-options                                                     | —        | fetched                                               |
| S11 | https://registry.npmjs.org/@stackblitz/sdk/latest                                                                        | 1.11.1   | fetched                                               |
| S12 | https://developer.stackblitz.com/platform/webcontainers/browser-support                                                  | —        | fetched                                               |
| S13 | https://llmstxt.org/index.md                                                                                             | —        | fetched                                               |
| S14 | https://developers.cloudflare.com/pages/configuration/preview-deployments/                                               | —        | fetched                                               |
| S15 | https://developers.cloudflare.com/pages/configuration/serving-pages/                                                     | —        | fetched                                               |
| S16 | https://docs.netlify.com/deploy/deploy-types/deploy-previews/                                                            | —        | fetched                                               |
| S17 | https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/                                  | —        | fetched                                               |
| S18 | https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site | —        | fetched                                               |
| S19 | https://developers.cloudflare.com/pages/configuration/redirects/                                                         | —        | fetched                                               |
| S20 | https://registry.npmjs.org/@axe-core/playwright/latest                                                                   | 4.14.1   | metadata only                                         |
| S21 | https://raw.githubusercontent.com/GoogleChrome/lighthouse-ci/v0.15.1/docs/configuration.md                               | 0.15.1   | fetched; older than the S23 package version           |
| S22 | https://registry.npmjs.org/linkinator/latest                                                                             | 8.1.0    | metadata only                                         |
| S23 | https://registry.npmjs.org/@lhci/cli/latest                                                                              | 0.18.0   | fetched                                               |
| S24 | https://www.cloudflare.com/web-analytics/                                                                                | —        | fetched                                               |
| S25 | https://plausible.io/data-policy                                                                                         | —        | fetched                                               |

## Gaps

- Library is not publishable: no package manifest (R2). Blocks install docs, StackBlitz, versioning.
- No prerender; crawlers get an empty shell (R1). Blocks SEO, real 404, page-level checks.
- `window.scrollTo` and relative `fetch` are likely to fail in prerender (R7, R8, R9). Blocks prerender.
- No description, canonical, OG, sitemap or robots (R11, R13). Blocks launch SEO.
- Logo, favicon and OG image missing (R15). Blocks social cards.
- No host or deploy workflow (R31). Blocks launch and PR previews.
- `site:content:check` and `site:pages:check` not in CI (R32). Stale pages and search can merge.
- Site tests excluded from CI (R32). Blocks trusting demos and pages on merge.
- Unregistered `::demo` id fails only at runtime (R26, R34). Blocks stale-demo safety.
- Component pages can differ in prose from their Markdown (R29, R30). Blocks correct search and `.md` copies.
- No API extractor (R21). Blocks API Reference pages.
- No accessibility check of site pages (R33). Blocks an accessibility claim.
- Routing spec still says docs slugs begin `/docs`; Content Model dropped the prefix (R14). Blocks sitemap and redirect rules being read from one source.
