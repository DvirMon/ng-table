import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import {
  CLIENT_CAPABILITIES_META_KEY,
  CLIENT_INFO_META_KEY,
  PROTOCOL_VERSION_META_KEY,
} from '@modelcontextprotocol/server';
import { describe, expect, it } from 'vitest';
import { parseCwd } from './bin.args.ts';
import { tempDir } from './content.testing.ts';

/** Runs the bin from source; every stdout line must be a JSON-RPC message. */
function start() {
  const child = spawn(
    process.execPath,
    ['--experimental-strip-types', join(import.meta.dirname, 'bin.ts'), '--cwd', tempDir()],
    { stdio: ['pipe', 'pipe', 'pipe'] },
  );
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const exited = new Promise<number | null>((resolve) => child.on('exit', resolve));
  const send = (message: object) => child.stdin.write(`${JSON.stringify(message)}\n`);
  const receive = async () => JSON.parse((await lines.next()).value ?? 'null');
  const stop = () => {
    child.stdin.end();
    return exited;
  };
  return { send, receive, stop };
}

const call = { name: 'search_docs', arguments: { query: 'sorting' } };

describe('bin over stdio', () => {
  it('lists and calls for a 2025-era client, then exits on stdin end', async () => {
    const server = start();

    server.send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'spec', version: '0' },
      },
    });
    expect((await server.receive()).result.serverInfo.name).toBe('ng-signal-table');

    server.send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    server.send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    expect((await server.receive()).result.tools).toHaveLength(4);

    server.send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: call });
    expect((await server.receive()).result.content[0].text).toContain('get_doc("sorting")');

    expect(await server.stop()).toBe(0);
  }, 20_000);

  it('lists and calls for a 2026-07-28 client', async () => {
    const server = start();
    const _meta = {
      [PROTOCOL_VERSION_META_KEY]: '2026-07-28',
      [CLIENT_INFO_META_KEY]: { name: 'spec', version: '0' },
      [CLIENT_CAPABILITIES_META_KEY]: {},
    };

    server.send({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: { _meta } });
    expect((await server.receive()).result.tools).toHaveLength(4);

    server.send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { ...call, _meta } });
    expect((await server.receive()).result.content[0].text).toContain('get_doc("sorting")');

    await server.stop();
  }, 20_000);
});

describe('parseCwd', () => {
  it.each([
    [['--cwd', '/a'], '/a'],
    [['--cwd=/b'], '/b'],
    [[], '/fallback'],
    [['--cwd'], '/fallback'],
  ])('reads %j', (args, expected) => {
    expect(parseCwd(args, '/fallback')).toBe(expected);
  });
});
