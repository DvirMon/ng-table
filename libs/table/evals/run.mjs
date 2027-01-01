#!/usr/bin/env node
// Runs agent trials with `claude -p` and grades them. Prints commands unless --execute.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { gradeAll, taskDir, taskIds } from './lib/grade.mjs';

const EVALS = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(EVALS, '../../..');

// Each arm adds one channel to the arm before it.
const ARMS = {
  none: {},
  docs: { docs: true },
  pointer: { docs: true, pointer: true },
  skill: { docs: true, pointer: true, skill: true },
  mcp: { docs: true, pointer: true, skill: true, mcp: true },
};

const { values: args } = parseArgs({
  options: {
    arms: { type: 'string', default: Object.keys(ARMS).join(',') },
    tasks: { type: 'string' },
    trials: { type: 'string', default: '5' },
    model: { type: 'string', default: 'sonnet' },
    budget: { type: 'string', default: '2' },
    root: {
      type: 'string',
      default: process.platform === 'win32' ? 'C:\\ngp-eval' : '/tmp/ngp-eval',
    },
    package: { type: 'string' },
    'mcp-config': { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
    execute: { type: 'boolean', default: false },
  },
});

const isDryRun = args['dry-run'] || !args.execute;
const root = resolve(args.root);
const arms = args.arms.split(',');
const tasks = args.tasks?.split(',') ?? taskIds();
const trials = Number(args.trials);
const unknown = [...arms.filter((a) => !ARMS[a]), ...tasks.filter((t) => !taskIds().includes(t))];
if (unknown.length) throw new Error(`unknown arm or task: ${unknown.join(', ')}`);

function defaultMcpConfig() {
  const npx = ['npx', '-y', 'ng-signal-table-mcp'];
  const [command, ...rest] = process.platform === 'win32' ? ['cmd', '/c', ...npx] : npx;
  return { mcpServers: { 'ng-signal-table': { command, args: rest } } };
}

function claudeArgs(arm, workspace) {
  const allowed = ['Edit(./**)', 'Write(./**)', 'Bash(npx ngc:*)', 'Skill'];
  const list = [
    '-p',
    '--output-format',
    'stream-json',
    '--verbose',
    '--model',
    args.model,
    '--permission-mode',
    'dontAsk',
    '--max-budget-usd',
    args.budget,
    '--no-session-persistence',
    '--strict-mcp-config',
  ];
  if (ARMS[arm].mcp) {
    list.push('--mcp-config', join(workspace, 'mcp.json'));
    allowed.push('mcp__ng-signal-table');
  }
  // Read, Glob and Grep are not listed: they are allowed inside the workspace only.
  const repo = REPO.replaceAll('\\', '/').replace(/^([A-Za-z]):/, (_, d) => `//${d.toLowerCase()}`);
  list.push('--disallowedTools', `Read(${repo}/**)`, 'WebFetch', 'WebSearch');
  list.push('--allowedTools', ...allowed);
  return list;
}

function checkIsolation() {
  if (!args.package || !existsSync(join(args.package, 'package.json'))) {
    throw new Error('--package must point to the built ng-signal-table folder');
  }
  if (!existsSync(join(root, 'node_modules', '@angular', 'compiler-cli'))) {
    throw new Error(`install the base dependencies in ${root} first (see README.md)`);
  }
  if (['ng-signal-table', 'ng-signal-table-mcp'].some((name) => existsSync(join(root, 'node_modules', name)))) {
    throw new Error(`${root}/node_modules must not contain ng-signal-table packages`);
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is required: trials use an empty CLAUDE_CONFIG_DIR');
  }
  for (let dir = root; ; dir = dirname(dir)) {
    const memory = ['CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', join('.claude', 'CLAUDE.md')];
    const found = memory.find((name) => existsSync(join(dir, name)));
    if (found) throw new Error(`${join(dir, found)} would leak into every arm; move --root`);
    if (dir === dirname(dir)) break;
  }
  if (!relative(REPO, root).startsWith('..') || root.startsWith(join(homedir(), '.claude'))) {
    throw new Error('--root must be outside this repository');
  }
}

function buildWorkspace(arm, task, workspace) {
  const { docs, pointer, skill, mcp } = ARMS[arm];
  cpSync(join(taskDir(task), 'starter'), workspace, { recursive: true });
  writeFileSync(
    join(workspace, 'package.json'),
    JSON.stringify({ name: 'app', private: true, dependencies: { 'ng-signal-table': '*' } }, null, 2),
  );
  writeFileSync(
    join(workspace, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          noPropertyAccessFromIndexSignature: true,
          target: 'es2022',
          module: 'preserve',
          moduleResolution: 'bundler',
          lib: ['dom', 'es2022'],
          skipLibCheck: true,
          noEmit: true,
          types: [],
        },
        angularCompilerOptions: { strictTemplates: true },
        include: ['./*.ts', './src/**/*.ts'],
      },
      null,
      2,
    ),
  );

  const installed = join(workspace, 'node_modules', 'ng-signal-table');
  cpSync(args.package, installed, { recursive: true });
  if (!skill) rmSync(join(installed, 'skills'), { recursive: true, force: true });
  if (!docs) {
    rmSync(join(installed, 'docs'), { recursive: true, force: true });
    rmSync(join(installed, 'README.md'), { force: true });
  }
  if (pointer) {
    const page = readFileSync(join(installed, 'docs', 'agent-setup.md'), 'utf8');
    const block = page.match(/<!-- ng-signal-table:start -->[\s\S]*?<!-- ng-signal-table:end -->/)?.[0];
    if (!block) throw new Error('pointer block not found in agent-setup.md');
    writeFileSync(join(workspace, 'CLAUDE.md'), `${block}\n`);
  }
  if (skill) {
    cpSync(join(installed, 'skills'), join(workspace, '.claude', 'skills'), { recursive: true });
  }
  if (mcp) {
    const config = args['mcp-config']
      ? readFileSync(args['mcp-config'], 'utf8')
      : JSON.stringify(defaultMcpConfig());
    writeFileSync(join(workspace, 'mcp.json'), config);
  }
}

function runClaude(arm, workspace, prompt) {
  return new Promise((done, fail) => {
    const child = spawn('claude', claudeArgs(arm, workspace), {
      cwd: workspace,
      env: { ...process.env, CLAUDE_CONFIG_DIR: join(root, 'config') },
    });
    let out = '';
    child.stdout.on('data', (chunk) => (out += chunk));
    child.stderr.pipe(process.stderr);
    child.on('error', fail);
    child.on('close', () => done(out));
    child.stdin.end(prompt);
  });
}

function measure(transcript) {
  const events = transcript
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => JSON.parse(line));
  const result = events.find((e) => e.type === 'result') ?? {};
  const toolUses = events
    .filter((e) => e.type === 'assistant')
    .flatMap((e) => e.message.content.filter((c) => c.type === 'tool_use'));
  const usage = result.usage ?? {};
  return {
    ended: result.subtype ?? 'no-result',
    inputTokens:
      (usage.input_tokens ?? 0) +
      (usage.cache_creation_input_tokens ?? 0) +
      (usage.cache_read_input_tokens ?? 0),
    outputTokens: usage.output_tokens ?? 0,
    costUsd: result.total_cost_usd ?? null,
    durationMs: result.duration_ms ?? null,
    turns: result.num_turns ?? null,
    toolCalls: toolUses.length,
    // Whether the agent opened the shipped docs at all.
    readDocs: toolUses.some((t) =>
      /ng-signal-table[\\/]+docs|mcp__ng-signal-table/.test(JSON.stringify(t)),
    ),
  };
}

const jobs = [];
// Trial first, so a run cut short still compares all arms.
for (let trial = 1; trial <= trials; trial++) {
  for (const task of tasks) for (const arm of arms) jobs.push({ arm, task, trial });
}

if (isDryRun) {
  for (const { arm, task, trial } of jobs) {
    const workspace = join(root, 'trials', `<id ${arm}/${task}/${trial}>`);
    const quoted = claudeArgs(arm, workspace).map((a) => (/[\s()*<>]/.test(a) ? `"${a}"` : a));
    console.log(`claude ${quoted.join(' ')} < ${join(taskDir(task), 'prompt.md')}`);
  }
  console.log(`\n${jobs.length} agent runs. Nothing was executed.`);
} else {
  checkIsolation();
  const results = join(EVALS, 'results', new Date().toISOString().replace(/[:.]/g, '-'));
  // One at a time, and each workspace is deleted, so no agent can read another's.
  for (const { arm, task, trial } of jobs) {
    const workspace = join(root, 'trials', randomUUID());
    const kept = join(results, arm, task, String(trial));
    mkdirSync(workspace, { recursive: true });
    mkdirSync(kept, { recursive: true });
    try {
      buildWorkspace(arm, task, workspace);
      const transcript = await runClaude(
        arm,
        workspace,
        readFileSync(join(taskDir(task), 'prompt.md'), 'utf8'),
      );
      writeFileSync(join(kept, 'transcript.jsonl'), transcript);
      cpSync(workspace, join(kept, 'solution'), {
        recursive: true,
        filter: (path) => !/[\\/](node_modules|\.claude)$/.test(path),
      });
      const [graded] = await gradeAll([{ taskId: task, solutionDir: join(kept, 'solution') }]);
      const row = {
        arm,
        task,
        trial,
        model: args.model,
        pass: graded.pass,
        failures: graded.failures.map((f) => f.id),
        ...measure(transcript),
      };
      appendFileSync(join(results, 'results.jsonl'), `${JSON.stringify(row)}\n`);
      console.log(`${arm} ${task} #${trial}: ${row.pass ? 'pass' : row.failures.join(', ')}`);
    } finally {
      rmSync(workspace, { recursive: true, force: true });
    }
  }
  console.log(`Results: ${join(results, 'results.jsonl')}`);
}
