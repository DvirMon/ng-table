import {
  CLIENT_CAPABILITIES_META_KEY,
  CLIENT_INFO_META_KEY,
  createMcpHandler,
  InMemoryTransport,
  PROTOCOL_VERSION_META_KEY,
} from '@modelcontextprotocol/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ContentResult } from './content.types.ts';
import { guideContent } from './content.testing.ts';
import { MAX_RESULT_CHARS } from './render.ts';
import { createServer, INSTRUCTIONS } from './server.ts';

interface Reply {
  result?: any;
  error?: unknown;
}

/** A hand-written 2025-era client; the client SDK is not installed. */
async function connect(loaded: ContentResult) {
  const [client, transport] = InMemoryTransport.createLinkedPair();
  const server = createServer(loaded);
  const pending = new Map<number, (reply: Reply) => void>();
  let nextId = 0;

  client.onmessage = (message: any) => pending.get(message.id)?.(message);
  await server.connect(transport);
  await client.start();

  const request = (method: string, params: object = {}) =>
    new Promise<Reply>((resolve) => {
      const id = ++nextId;
      pending.set(id, resolve);
      void client.send({ jsonrpc: '2.0', id, method, params: params as Record<string, unknown> });
    });

  const initialized = await request('initialize', {
    protocolVersion: '2025-11-25',
    capabilities: {},
    clientInfo: { name: 'spec', version: '0' },
  });
  await client.send({ jsonrpc: '2.0', method: 'notifications/initialized' });

  const call = async (name: string, args: object) => {
    const { result } = await request('tools/call', { name, arguments: args });
    return { isError: Boolean(result.isError), text: result.content[0].text as string };
  };
  return { initialized, request, call, close: () => server.close() };
}

describe('server', () => {
  const loaded: ContentResult = { ok: true, content: guideContent() };
  let client: Awaited<ReturnType<typeof connect>>;

  beforeAll(async () => {
    client = await connect(loaded);
  });
  afterAll(() => client.close());

  it('keeps instructions usable when cut', () => {
    expect(INSTRUCTIONS.length).toBeLessThan(2000);
    const head = INSTRUCTIONS.slice(0, 512);
    expect(head).toContain('ng-signal-table');
    expect(head).toContain('not TanStack Table');
    expect(head).toContain('not in your training data');
    expect(head).toContain('search_docs before writing');
    expect(client.initialized.result.instructions).toBe(INSTRUCTIONS);
  });

  it('lists four read-only tools in a fixed order', async () => {
    const { result } = await client.request('tools/list');

    expect(result.tools.map((tool: any) => tool.name)).toEqual([
      'search_docs',
      'get_doc',
      'get_example',
      'get_api',
    ]);
    for (const tool of result.tools) {
      expect(tool.annotations).toMatchObject({ readOnlyHint: true, openWorldHint: false });
      for (const property of Object.values<any>(tool.inputSchema.properties)) {
        expect(property.description).toBeTruthy();
        if (property.type === 'string' && !property.enum) expect(property.maxLength).toBeTruthy();
      }
    }
  });

  it.each([
    ['search_docs', { query: 'sorting' }, 'get_doc("sorting")'],
    ['get_doc', { id: 'sorting' }, '# Sorting'],
    ['get_example', { topic: 'withSorting' }, 'sorting.example.ts'],
    ['get_api', { symbol: 'createTable' }, "from 'ng-signal-table'"],
  ])('%s answers with a version line', async (name, args, expected) => {
    const { isError, text } = await client.call(name, args);

    expect(isError).toBe(false);
    expect(text).toContain(expected);
    expect(text).toMatch(/^ng-signal-table \S+ docs, from the bundled copy/);
    expect(text.length).toBeLessThanOrEqual(MAX_RESULT_CHARS);
  });

  it.each([
    ['get_doc', { id: 'sortin' }, 'sorting'],
    ['get_example', { topic: '../../secret' }, 'Valid call'],
    ['get_api', { symbol: 'withSortin' }, 'withSorting'],
  ])('%s explains an unknown value', async (name, args, expected) => {
    const { isError, text } = await client.call(name, args);

    expect(isError).toBe(true);
    expect(text).toContain(expected);
    expect(text).toContain('Valid call');
  });

  it.each([
    ['search_docs', { query: 'x'.repeat(201) }],
    ['get_doc', {}],
    ['get_example', { topic: '' }],
    ['get_api', { symbol: 1 }],
  ])('%s rejects invalid input', async (name, args) => {
    expect((await client.call(name, args)).isError).toBe(true);
  });

  it('turns missing content into a tool error', async () => {
    const broken = await connect({ ok: false, error: 'No documentation found.' });

    const { isError, text } = await broken.call('get_doc', { id: 'sorting' });

    expect(isError).toBe(true);
    expect(text).toContain('No documentation found.');
    await broken.close();
  });

  it('serves the 2026-07-28 revision', async () => {
    const handler = createMcpHandler(() => createServer(loaded), { responseMode: 'json' });

    const response = await handler.fetch(
      new Request('http://localhost/mcp', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2026-07-28',
          'mcp-method': 'tools/call',
          'mcp-name': 'get_doc',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'tools/call',
          params: {
            name: 'get_doc',
            arguments: { id: 'sorting' },
            _meta: {
              [PROTOCOL_VERSION_META_KEY]: '2026-07-28',
              [CLIENT_INFO_META_KEY]: { name: 'spec', version: '0' },
              [CLIENT_CAPABILITIES_META_KEY]: {},
            },
          },
        }),
      }),
    );

    const reply = (await response.json()) as Reply;
    expect(reply.result.content[0].text).toContain('# Sorting');
  });
});
