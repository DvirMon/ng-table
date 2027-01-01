# How should a documentation-and-tooling MCP server for a TypeScript/Angular library be built today?

**Date:** 2027-01-01 · **Depth:** standard

## Answer

Build a small local stdio server on `@modelcontextprotocol/server` v2 (spec `2026-07-28`) with
`serveStdio`: 3-5 read-only tools (search, then fetch by id) plus `instructions`. [S1][S10][S18]
Tools are the one primitive to rely on; resources and prompts are extras with uneven support. [S16][S17]
Ship content inside the package (or resolve it from the installed `@ngp/table`), so answers match
the user's version. [R5] Declare `server` and `zod` as direct dependencies; both are only
transitive now, and `server` is 2.3.1 installed vs 2.6.0 on npm. [R1][R6][S30]

## Method

- Installed: `@modelcontextprotocol/server@2.3.1`, `core@2.3.1`, `zod@4.6.5`, `@angular/cli@22.2.2` (read from `node_modules`). [R1][R4][R5]
- npm latest: `server` 2.6.0, `client` 2.6.0. API quotes below are from 2.3.1; 2.6.0 not read. [S30][S31]
- Specs and docs fetched 2027-01-01. Client docs carry no stable version; treat support as of that date.
- WebFetch summarizes pages with a small model. Short quotes only; exact signatures come from disk.
- `~/.claude/discovery-sources.md` was read but not updated (caller limited writes to this file).

## Evidence

### 1. Spec `2026-07-28`

Changes that matter here:

- `initialize` handshake and sessions removed; each request carries version and capabilities in `_meta`; servers MUST implement `server/discover`. [S1]
- All results require `resultType`; list and read results require `ttlMs` and `cacheScope`. [S1]
- `tools/list` SHOULD be in deterministic order (prompt-cache hits). [S1][S2]
- `inputSchema`/`outputSchema` accept any JSON Schema 2020-12; `structuredContent` any JSON value. [S1]
- Resource-not-found code is now `-32602` (was `-32002`). [S1]
- Tasks moved to an extension; server-to-client requests replaced by multi round-trip results. [S1]
- `ping`, `logging/setLevel`, `resources/subscribe` removed. [S1]
- Deprecated: Roots, Sampling, Logging (earliest removal 2027-07-28 or later), DCR, HTTP+SSE. [S3]
- Replacement: log to `stderr`; pass directories via tool parameters, resource URIs or config. [S3]
- Skills over MCP is an official extension (SEP-2640 Final); host support still being built. [S9]

Primitives:

- Tools are model-controlled. [S2] Resources are application-driven. [S4] Prompts are user-controlled. [S5]
- `instructions` is optional "natural-language guidance for LLMs", returned by `server/discover`. [S6]
- Tool names: 1-128 chars, `A-Z a-z 0-9 _ - .`, unique per server. [S2]
- No-argument tool: `{ "type": "object", "additionalProperties": false }` recommended. [S2]
- With `outputSchema`, structured results MUST conform; also SHOULD return the JSON as a text block. [S2]
- Annotations are untrusted to clients unless the server is trusted. [S2]
- Protocol error (unknown tool, malformed request) is JSON-RPC; execution and input-validation errors are `isError: true` so the model can self-correct. [S2]
- Pagination applies to the four list methods only, opaque cursor, invalid cursor `-32602`. Nothing paginates a tool result for you. [S7]
- Servers MUST validate inputs, control access, rate limit tool calls, sanitize outputs. [S2]

### Client support

|                       | Claude Code                   | Cursor               | VS Code (Copilot)                 | Codex                                         |
| --------------------- | ----------------------------- | -------------------- | --------------------------------- | --------------------------------------------- |
| Tools                 | yes [S16]                     | yes [S17]            | yes [S20]                         | yes (allow/deny lists) [S21]                  |
| Resources             | `@server:uri` mentions [S16]  | listed [S17]         | partial [S20]                     | not listed [S21]                              |
| Prompts               | slash commands [S16]          | listed [S17]         | limited in Copilot sessions [S20] | not listed [S21]                              |
| `instructions`        | yes, cut at 4,096 chars [S16] | unverified           | unverified                        | yes, first 512 chars should stand alone [S21] |
| Skills extension      | beta per own docs [S16]       | blank in matrix [S8] | blank in matrix [S8]              | absent from matrix [S8]                       |
| Protocol `2026-07-28` | v2.1.323+ [S16]               | unverified           | unverified                        | unverified                                    |

- The official extension matrix is community-kept and shows no Skills mark for Claude Code, contradicting Claude Code's docs. [S8][S16]
- `structuredContent`/`outputSchema` consumption by these four clients: unverified. Always return useful text.
- `cursor.com/docs` now redirects to `docs.grok.com/build`. [S17]

Claude Code limits worth designing to: [S16]

- Warning at 10,000 tokens; default max 25,000 (`MAX_MCP_OUTPUT_TOKENS`).
- Text over 50,000 chars is saved to a file; `_meta["anthropic/maxResultSizeChars"]` raises it (max 500,000).
- `isError` text over about 11,000 chars keeps first and last 5,000.
- Tool search is on by default: only tool names and `instructions` load at start. Description of a deferred tool cut at 16,384 chars, upfront tool at 4,096.
- `_meta["anthropic/alwaysLoad"]` loads a tool upfront.
- `readOnlyHint: true` lets calls run in parallel with other read-only calls.
- Full name `mcp__<server>__<tool>` over 128 chars drops the tool.

### 2. TypeScript SDK v2

Exports of `@modelcontextprotocol/server@2.3.1`: `.`, `./stdio`, `./validators/ajv`, `./validators/cf-worker`, `./_shims`. ESM and CJS; Node `>=20`. Dependencies: `zod ^4.2.0`, `@modelcontextprotocol/core 2.3.1`. [R1]
README: v2 "is ... the stable release line" and replaces `@modelcontextprotocol/sdk`. TS 6+ needs `"types": ["node"]`. [R2]

Signatures, verbatim from the installed `.d.mts`: [R3]

```ts
registerTool<OutputArgs extends StandardSchemaWithJSON, InputArgs extends StandardSchemaWithJSON | undefined = undefined>(name: string, config: {
  title?: string;
  description?: string;
  inputSchema?: InputArgs;
  outputSchema?: OutputArgs;
  annotations?: ToolAnnotations;
  icons?: Icon[];
  scopeChallenge?: ScopeChallengeHandler;   // doc comment omitted
  _meta?: Record<string, unknown>;
}, cb: ToolCallback<InputArgs>): RegisteredTool;

registerResource(name: string, uriOrTemplate: string, config: ResourceMetadata & {
  cacheHint?: CacheHint;
  scopeChallenge?: ScopeChallengeHandler;
}, readCallback: ReadResourceCallback): RegisteredResource;
// second overload: uriOrTemplate: ResourceTemplate, readCallback: ReadResourceTemplateCallback

registerPrompt<Args extends StandardSchemaWithJSON>(name: string, config: {
  title?: string;
  description?: string;
  argsSchema?: Args;
  icons?: Icon[];
  scopeChallenge?: ScopeChallengeHandler;
  _meta?: Record<string, unknown>;
}, cb: PromptCallback<Args>): RegisteredPrompt;

type ReadResourceTemplateCallback = (uri: URL, variables: Variables, ctx: ServerContext) => ReadResourceResult | InputRequiredResult | Promise<ReadResourceResult | InputRequiredResult>;

declare function serveStdio(factory: McpServerFactory, options?: ServeStdioOptions): StdioServerHandle;
// ServeStdioOptions: legacy?: 'serve' | 'reject'; transport?; onerror?; maxSubscriptions?
```

- `ResourceTemplate` constructor requires `list` (may be `undefined`). [R3]
- Raw-shape `inputSchema: { q: z.string() }` is `@deprecated`; wrap in `z.object`. [R3]
- `instructions?: string` is in the server options (second `McpServer` constructor argument). [R3]
- `sendLoggingMessage` is `@deprecated`. [R3]
- Runtime: a thrown handler error, bad input, or bad output all become `isError: true`; unknown or disabled tool is a protocol error. [R4]
- Runtime: `outputSchema` set and no `structuredContent` is an error; validation is skipped on `isError`. [R4]

Minimal server (types checked by reading, not compiled or run) [R3][S10]:

```ts
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod';

serveStdio(() => {
  const server = new McpServer(
    { name: 'ngp-table', version: '0.0.0' },
    { instructions: 'Docs for @ngp/table. Call search_docs before writing table code.' },
  );
  server.registerTool(
    'search_docs',
    {
      title: 'Search @ngp/table docs',
      description: 'Find guides and API entries. Returns ids for get_doc.',
      inputSchema: z.object({ query: z.string().min(1).max(200) }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query }) => ({
      content: [{ type: 'text', text: `No match for "${query}". Try "sorting".` }],
    }),
  );
  return server;
});
```

Testing and companions:

- `InMemoryTransport.createLinkedPair()` is exported by the server package too. [R3][R7]
- SDK docs: the in-memory pair connects 2025-era instances only; modern-era tests go through `createMcpHandler(factory).fetch`. [S11]
- `createMcpHandler(factory, options?)` is exported by the installed server. [R3]
- A real test `Client` needs `@modelcontextprotocol/client`: **not installed**; npm latest 2.6.0. [S11][S31]
- `@modelcontextprotocol/core` is installed (2.3.1) as a server dependency; do not import it directly unless needed. [R1]

### 3. Tool design

- Few tools for high-impact workflows; consolidate chains; avoid overlap and one-per-endpoint wrappers. [S18]
- Prefer `search_x` over `list_x`. [S18]
- Namespace by service/resource; prefix vs suffix effect varies by model, so eval it. [S18]
- Write descriptions as for a new hire; unambiguous parameter names. [S18]
- Return high-signal content; offer `response_format: concise|detailed`. [S18]
- Paginate, filter, truncate with defaults; a truncated result should say how to narrow. [S18]
- Error messages state the fix and show valid input. [S18]
- Search tool with a detail level (names, descriptions, full) gives progressive disclosure. [S19]
- No source read gives a numeric "right" tool count. 3-5 here is my inference.

Tool vs resource vs prompt (inference from the control models and the support table):

- Anything the agent must reach on its own: a tool. [S2][S16]
- A doc a person attaches by hand: a resource. [S4]
- A workflow a person starts ("migrate to `createTable()`"): a prompt, or a skill where prompts are weak. [S5][S20]
- A tool may return `resource_link` blocks to point at a resource. [S2]

Version matching:

- Angular CLI's `get_best_practices` resolves `@angular/core/package.json` from the workspace, reads `angular.bestPractices.path`, and falls back to a bundled guide. [R5]
- Same code rejects a path that escapes the package and files over 1 MB, and labels the result with the source version. [R5]
- Angular CLI's server is a working v2-SDK precedent with multi-line `instructions`. [R8]

### 4. Security (local stdio)

- `stdout` MUST carry only MCP messages; log to `stderr`. [S12][S10]
- Exit promptly on stdin EOF (the SDK transport closes itself). [S12][R9]
- stdio client and server share one trust domain; the transport is not a sandbox. [S13]
- Users should pin versions; `npx` pins only the top package, not transitives. So keep dependencies few. [S13]
- Filesystem: narrowest root, read-only; allowlists are only cooperative boundaries. [S13]
- Tool names and descriptions are model instructions (tool poisoning); keep them strictly about the tool. [S13]
- Validate every resource URI; MUST sanitize paths for `file://`. [S4]
- Design consequence (inference): map doc ids to a fixed manifest, never join user input into a path; make no network calls.
- Content read from the consumer's project is untrusted; do not echo it as instructions. [S2][S13]
- Set `readOnlyHint: true`, `openWorldHint: false`; annotations do not grant permission. [S2][S20]

### 5. Evaluation

Inspector CLI: [S14]

```bash
npx @modelcontextprotocol/inspector --cli node build/index.js --method tools/list --strict
mcp-inspector --cli node build/index.js --method tools/call --tool-name search_docs --tool-arg query=sorting
mcp-inspector --cli node build/index.js --protocol-era modern --method tools/list
```

- `--strict` exits 6 on schema portability errors; `isError: true` exits 5; `--format json` for CI. [S14]
- `--method initialize` prints `serverInfo`, capabilities and `instructions`. [S14]
- Anthropic: dozens of realistic multi-call tasks with verifiable outcomes; track accuracy, runtime, call count, tokens, errors; read transcripts; hold out a test set. [S18]
- Start with 20-50 tasks from real failures; deterministic graders first; multiple trials; grade outcomes, not step order. [S22]
- `claude plugin eval` (v2.1.269+) runs cases under `evals/`, compares with and without the plugin, has `tool_used`/`tool_order`/`regex`/`llm` graders and MCP mocks (`--mocks off` uses the real server). [S23]

### 6. Distribution

- npx uses a local dependency's bin first; otherwise installs to the npm cache after a prompt (`-y` skips). [S27]
- A dev dependency plus unpinned `npx <pkg>` keeps server and library versions in step (inference from npx resolution). [S27]
- Requires a `bin` entry in the published package (inference; `@ngp/table` is not publishable yet: `libs/table` has no `package.json`). [R10]

```bash
# Claude Code (options before name; server command after --) [S16]
claude mcp add --transport stdio --scope project ngp-table -- npx -y <pkg>
# Codex [S21]
codex mcp add ngp-table -- npx -y <pkg>
```

```json
// Claude Code .mcp.json [S16] and Cursor .cursor/mcp.json [S17]
{ "mcpServers": { "ngp-table": { "command": "npx", "args": ["-y", "<pkg>"] } } }
```

```json
// VS Code .vscode/mcp.json [S24]
{ "servers": { "ngp-table": { "type": "stdio", "command": "npx", "args": ["-y", "<pkg>"] } } }
```

```toml
# Codex ~/.codex/config.toml or trusted .codex/config.toml [S21][S29]
[mcp_servers.ngp-table]
command = "npx"
args = ["-y", "<pkg>"]
```

- VS Code's Copilot harness portable format uses `mcpServers`; `servers` is the editor-managed one. [S24]

MCP Registry (preview; breaking changes or data resets possible): [S25]

- Hosts metadata only; publish to npm first.
- `package.json` needs `mcpName`, equal to `server.json` `name`; GitHub auth needs `io.github.<user>/`.
- `description` max 100 chars. Publish with `mcp-publisher login github` then `publish`.

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "io.github.<user>/ngp-table",
  "description": "Docs and API lookup for @ngp/table.",
  "repository": { "url": "https://github.com/<user>/<repo>", "source": "github" },
  "version": "1.0.0",
  "packages": [
    {
      "registryType": "npm",
      "identifier": "<pkg>",
      "version": "1.0.0",
      "transport": { "type": "stdio" }
    }
  ]
}
```

Claude Code plugin bundling: [S26]

- `.claude-plugin/plugin.json` + `.mcp.json` at plugin root + `skills/<name>/SKILL.md`.
- Tool names become `mcp__plugin_<plugin>_<server>__<tool>`; bundle a file with `${CLAUDE_PLUGIN_ROOT}`.
- A local stdio server does not run on claude.ai.
- A root `CLAUDE.md` is not loaded; ship guidance as a skill.

## Synthesis

- **Spec vs clients:** the spec offers three primitives plus skills; only tools are solid everywhere. Put content behind tools, add the rest as projections of the same Markdown.
- **Instruction budgets differ:** 4,096 (Claude Code) vs 512 self-contained (Codex). Write the first 512 as the whole message.
- **Era split:** modern spec, but some clients unverified on it. `serveStdio` default `legacy: 'serve'` covers both; do not set `'reject'`. [R9]
- **Test split:** the easy in-memory transport exercises only the legacy era. Test both.
- **Versioning:** Angular resolves docs from the installed framework; that matters when server and library version separately. If the server ships in or in lockstep with `@ngp/table`, bundling is simpler.

## Against

- Bundled Markdown in the package plus a skill or `AGENTS.md` pointer may serve a docs-only need with no server; MCP adds a process, dependencies and client config. Not evaluated here.
- The local-server security guide tells users to isolate third-party stdio servers and question unnecessary local installs. [S13]

## Not researched

- HTTP transport, authorization, remote hosting.
- MCPB packaging; Claude Desktop, Windsurf and other clients.
- SDK `client` package API; SDK 2.3.1 to 2.6.0 changelog.
- Content generation from the library source (API extraction, indexing, search ranking).
- `llms.txt`, in-package docs and skills as alternatives (see anchors file, section "agent-facing library docs").

## Unverified

- Native Windows `npx` launch (whether any client needs `cmd /c`): not found in pages read. Confirm by adding the server on Windows.
- Cursor, VS Code use of `instructions`; client use of `structuredContent`.
- Resources/prompts in Codex: absence from the page is not proof of no support.
- Cursor, VS Code, Codex support for `2026-07-28`.
- The example server was not type-checked or run.
- That `z` imports as `import * as z from 'zod'` in this repo's config (standard zod 4 form, not checked).
- Inspector minimum Node version.

## Rules to apply

1. Add `@modelcontextprotocol/server` and `zod` as direct, pinned dependencies; decide 2.3.1 vs 2.6.0 first. [R1][S30][S13]
2. Use `serveStdio(factory)` and keep the default `legacy: 'serve'`. [S10][R9]
3. Write nothing to `stdout`; log with `console.error`; no MCP logging, roots or sampling. [S12][S3]
4. Keep 3-5 tools, search-then-fetch, deterministic order (register in fixed order). [S18][S1]
5. Every tool: `z.object` input with `.describe()` and max lengths, `readOnlyHint: true`, `openWorldHint: false`. [R3][S2]
6. Cap results well under 10,000 tokens; say how to narrow when truncating; offer `concise|detailed`. [S16][S18]
7. Return readable text always; add `outputSchema` only when a caller needs structure. [S2][R4]
8. Report bad ids or queries as `isError: true` with the fix and a valid example. [S2][S18]
9. Put the essential guidance in the first 512 chars of `instructions`, under 4,096 total. [S21][S16]
10. Serve docs from a fixed manifest by id; never build paths from input; no network. [S4][S13]
11. Match content to the installed library version and state that version in results. [R5]
12. Treat resources and prompts as optional extras over the same content. [S16][S20][S21]
13. Test with both eras; check CI with Inspector `--strict`. [S11][S14]
14. Before release, run 20+ realistic tasks with deterministic graders, with and without the server. [S22][S23]
15. Publish with `bin` and `mcpName`; ship a Claude Code plugin with a skill; treat the registry as preview. [S25][S26]

## Sources

All `S` pages fetched 2027-01-01. "Fetched" means read through WebFetch summary or page text.

|     | Source                                                                                   | Version      | Verified                                                                                                    |
| --- | ---------------------------------------------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------- |
| S1  | https://modelcontextprotocol.io/specification/2026-07-28/changelog                       | 2026-07-28   | yes, full page                                                                                              |
| S2  | https://modelcontextprotocol.io/specification/2026-07-28/server/tools                    | 2026-07-28   | yes, full page                                                                                              |
| S3  | https://modelcontextprotocol.io/specification/2026-07-28/deprecated                      | 2026-07-28   | yes, full page                                                                                              |
| S4  | https://modelcontextprotocol.io/specification/2026-07-28/server/resources                | 2026-07-28   | yes, full page                                                                                              |
| S5  | https://modelcontextprotocol.io/specification/2026-07-28/server/prompts                  | 2026-07-28   | yes, full page                                                                                              |
| S6  | https://modelcontextprotocol.io/specification/2026-07-28/server/discover                 | 2026-07-28   | yes, full page                                                                                              |
| S7  | https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination     | 2026-07-28   | yes, full page                                                                                              |
| S8  | https://modelcontextprotocol.io/extensions/client-matrix                                 | unversioned  | yes; community-kept                                                                                         |
| S9  | https://modelcontextprotocol.io/extensions/skills/overview                               | unversioned  | yes, full page                                                                                              |
| S10 | https://ts.sdk.modelcontextprotocol.io/v2/serving/stdio                                  | v2           | yes, summary                                                                                                |
| S11 | https://ts.sdk.modelcontextprotocol.io/v2/testing                                        | v2           | yes, summary                                                                                                |
| S12 | https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio          | 2026-07-28   | yes, full page                                                                                              |
| S13 | https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/local-server-security | 2026-07-28   | yes, full page                                                                                              |
| S14 | https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/cli                      | 2026-07-28   | yes, full page                                                                                              |
| S16 | https://code.claude.com/docs/en/mcp                                                      | unversioned  | yes; grep of saved page                                                                                     |
| S17 | https://docs.grok.com/build/agents-window/mcp                                            | unversioned  | yes; redirect target of cursor.com/docs/context/mcp                                                         |
| S18 | https://www.anthropic.com/engineering/writing-tools-for-agents                           | undated here | yes, summary                                                                                                |
| S19 | https://www.anthropic.com/engineering/code-execution-with-mcp                            | undated here | yes, summary                                                                                                |
| S20 | https://code.visualstudio.com/api/extension-guides/ai/mcp                                | unversioned  | yes, summary                                                                                                |
| S21 | https://learn.chatgpt.com/docs/extend/mcp                                                | unversioned  | yes; redirect target of developers.openai.com/codex/mcp                                                     |
| S22 | https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents                   | undated here | yes, summary                                                                                                |
| S23 | https://code.claude.com/docs/en/plugin-evals                                             | CC 2.1.269+  | yes; grep of saved page                                                                                     |
| S24 | https://code.visualstudio.com/docs/agents/reference/mcp-configuration                    | unversioned  | yes, summary                                                                                                |
| S25 | https://modelcontextprotocol.io/registry/quickstart                                      | preview      | yes, full page                                                                                              |
| S26 | https://code.claude.com/docs/en/plugins/components                                       | unversioned  | yes, full page                                                                                              |
| S27 | https://docs.npmjs.com/cli/v11/commands/npx                                              | npm 11       | yes, summary                                                                                                |
| S29 | https://developers.openai.com/codex/mcp                                                  | unversioned  | cited for config paths via search snippet only                                                              |
| S30 | https://registry.npmjs.org/@modelcontextprotocol/server/latest                           | 2.6.0        | yes; installed copy is older (2.3.1)                                                                        |
| S31 | https://registry.npmjs.org/@modelcontextprotocol/client/latest                           | 2.6.0        | yes                                                                                                         |
| R1  | node_modules/@modelcontextprotocol/server/package.json                                   | 2.3.1        | yes, read                                                                                                   |
| R2  | node_modules/@modelcontextprotocol/server/README.md                                      | 2.3.1        | yes, read                                                                                                   |
| R3  | node_modules/@modelcontextprotocol/server/dist/createMcpHandler-D4NN8WsG.d.mts           | 2.3.1        | yes, read                                                                                                   |
| R4  | node_modules/@modelcontextprotocol/server/dist/mcp-DIH4cS6P.mjs                          | 2.3.1        | yes; source settled that validation failures return `isError`, though the inner code throws `ProtocolError` |
| R5  | node_modules/@angular/cli/src/commands/mcp/tools/best-practices.js                       | 22.2.2       | yes, read                                                                                                   |
| R6  | package-lock.json (`@angular/cli` depends on server 2.3.1)                               | —            | yes, grep                                                                                                   |
| R7  | node_modules/@modelcontextprotocol/server/dist/index.d.mts                               | 2.3.1        | yes, grep of export line                                                                                    |
| R8  | node_modules/@angular/cli/src/commands/mcp/mcp-server.js                                 | 22.2.2       | yes, read                                                                                                   |
| R9  | node_modules/@modelcontextprotocol/server/dist/stdio.d.mts                               | 2.3.1        | yes, read                                                                                                   |
| R10 | libs/table (worktree: only README.md and project.json matched)                           | —            | yes, glob                                                                                                   |
