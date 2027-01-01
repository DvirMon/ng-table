# How do modern UI/framework libraries make themselves easy for coding agents to use (state of practice 2026 to 2027-01-01), and which of those mechanisms have evidence behind them?

**Date:** 2027-01-01 · **Depth:** standard

## Answer

The common design is one version-matched Markdown tree, projected into several channels. [S20][S8][S13]
The best evidence is for docs on disk plus a short always-loaded pointer to them. [S20][S21][S23]
On-demand skills often do not fire unless the prompt or instructions say so. [S21]
MCP is moving towards live state and authenticated APIs; knowledge is moving to files, skills and CLIs. [S9][S12][S20]
No study found measures a library docs MCP against the same docs on disk.
For `@ngp/table`: docs and examples in the package first, an eval early, an MCP last and thin.

## Method

- Web pages were read on 2027-01-01 through a fetch tool that summarises. Numbers are as it returned them.
- Versions, from the page or file read: Angular CLI 22.3.0 (source tag), AG Grid 37.0.0 (docs), PrimeNG 22.1.7 (docs footer), Material UI 9.6.0 (docs), Storybook 11.1 (docs), `@mui/mcp` 0.1.12 (unpkg).
- Nx, Next.js, Svelte and shadcn pages carry no single pin. Source read from `main` is unpinned.
- Most evals are vendor evals on the vendor's own product. Read them as direction, not effect size.

## Evidence: library MCP servers

Inventory. "Changed" means a removal or move after shipping.

| Server           | Tools (resources, prompts)                                                                                                                                                                                                                                                                                                                              | Content source and versioning                                                                                                                                               | Distribution                                                                           | Changed                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Angular CLI 22   | `ai_tutor`, `devserver_start`, `devserver_stop`, `devserver_wait_for_build`, `get_best_practices`, `list_projects`, `onpush_zoneless_migration`, `run_target`, `search_documentation` [S1]; one instructions resource, no prompts [S2]                                                                                                                  | Best practices: file named by `angular.bestPractices` in the installed `@angular/core/package.json`, bundled fallback [S3]. Search: Algolia index `angular_v{version}` [S4] | `npx @angular/cli mcp`; `--read-only`, `--local-only` [S1]                             | v21 had `find_examples` and experimental `modernize`, `build`, `test`, `e2e` [S5]; none are in the v22 list [S1]. Reason not found                |
| Nx               | Default: `nx_docs`, `nx_current_running_tasks_details`, `nx_current_running_task_output`, `nx_visualize_graph`, `ci_information`, `ci_task_output`, `update_self_healing_fix`. `--no-minimal` adds `nx_workspace`, `nx_workspace_path`, `nx_project_details`, `nx_available_plugins`, `nx_generators`, `nx_generator_schema`. CI runs as resources [S8] | `nx_docs` is "up-to-date" docs; origin not stated [S8]                                                                                                                      | `npx nx mcp` (Nx 21.4+), stdio, SSE or HTTP [S8]                                       | Most workspace tools hidden by default; agent skills took over [S8][S9]                                                                           |
| Storybook 11.1   | `stories-preview`, `stories-changed`, `stories-find-by-component`, `review-create`, `docs-list`, `docs-show`, `docs-show-story`, `test-run` [S10]                                                                                                                                                                                                       | Docs tools read a components manifest built from stories and docs [S10][S11]                                                                                                | `storybook add @storybook/addon-mcp`, served at `/mcp` by the running dev server [S10] | The overview now recommends skills for most setups [S10]                                                                                          |
| AG Grid 37       | `search_docs`, `detect_version`, `set_versions`, `list_versions`; resources `articles`, `definitions`, `examples`; prompts `quick-start`, `migrate-version` [S12]                                                                                                                                                                                       | Version detected from `package.json`, or set by hand [S12]                                                                                                                  | `npx ag-mcp` [S12]                                                                     | No changelog on page. Skills `ag-dev`, `ag-update` now also shipped [S13]                                                                         |
| MUI              | `useMuiDocs`, `fetchDocs` named; full list not on page [S14]                                                                                                                                                                                                                                                                                            | Official docs and published registry code [S14]                                                                                                                             | `npx @mui/mcp@latest`, stdio [S14]                                                     | None listed [S14]                                                                                                                                 |
| shadcn           | `get_project_registries`, `list_items_in_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`, `get_add_command_for_items`, `get_audit_checklist`; no resources or prompts [S15]                                                                                                                  | Registries declared in `components.json` [S16]                                                                                                                              | `npx shadcn@latest mcp` [S16]                                                          | A skill now drives the CLI and covers MCP setup [S17]                                                                                             |
| PrimeNG 22       | `list`, `search`, `get_component`, `get_guide`, `get_example`, `get_setup`, `validate_usage`, `version` [S18]                                                                                                                                                                                                                                           | Generated docs snapshot bundled in `@primeng/mcp`; read-only [S18]                                                                                                          | Plugin (server + skills) recommended, or manual [S18]                                  | None listed [S18]                                                                                                                                 |
| Next.js DevTools | `nextjs_index`, `nextjs_call`, `nextjs_docs`, `browser_eval`. Runtime via `nextjs_call`: `get_errors`, `get_logs`, `get_page_metadata`, `get_project_metadata`, `get_routes`, `get_server_action_by_id`, `get_compilation_issues`, `compile_route`, `get_request_insights` [S19]                                                                        | `nextjs_docs` only points at `node_modules/next/dist/docs/` [S19]                                                                                                           | `next-devtools-mcp` plus built-in `/_next/mcp` [S19]                                   | Removed `init`, `upgrade_nextjs_16`, `enable_cache_components`, their prompts, doc resources and network doc fetch; workflows became skills [S24] |
| Svelte           | `list-sections`, `get-documentation`, `svelte-autofixer`, `playground-link` [S25]                                                                                                                                                                                                                                                                       | Current docs from svelte.dev [S25]                                                                                                                                          | MCP, plus the same functions as `@sveltejs/mcp` CLI used by skills and plugins [S26]   | Skills added on top of the CLI [S26]                                                                                                              |

## Evidence: non-MCP mechanisms

| Mechanism                                   | What it is for                                                                                                                                            | Who reads it                                   |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Docs inside the npm package                 | Next.js 16.2+ ships version-matched Markdown and `llms.txt` in `dist/docs/`; no network [S20]                                                             | Agent, by grep and read [S20]                  |
| Managed `AGENTS.md` block                   | Next.js writes a marked block that says "read these docs first" and that training data is stale [S20]                                                     | Agent, every session [S20]                     |
| `AGENTS.md` standard                        | Plain Markdown "README for agents"; nearest file wins [S27]                                                                                               | Many coding tools [S27]                        |
| Claude Code and `AGENTS.md`                 | Reads it only when no `CLAUDE.md` or `CLAUDE.local.md` is at or above the working directory (default) [S28]                                               | Claude Code [S28]                              |
| Agent Skills                                | `SKILL.md` folder: metadata at start (~100 tokens), body on use (<5000 recommended), files on demand [S29]                                                | Agent, when the description matches [S29][S30] |
| Skills inside npm (TanStack Intent)         | Skills versioned with the release; consumer `install` adds loading guidance to `AGENTS.md`; `stale` flags drift [S31][S32]. Alpha per search result [S33] | Agent, via CLI or config guidance [S31]        |
| Skills from a repo                          | Angular `angular-developer`, `angular-new-app` [S34]; AG Grid [S13]; shadcn [S17]; via `npx skills add`                                                   | Agent, once installed [S34]                    |
| Skills over MCP                             | Final MCP extension (SEP-2640); host support still being built [S35]                                                                                      | Hosts that implement it [S35]                  |
| `llms.txt`, `llms-full.txt`, per-page `.md` | Curated index and clean Markdown on a docs website; v2.1 of the proposal [S36]. Angular [S37], PrimeNG [S38], Next.js [S20] publish it                    | Agents that fetch the web [S36]                |
| Editor rules files                          | Angular publishes one per tool plus `best-practices.md` [S37]                                                                                             | That editor's agent [S37]                      |
| `ng add` / `ng update`                      | Install wiring and breaking-change migration shipped with a library [S39]                                                                                 | The CLI, run by human or agent [S39]           |
| Agent-guided upgrades, codemods             | `next upgrade --agent` gathers version-matched guides [S20]; AG Grid `ag-update` writes a change list, then applies it [S13]                              | Agent during upgrades [S20][S13]               |
| Errors with fix hints                       | Next.js prints labelled fixes and a per-error page written for agents, in terminal and CI output [S20]                                                    | Agent reading build logs [S20]                 |
| Validator / autofixer                       | Static analysis of generated code: `svelte-autofixer` [S25], `validate_usage` [S18]                                                                       | Agent, before finishing [S26]                  |
| JSDoc                                       | Storybook feeds component and prop JSDoc to agents [S11]                                                                                                  | Manifest consumers [S11]                       |

## Evidence: measurements

| Study                                                   | Result as published                                                                                                                                                                 | Limits                                                                                                       |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Vercel, Next.js 16 APIs absent from training data [S21] | Pass rate: no docs 53%, skill 53%, skill + explicit instruction 79%, `AGENTS.md` docs index 100%. Skill never invoked in 56% of cases. Index cut from 40KB to 8KB                   | Vendor; case count not stated; sensitive to instruction wording                                              |
| Next.js `AGENTS.md` evals, pass@4, run 2026-12-12 [S22] | Without/with pointer: Claude Sonnet 5 82%/100%, GLM 5.2 82%/100%, several top models 100%/100%                                                                                      | Both arms can read bundled docs, so this isolates the pointer. pass@4 is lenient                             |
| Next.js full-app evals, pass@1, 2026-12-22 [S23]        | All 9 models 19% (95% CI 15-23); Claude Opus 5.6 42%, Sonnet 5.6 27%                                                                                                                | Starters already include the pointer: docs do not close the gap on hard tasks. No without-docs arm           |
| ETH, arXiv 2602.11988v3 [S40][S41]                      | Context files: SWE-bench LLM-written -0.5%; own benchmark LLM-written -2%, developer-written +2.4% (p=21%). Cost up over 20%. With other repo docs removed, LLM-written files +2.7% | Repo overview files, not library API docs; Python-centred benchmarks are my assumption, not checked          |
| Retrieval of API docs, arXiv 2503.15231 [S42]           | Removing code examples cuts pass rate 58-75% on less common libraries; removing descriptions 0 to 10%; removing parameter lists did no harm                                         | Python libraries, 2025 models, RAG not agentic                                                               |
| Private libraries, arXiv 2603.15159 [S43]               | With accurate docs supplied, models still struggle to call private APIs                                                                                                             | Proposes model training, not open to a library author                                                        |
| Nx, skills vs MCP [S9]                                  | Skills beat MCP-only; gain larger on Haiku. Generators used and verification run more often                                                                                         | Charts only, no numbers; run and task counts not stated                                                      |
| Arize, GitHub MCP vs CLI skills, 500 trials [S44]       | Correctness: none 0.845, MCP 0.834, skills 0.833 and 0.826. Hardest tier: MCP over 6x the cost, about 5x the time                                                                   | An API task, not library docs; one model, one fake repo, LLM judge                                           |
| ora.ai, website traffic [S45]                           | `llms.txt` was 317 of 2,314,694 assistant requests (about 0.01%); advertised-nowhere Markdown copies used 0 of 400 runs                                                             | WordPress sites, not developer docs; does not transfer to coding agents reading library docs with confidence |

- `angular/web-codegen-scorer` can run a stack with an MCP server, system instructions or RAG; it publishes no comparison. [S46]

## Evidence: context cost

- Claude Code defers MCP tool definitions by default; only tool names and server instructions load at start. [S47]
- Claude Code warns above 10,000 tokens of MCP output and caps at 25,000 by default. [S47]
- Skill descriptions are always in context; the listing cuts each at 1,536 characters. [S30]
- Claude Code's documented skill locations do not include `node_modules` (absence in the part of the page read). [S30]
- Claude Code docs advise under 200 lines per instruction file; longer files reduce adherence. [S28]
- Anthropic: loading many tool definitions is costly; code execution cut one example from about 150,000 to 2,000 tokens. [S48]
- Anthropic tool guidance: namespaced names, filtering and truncation with defaults, a concise/detailed switch, errors that say how to fix. [S49]

## Synthesis: when an MCP is worth it

Not worth it over static files when:

- The content is docs on a machine with a filesystem. Next.js removed doc fetching and resources and points at disk. [S19][S24]
- The action is already a CLI. Nx removed tools for that reason and cited large JSON payloads. [S9]
- The content is a multi-step workflow. Next.js and Nx moved these to skills. [S24][S9]

Worth it for:

- Live process state: compile errors, routes, logs from a running dev server. [S19][S8][S10]
- Authenticated or remote APIs such as CI data. [S9][S8]
- Typed tools with controlled side effects and client-side permission modes, for example `--read-only`. [S1]
- Clients that cannot use skills. Nx keeps `--no-minimal` for them. [S8]
- One server answering for the installed version across clients. AG Grid does this by detection [S12]; bundled docs get the same by location [S20].

Where vendors disagree:

- AG Grid, PrimeNG and MUI keep docs-serving MCPs [S12][S18][S14]; Next.js, Nx and Storybook moved knowledge out [S24][S9][S10]. The first group ships component catalogs to many editors; the second has a CLI or runtime the agent already drives (my reading).
- Docs source differs: installed package [S3][S18][S20], versioned search index [S4], live site [S25]. Only the first works for an unpublished library with no site (inference).
- Skills versus pointer is not either/or: Next.js uses the pointer for knowledge and skills for workflows. [S20]

## Comparison: fit for `@ngp/table`

Fit column is my judgement from the cited facts.

| Mechanism                                | Loads into context                                     | Cost                                        | Evidence                             | Fit                           |
| ---------------------------------------- | ------------------------------------------------------ | ------------------------------------------- | ------------------------------------ | ----------------------------- |
| Docs + examples in package               | On read [S20]                                          | Low: asset globs in `ng-package.json` [S50] | Medium-strong, indirect [S21][S42]   | High                          |
| Pointer block in `AGENTS.md`/`CLAUDE.md` | Every session [S28]                                    | Very low                                    | Medium-strong, one vendor [S21][S22] | High                          |
| Typed API + JSDoc                        | On type read or hover [S11]                            | Low if kept current                         | No eval found                        | High                          |
| Errors with fix hints                    | In build/test/console output [S20]                     | Low-medium                                  | No eval found                        | High                          |
| Agent Skill                              | Description always, body on use [S30]                  | Low-medium                                  | Mixed [S21][S9]                      | Medium                        |
| MCP, docs only                           | Names and instructions at start, results on call [S47] | Medium-high: package, release, clients      | None found for library docs          | Low-medium                    |
| MCP with validator                       | Same [S47]                                             | High                                        | None found                           | Later                         |
| `ng add`                                 | When run [S39]                                         | Medium [S39]                                | No eval found                        | Medium: delivers the pointer  |
| `llms.txt` + `.md` pages                 | On fetch [S36]                                         | Low once a site exists                      | Weak [S45]                           | Skip until a site             |
| `ng update` / codemods                   | At upgrade [S39]                                       | Medium                                      | No eval found                        | Skip until a breaking release |
| Per-editor rules files                   | Per editor [S37]                                       | Upkeep per tool                             | No eval found                        | Skip                          |

## Against

- The strongest pro-pointer numbers are vendor evals on a framework models half-know. A wholly unknown library may behave differently. [S21][S22]
- Independent work finds context files give no significant general gain and add cost. [S40][S41]
- Even with the pointer, full-app pass@1 stays low, so docs are not sufficient. [S23][S43]
- An MCP is the one channel a user can add without writing into the consumer's repo. AG Grid and PrimeNG still ship one. [S12][S18]

## Not researched

- Cursor, Copilot and Codex loading rules; only Claude Code was read.
- Context7 and other third-party doc indexes.
- TanStack, Radix, ng-primitives or Angular CDK MCP servers (headless peers).
- MUI X MCP and its tool list.
- Security of shipping skills or instructions inside dependencies, beyond the MCP skills rules.

## Unverified

- Full MUI MCP tool list: the docs name two tools; the README path returned 404.
- Why Angular dropped `find_examples` and `modernize`: compared two docs pages; the changelog read covered only its newest 100,000 characters.
- Storybook's "recommends skills" wording: from a summarised fetch; open the page before quoting.
- TypeScript types and JSDoc improving agent pass rates: plausible, no eval opened that shows it for hosted agents.
- `removeComments` default keeping JSDoc in `.d.ts`: from knowledge; check the built `.d.ts` of `@ngp/table`.
- That `createTable()` invites confusion with TanStack Table: inference from the shared name; an eval would show it.

## Sources

|     | Source                                                                                                                      | Version                   | Verified                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------- |
| S1  | https://angular.dev/ai/mcp                                                                                                  | 22.3                      | yes, docs                                                   |
| S2  | https://raw.githubusercontent.com/angular/angular-cli/v22.3.0/packages/angular/cli/src/commands/mcp/mcp-server.ts           | 22.3.0                    | yes, source; experimental list is empty at this tag         |
| S3  | https://raw.githubusercontent.com/angular/angular-cli/v22.3.0/packages/angular/cli/src/commands/mcp/tools/best-practices.ts | 22.3.0                    | yes, source; adds the in-package lookup the docs page omits |
| S4  | https://raw.githubusercontent.com/angular/angular-cli/v22.3.0/packages/angular/cli/src/commands/mcp/tools/doc-search.ts     | 22.3.0                    | yes, source; shows versioned Algolia index                  |
| S5  | https://v21.angular.dev/ai/mcp                                                                                              | 21                        | yes, docs                                                   |
| S8  | https://nx.dev/docs/reference/nx-mcp.md                                                                                     | unversioned               | yes, docs                                                   |
| S9  | https://nx.dev/blog/why-we-deleted-most-of-our-mcp-tools                                                                    | undated in fetch          | yes, vendor blog; no numbers in text                        |
| S10 | https://storybook.js.org/docs/ai/mcp/overview                                                                               | 11.1                      | yes, docs                                                   |
| S11 | https://storybook.js.org/docs/ai/best-practices                                                                             | 11.1                      | yes, docs                                                   |
| S12 | https://www.ag-grid.com/angular-data-grid/mcp-server.md                                                                     | 37.0.0                    | yes, docs                                                   |
| S13 | https://www.ag-grid.com/javascript-data-grid/skills.md                                                                      | unversioned               | yes, docs                                                   |
| S14 | https://mui.com/material-ui/getting-started/mcp/                                                                            | 9.6.0                     | yes, docs                                                   |
| S15 | https://raw.githubusercontent.com/shadcn-ui/ui/main/packages/shadcn/src/mcp/index.ts                                        | main                      | yes, source; supplied the tool names the docs omit          |
| S16 | https://ui.shadcn.com/docs/mcp                                                                                              | unversioned               | yes, docs                                                   |
| S17 | https://ui.shadcn.com/docs/skills                                                                                           | unversioned               | yes, docs                                                   |
| S18 | https://primeng.dev/mcp                                                                                                     | 22.1.7                    | yes, docs                                                   |
| S19 | https://nextjs.org/docs/app/guides/mcp                                                                                      | updated 2026-10-02        | yes, docs                                                   |
| S20 | https://nextjs.org/docs/app/guides/ai-agents                                                                                | updated 2026-12-15        | yes, docs                                                   |
| S21 | https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals                                                     | Next.js 16                | yes, vendor eval                                            |
| S22 | https://nextjs.org/evals/agents-md                                                                                          | run 2026-12-12            | yes; showed both arms have the docs                         |
| S23 | https://nextjs.org/evals                                                                                                    | updated 2026-12-22        | yes                                                         |
| S24 | https://raw.githubusercontent.com/vercel/next-devtools-mcp/main/README.md                                                   | main                      | yes; supplied the removal list                              |
| S25 | https://svelte.dev/docs/ai/tools                                                                                            | unversioned               | yes, docs                                                   |
| S26 | https://svelte.dev/docs/ai/skills                                                                                           | unversioned               | yes, docs                                                   |
| S27 | https://agents.md/                                                                                                          | —                         | yes                                                         |
| S28 | https://code.claude.com/docs/en/memory.md                                                                                   | CC 2.1.277+ for AGENTS.md | yes; found the CLAUDE.md precedence rule                    |
| S29 | https://agentskills.io/specification                                                                                        | —                         | yes                                                         |
| S30 | https://code.claude.com/docs/en/skills.md                                                                                   | unversioned               | yes, first 100,000 characters                               |
| S31 | https://tanstack.com/intent/latest/docs/overview                                                                            | latest                    | yes, docs                                                   |
| S32 | https://tanstack.com/blog/from-docs-to-agents                                                                               | 2026-03-04                | yes; contains no measurements                               |
| S33 | https://tanstack.com/intent/latest                                                                                          | latest                    | no, search result only                                      |
| S34 | https://angular.dev/ai/agent-skills                                                                                         | unversioned               | yes, docs                                                   |
| S35 | https://modelcontextprotocol.io/extensions/skills/overview                                                                  | SEP-2640 Final            | yes, spec docs                                              |
| S36 | https://llmstxt.org/index.md                                                                                                | v2.1                      | yes                                                         |
| S37 | https://angular.dev/ai/develop-with-ai                                                                                      | unversioned               | yes, docs                                                   |
| S38 | https://primeng.dev/llms                                                                                                    | 22                        | yes, docs                                                   |
| S39 | https://angular.dev/tools/cli/schematics-for-libraries                                                                      | unversioned               | yes, docs                                                   |
| S40 | https://arxiv.org/abs/2602.11988                                                                                            | v3, 2026-09-29            | yes, abstract                                               |
| S41 | https://arxiv.org/html/2602.11988v3                                                                                         | v3                        | yes; added per-arm deltas and the no-docs case              |
| S42 | https://arxiv.org/html/2503.15231v1                                                                                         | v1                        | yes                                                         |
| S43 | https://arxiv.org/abs/2603.15159                                                                                            | latest                    | yes, abstract                                               |
| S44 | https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use.md                         | —                         | yes, vendor blog                                            |
| S45 | https://ora.ai/blog/what-agents-do-on-wordpress                                                                             | 2026-11-12                | yes, vendor blog                                            |
| S46 | https://raw.githubusercontent.com/angular/web-codegen-scorer/main/README.md                                                 | main                      | yes, README                                                 |
| S47 | https://code.claude.com/docs/en/mcp                                                                                         | unversioned               | yes, searched saved page                                    |
| S48 | https://www.anthropic.com/engineering/code-execution-with-mcp                                                               | 2025-11                   | yes, vendor blog                                            |
| S49 | https://www.anthropic.com/engineering/writing-tools-for-agents                                                              | 2025-09                   | yes, vendor blog                                            |
| S50 | https://raw.githubusercontent.com/ng-packagr/ng-packagr/main/docs/copy-assets.md                                            | main                      | yes, docs                                                   |

## Recommended set for @ngp/table

Ranking is a judgement from the evidence above. It keeps the goal of an MCP but builds it on finished content.

1. **Docs and examples inside the package.** `dist` gets `docs/**/*.md` plus a one-line-per-page index, via `ng-package.json` assets. [S20][S50] Lead each page with a complete, type-checked example: examples carry the effect. [S42] Why first: every later channel reads this tree, and it is version-matched.
2. **A small pointer block for the consumer repo.** Say: this is `@ngp/table`, it is not in your training data, it is not TanStack Table (inference), read `node_modules/@ngp/table/docs/` first. Add a compact index of `createTable()`, each `with-*()` and each directive. [S20][S21] Write it into `CLAUDE.md` when one exists, else `AGENTS.md`. [S28] Keep it short. [S28][S40]
3. **An eval harness before anything optional.** 8-15 consumer tasks (sort, filter, selection, expansion, server data, column schema), scored by typecheck and tests, arms: nothing, docs only, docs + pointer, then each addition. [S21][S23] Why: no published number covers an unknown Angular library. `web-codegen-scorer` is a candidate runner. [S46]
4. **Types, JSDoc and errors as documentation.** JSDoc with `@example` on public symbols [S11]; dev-mode errors that name the fix and the doc file [S20][S49]. Why: they arrive without the agent choosing to look.
5. **`ng add`** that installs and writes item 2, idempotently between markers. [S39][S20] Why: it solves delivery. Until then, document the block for copy-paste.
6. **One skill**, shipped in the package, for the multi-step workflow "build a table from a data type". [S20][S29] Install step must place or reference it, since `node_modules` is not a documented skill location. [S30][S31] Keep facts in the docs, not the skill.
7. **A thin local MCP**, shipped from the same repo and version, reading the same files. Suggested surface: `search_docs`, `get_doc`, `get_example`, and server instructions stating when to use them. [S12][S18][S47] Add `validate_usage` only if item 3 shows a recurring mistake that typecheck and lint do not catch. [S18][S25] Expose the same functions as a CLI. [S26] Why last: highest upkeep, no measured gain over items 1-2.

Skip for now:

- `llms.txt` / `llms-full.txt`: no docs site; weak use data. [S45] Generate from the same tree once a site exists.
- Per-editor rules files: one `AGENTS.md`/`CLAUDE.md` block covers the need. [S27][S28]
- Codemods, `ng update`, upgrade skill: nothing released to migrate from.
- MCP tools that wrap `ng build` or tests: Angular CLI's MCP and the shell already do this. [S1][S9]
- MCP prompts, resources, feedback collection, hosted server: no user base to justify them.
- Skills over MCP: host support unfinished. [S35]
