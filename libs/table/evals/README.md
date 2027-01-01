# Agent evals for `ng-signal-table`

Measures whether the shipped docs, the pointer block, the skill and the MCP
server help an agent write working table code. Not part of the package.

## Layout

| Path                                  | Contents                                                   |
| ------------------------------------- | ---------------------------------------------------------- |
| `tasks/<id>/prompt.md`                | What a consumer would ask. No API names, no hints.         |
| `tasks/<id>/starter/`                 | Files the agent starts with.                               |
| `tasks/<id>/expected.md`              | What a good answer does, and the likely mistake.           |
| `tasks/<id>/grader.mjs`               | Component name, task checks, the wrong reference's reason. |
| `tasks/<id>/reference/{right,wrong}/` | Calibration solutions.                                     |
| `lib/`                                | Shared checks, source analysis, typecheck.                 |

## Grade

```sh
node libs/table/evals/grade.mjs --self-test
node libs/table/evals/grade.mjs 04-select-all <solution-dir>
```

A solution passes when the template-aware typecheck against the library
source is clean and every static check holds. No model judges anything. No
tests, builds or servers run.

Run `--self-test` after every change to the library API, a task or a check.

### What static checks miss

They prove an API is used, not that the screen behaves. A pass can still hide:

- select all: the filtered ids exist but the header uses another list;
- filter: "All" setting `''` instead of `null`;
- optimistic save: `releaseEdit` on the wrong id;
- pagination: wrong slice bounds, and whether the agent said that pagination
  is not built in.

They can also reject a correct answer that takes another route (a hand-written
per-row rollback, for example). Read failing transcripts before concluding.

## Arms

Each adds one channel to the one before.

| Arm       | The agent gets                                                             |
| --------- | -------------------------------------------------------------------------- |
| `none`    | The package without `docs/`, `skills/`, `README.md`. Types and JSDoc stay. |
| `docs`    | Plus `node_modules/ng-signal-table/docs/`.                                 |
| `pointer` | Plus the block from `guide/agent-setup.md` in `CLAUDE.md`.                 |
| `skill`   | Plus the skill in `.claude/skills/`.                                       |
| `mcp`     | Plus the MCP server.                                                       |

## Trials

Five per task and arm: 12 tasks x 5 arms x 5 = 300 runs. Use one model per
comparison. With 60 runs per arm, only gaps of about 20 points or more are
distinguishable; report the per-task table, not only the total. A smaller
first pass (`--trials 1`, 60 runs) shows whether tasks and graders behave.

Recorded per run in `results/<time>/results.jsonl`: pass, failed check ids,
input and output tokens, cost, duration, turns, tool calls, and whether the
agent opened the docs or the MCP. Transcripts and solutions are kept.

## Run

Real runs cost money. Without `--execute` the script only prints commands.

```sh
node libs/table/evals/run.mjs --dry-run
```

One-time setup, outside this repository and outside your home folder:

```sh
mkdir C:/ngp-eval && cd C:/ngp-eval
npm init -y
npm install @angular/core@22 @angular/common@22 @angular/forms@22 \
  @angular/compiler@22 @angular/compiler-cli@22 typescript rxjs tslib
```

Then build the library, set `ANTHROPIC_API_KEY`, and:

```sh
node libs/table/evals/run.mjs --execute \
  --package dist/libs/table --root C:/ngp-eval --trials 1
```

The `mcp` arm uses `npx -y ng-signal-table-mcp`. Before it is published, pass
`--mcp-config <file>` pointing at the local server.

## Isolation

The agent must not read this repository's source.

- Each trial runs in a new folder under `--root`, with its own copy of the
  built package, and the folder is deleted afterwards. Trials run one at a
  time.
- `CLAUDE_CONFIG_DIR` points to an empty folder: no personal instructions,
  skills, memory or MCP servers. This is why an API key is needed.
- The script refuses a root with an instruction file in any parent folder.
- File tools work inside the trial folder only. The only shell command
  allowed is `npx ngc`. Web tools are off.

These are Claude Code permission rules, not a sandbox, and they have not been
exercised with a real run. Check the first transcripts for paths outside the
trial folder. For a hard guarantee, run in a container without the repository.
