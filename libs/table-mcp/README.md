# ng-signal-table-mcp

A local, read-only [MCP](https://modelcontextprotocol.io) server that gives coding agents the
guide, examples and API reference of [`ng-signal-table`](https://github.com/DvirMon/ng-table).
It runs over stdio, makes no network calls and writes nothing. Node 20.11 or later.

## Setup

Install it next to the library, so its version is pinned in your lockfile:

```bash
npm install --save-dev ng-signal-table-mcp
```

### Claude Code

```bash
claude mcp add --transport stdio --scope project ng-signal-table -- npx -y ng-signal-table-mcp
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "ng-signal-table": { "command": "npx", "args": ["-y", "ng-signal-table-mcp"] }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "ng-signal-table": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "ng-signal-table-mcp", "--cwd", "${workspaceFolder}"]
    }
  }
}
```

### Codex (`~/.codex/config.toml` or `.codex/config.toml`)

```toml
[mcp_servers.ng-signal-table]
command = "npx"
args = ["-y", "ng-signal-table-mcp"]
```

## Tools

| Tool          | Input                                                          | Returns                                       |
| ------------- | -------------------------------------------------------------- | --------------------------------------------- |
| `search_docs` | `query`, optional `kind` (`doc`, `example`, `api`) and `limit` | ids with a one-line summary                   |
| `get_doc`     | `id`                                                           | one guide page                                |
| `get_example` | `topic` (example name, page id or symbol)                      | one complete component                        |
| `get_api`     | `symbol`                                                       | import path, signature, docs, related symbols |

## Version matching

At start, the server looks for `ng-signal-table` from its working directory and reads the
package's `docs/` folder, so answers match the version you use. If the package is not found,
or its docs cannot be read, it serves the copy bundled at publish time. Every result states
the version and which of the two it came from.

If your client starts servers outside the project, or the library is installed in a
sub-folder of a monorepo, pass the directory: `--cwd path/to/app`. Restart the server after
upgrading the library.

## Without the server

The same files ship inside the library:
`node_modules/ng-signal-table/docs/` (start at `index.md`). An agent that can read files needs
nothing else.

## License

MIT
