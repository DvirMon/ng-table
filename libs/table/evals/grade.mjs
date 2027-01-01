#!/usr/bin/env node
// node grade.mjs <task-id> <solution-dir>
// node grade.mjs --self-test
import { join, resolve } from 'node:path';
import { gradeAll, loadTask, taskDir, taskIds } from './lib/grade.mjs';

async function selfTest() {
  const started = Date.now();
  const jobs = taskIds().flatMap((taskId) =>
    ['right', 'wrong'].map((kind) => ({
      taskId,
      kind,
      solutionDir: join(taskDir(taskId), 'reference', kind),
    })),
  );
  const graded = await gradeAll(jobs);
  const results = await Promise.all(
    jobs.map(async ({ taskId: id, kind }, index) => {
      const { wrongFailsOn } = await loadTask(id);
      const { pass, failures } = graded[index];
      const ok = kind === 'right' ? pass : failures.some((f) => f.id === wrongFailsOn);
      return { id, kind, ok, failures, wrongFailsOn };
    }),
  );

  for (const { id, kind, ok, failures, wrongFailsOn } of results) {
    const reasons = failures.map((f) => `${f.id}: ${f.message}`);
    const intended = failures.find((f) => f.id === wrongFailsOn);
    const detail =
      kind === 'right'
        ? reasons.join('; ') || 'passes'
        : `fails on ${intended ? `${intended.id} (${intended.message})` : `NOT ${wrongFailsOn}; got ${reasons.join('; ') || 'a pass'}`}` +
          (failures.length > 1
            ? ` [also: ${failures
                .filter((f) => f !== intended)
                .map((f) => f.id)
                .join(', ')}]`
            : '');
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id.padEnd(24)} ${kind.padEnd(5)} ${detail}`);
  }
  const count = (kind) => results.filter((r) => r.kind === kind && r.ok).length;
  const total = taskIds().length;
  console.log(
    `\nright passing: ${count('right')}/${total}, wrong failing as intended: ${count('wrong')}/${total}, ` +
      `${((Date.now() - started) / 1000).toFixed(1)}s`,
  );
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) {
  await selfTest();
} else if (args.length === 2) {
  const [result] = await gradeAll([{ taskId: args[0], solutionDir: resolve(args[1]) }]);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.pass ? 0 : 1;
} else {
  console.error('usage: grade.mjs <task-id> <solution-dir> | --self-test');
  process.exitCode = 2;
}
