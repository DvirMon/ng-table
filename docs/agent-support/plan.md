# Plan: make `ngs-table` easy for agents and ready for npm

## Goal

An agent in another project can install `ngs-table`, find correct docs for
the installed version, and write working table code. The library is ready to
publish to npm with a full package page.

## Evidence

- [MCP practices](../discovery/agent-support-mcp-practices.md)
- [Library precedents](../discovery/agent-support-library-precedents.md)
- [Internal inventory](../discovery/agent-support-internal-inventory.md)
- npm packaging and package pages: `../discovery/agent-support-npm-readiness.md`

## Decisions

| Decision                                                             | Reason                                                                                                            |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| One content source: `libs/table/guide/` plus a generated API catalog | Every channel reads the same files, so they cannot disagree                                                       |
| Docs and examples ship inside the npm package                        | Best-supported mechanism; always matches the installed version                                                    |
| A short pointer block for the consumer's `AGENTS.md` or `CLAUDE.md`  | Agents often do not look for docs unless told. Claude Code skips `AGENTS.md` by default when a `CLAUDE.md` exists |
| The MCP is thin, local and read-only, over the same files            | Required by the goal, but no study shows a docs MCP beats docs on disk                                            |
| MCP exposes tools first; resources and prompts are optional          | Tools are the only primitive supported well in every main client                                                  |
| API reference comes from code and doc comments                       | The inventory found 12 places where prose and code disagree                                                       |
| Examples are purpose-written and type-checked                        | Stories use internal imports and mocks. Examples carry most of the benefit in the retrieval study                 |
| Evals compare each channel with and without it                       | No published number covers an unknown Angular library                                                             |

### npm decisions

| Decision                                                                                                      | Reason                                                                                                |
| ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Build with `@angular/build:library`                                                                           | `ng-packagr` is marked deprecated on npm and names this builder as its replacement                    |
| Raise Angular from 22.2.2 to 22.3; Nx 23.3.0 to 23.3.3                                                        | The builder first ships in 22.3. The Nx major upgrade is separate work                                |
| Entries: `.`, `./forms`, `./row-animation.css`                                                                | Matches the existing split; features already tree-shake                                               |
| Peers: `@angular/core`, `rxjs`; `@angular/forms` optional                                                     | `rxjs` is imported at runtime; forms is used only by `/forms`                                         |
| The MCP is its own package, `ngs-table-mcp`                                                                   | Keeps server dependencies out of the library                                                          |
| The MCP reads docs from the installed `ngs-table`, and falls back to a bundled copy labelled with its version | Answers match the version in use                                                                      |
| Start at 0.1.0; release with Nx version plans                                                                 | Already in the repo; commit headers start with an emoji, so commit parsing is unreliable              |
| `ng add ngs-table` ships in 0.1.0 (decided 2027-01-02)                                                        | One command installs the library and offers the AI setup. Replaces the earlier choice to leave it out |
| Package page: 14 sections, about 200 lines, code first                                                        | Modelled on TanStack Table, Motion and Zod. The `ng-primitives` page is only about 19 lines           |

Decided 2027-01-02: the package is `ngs-table`, the server is
`ngs-table-mcp`, and the code prefix is `ngs`. Two earlier names were dropped
before any release. `@ngp/table` read as part of `ng-primitives`.
`ng-signal-table` used the code prefix `ng`, which Angular keeps for itself.
`ng-table` is taken on npm, and the `@ngs` scope belongs to another publisher.

### Install constraint

The upgrade was approved and is installed in this worktree only. The primary
checkout still has Angular 22.2.2 and Nx 23.3.0. Nx needed the 23.3.3 patch:
23.3.0 imports `@angular-devkit/architect/node/index.js`, which Angular 22.3 no
longer exports. Before installing in another worktree, check that
`node_modules` is not a link: the repo's `post-checkout` hook links it to the
primary checkout in some worktrees.

### Work before 0.1.0

Decided on 2027-01-02. None of it is built yet. Order: the docs automation is
its own pull request; the agent-first install comes after `ng add`, because
both use the same install command.

#### One-command setup with `ng add`

`ng add ngs-table` installs the library, then asks whether to set up AI
agent support. On yes, it:

- adds the MCP server to the project config of the chosen clients: Claude Code,
  Cursor or VS Code;
- adds the docs block to `CLAUDE.md` or `AGENTS.md`;
- copies the agent skill into the project.

Done when:

- Existing settings and text are kept, and a second run changes nothing.
- A flag such as `--ai=claude` skips the questions. Without a terminal, it
  changes no AI files unless the flag is given.
- The Windows form of the MCP command is correct.
- Tests cover new, existing and repeated setups, and a trial works in a new
  Angular app.
- The README and the agent setup page start with this command. Plain
  `npm install` still works.

Not done through `npm install`: that needs a `postinstall` script. npm normally
hides its output, and newer versions can block it.

#### Agent-first install

| Entry point | The user does                              | What happens                                                                 |
| ----------- | ------------------------------------------ | ---------------------------------------------------------------------------- |
| Angular CLI | Runs `ng add ngs-table`                    | Installs the library and offers to set up the MCP server                     |
| AI agent    | Adds the MCP server, then asks for a table | The agent sees that the library is missing, installs it and builds the table |

The agent runs the install, not the server. The user sees and approves the
command, and the server stays read-only. Without the library, the server
already answers from its bundled copy and says that the library is missing.

Done when:

- With the library missing, the server gives the exact `ng add` command, with
  the flag that skips the questions.
- After the install, the server uses the installed version's docs without a
  restart.
- The README and the docs site show both options side by side at the top. The
  agent option shows the MCP setup command and an example request. The site adds
  copy buttons.
- Tests cover the library missing, then installed while the server runs. A trial
  starts from an Angular app without the library.

#### Keep the agent docs current

- `agent-docs:check` compares the public exports with the guide. It reports
  removed names in the text and new features with no page or example. Exports
  that need no page go on an ignore list, each with a reason.
- An agent step before the pull request fills the gaps it reports.
- The same check is required in CI.

### First release checklist

- Publish `ngs-table` and `ngs-table-mcp` together, by hand. The README and
  the agent setup page tell users to run `npx -y ngs-table-mcp`, which fails
  until it is on npm.
- `release.yml` and the Nx release config cover `ngs-table` only. The MCP
  package has no automated release yet.
- After `nx release version`, run `npm run table:catalog`.
- Rename "Unreleased" in `libs/table/CHANGELOG.md` to the version.

## Dependency graph

```mermaid
graph TD
  A[A MCP practices] --> E[E Plan]
  B[B Library precedents] --> E
  C[C Internal inventory] --> E
  C --> F[F Fix false docs and comments]
  C --> G[G Consumer guide and examples]
  D[D npm packaging and package pages] --> H[H1 Packaging files]
  H --> H2[H2 Install, build and pack]
  F --> H2
  G --> H2
  I --> H2
  F --> I[I API catalog generator]
  G --> J[J MCP server]
  I --> J
  A --> J
  D --> J
  G --> K[K Pointer block and skill]
  H --> K
  G --> L[L Eval tasks]
  J --> M[M npm package page]
  K --> M
  H2 --> M
  D --> M
  J --> N[N Run evals and final review]
  K --> N
  L --> N
  M --> N
  N --> O[O Publish, by the owner]
```

Parallel-safe: A, B, C, D first. Then F and G while D runs. H1 starts when D is done,
I when F is done, L when G is done. Then J and K, then H2.

## Steps

| Step                          | depends_on  | Model        | Output                                                       | Done when                                           |
| ----------------------------- | ----------- | ------------ | ------------------------------------------------------------ | --------------------------------------------------- |
| A MCP practices               | none        | sonnet       | discovery file                                               | written                                             |
| B Library precedents          | none        | sonnet       | discovery file                                               | written                                             |
| C Internal inventory          | none        | sonnet       | discovery file                                               | written                                             |
| D npm readiness               | none        | sonnet       | discovery file                                               | written                                             |
| E Plan                        | A, B, C     | main session | this file                                                    | open items are settled                              |
| F Fix false docs and comments | C           | sonnet       | `libs/table/src` comments, docs                              | typecheck clean, comment-only source diff           |
| G Guide and examples          | C           | sonnet       | `libs/table/guide/`                                          | template-aware typecheck clean                      |
| H1 Packaging files            | D           | sonnet       | library `package.json`, build config, licence, release setup | typecheck clean, package checker tested             |
| H2 Install, build and pack    | H1, F, G, I | main session | built package                                                | packed files import correctly in a separate project |
| I API catalog generator       | F           | sonnet       | generator with `--check`, catalog JSON                       | every public export is in the catalog               |
| J MCP server                  | A, D, G, I  | sonnet       | server and tests                                             | all tools answer over stdio                         |
| K Pointer block and skill     | G, H1       | sonnet       | `AGENTS.md` block, one skill                                 | links resolve inside the packed files               |
| L Eval tasks                  | G           | sonnet       | 8 to 15 tasks with graders                                   | graders pass a right answer and fail a wrong one    |
| M npm package page            | D, H2, J, K | opus         | library `README.md`                                          | every code block type-checks                        |
| N Evals and final review      | J, K, L, M  | opus         | results and review                                           | no open serious finding                             |
| O Publish                     | N           | owner        | npm release                                                  | needs the owner's npm account                       |

## MCP design

Transport: stdio through `serveStdio`, keeping the default support for older
clients. Node 20.11 or later. No network calls. Logs go to `stderr` only.

| Tool          | Input                                | Returns                                       |
| ------------- | ------------------------------------ | --------------------------------------------- |
| `search_docs` | `query`, optional `kind` and `limit` | ranked ids with a one-line summary            |
| `get_doc`     | `id`                                 | one guide page, with the library version      |
| `get_example` | `topic`                              | one complete type-checked component           |
| `get_api`     | `symbol`                             | import path, signature, docs, related symbols |

Rules:

- Ids resolve through a fixed list. User input never becomes a file path.
- Every tool is marked read-only.
- A bad id returns an error that names close matches.
- Results stay well under 10,000 tokens.
- Server instructions make sense in the first 512 characters: what the
  library is, that it is not TanStack Table, and to search before coding.
- A usage validator is added only if evals show mistakes that the type
  checker does not catch.

## Risks

| Risk                                    | Response                                                            |
| --------------------------------------- | ------------------------------------------------------------------- |
| The API is still changing               | Generate the reference and check it for drift in CI                 |
| Someone else may take `ngs-table` first | Names are only reserved by publishing; both were free on 2027-01-02 |
| The docs MCP adds no measured value     | Evals decide how much to invest in it                               |

## Not included

`llms.txt` for consumers until the docs site is public, per-editor rules
files, migration schematics, and a hosted MCP server.
