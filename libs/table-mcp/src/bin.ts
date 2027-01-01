#!/usr/bin/env node
// stdout carries protocol messages only; everything else goes to stderr.
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { parseCwd } from './bin.args.ts';
import { createServer, loadContent } from './server.ts';

const loaded = loadContent({ cwd: parseCwd(process.argv.slice(2), process.cwd()) });

serveStdio(() => createServer(loaded), {
  onerror: (error) => console.error(`[ng-signal-table-mcp] ${error.message}`),
});
