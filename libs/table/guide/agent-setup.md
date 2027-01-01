---
id: agent-setup
title: Agent setup
summary: Point your coding agent at these docs, add the skill and the MCP server.
keywords: [agent, AI, CLAUDE.md, AGENTS.md, skill, MCP, Claude Code, setup]
symbols: []
example: null
---

# Agent setup

Agents often do not look for library docs unless told. Paste the block below
into your project's instruction file.

## Which file

- A `CLAUDE.md` exists: put it there. Claude Code skips `AGENTS.md` by
  default when a `CLAUDE.md` exists.
- No `CLAUDE.md`: put it in `AGENTS.md`.
- You use Claude Code and other agents: put it in both.

## The block

```md
<!-- ng-signal-table:start -->

## Tables: ng-signal-table

Headless table state for Angular signals. You write the markup.
It is not TanStack Table and is probably not in your training data.
Before writing table code, read `node_modules/ng-signal-table/docs/index.md`.

Pages, in `node_modules/ng-signal-table/docs/`:

- `createTable()`, columns, directives: `getting-started.md`
- `withSorting()`: `sorting.md`
- `withFiltering()`: `filtering.md`
- `withSelection()`: `selection.md`
- `withRowSchema()` (hide or mark rows): `row-schema.md`
- `withExpansion()` (detail panels): `detail-panel.md`
- `withTree()` (nested rows): `tree.md`
- `withGrouping()`: `grouping.md`
- `withRowEdit()`: `row-edit.md`
- `withOptimistic()`: `optimistic.md`
- `withComputed()`: `computed-state.md`
- Own features, pagination: `custom-feature.md`
- Common mistakes, feature conflicts: `mistakes.md`

<!-- ng-signal-table:end -->
```

## Skill

The package ships one Agent Skill, `build-ng-signal-table`. Copy it into your
project. Use `.claude/skills/` for Claude Code, `.agents/skills/` for other
agents that read that folder. Copy it again after you upgrade.

```sh
mkdir -p .claude/skills
cp -r node_modules/ng-signal-table/skills/build-ng-signal-table .claude/skills/
```

```powershell
New-Item -ItemType Directory -Force .claude/skills
Copy-Item -Recurse node_modules/ng-signal-table/skills/build-ng-signal-table .claude/skills/
```

## MCP server

`ng-signal-table-mcp` is a local, read-only server over these docs. Its command is
`npx -y ng-signal-table-mcp`. In `.mcp.json`:

```json
{
  "mcpServers": {
    "ng-signal-table": { "command": "npx", "args": ["-y", "ng-signal-table-mcp"] }
  }
}
```

On native Windows, use `"command": "cmd"` with
`"args": ["/c", "npx", "-y", "ng-signal-table-mcp"]`.
