// Grades solution folders: template-aware typecheck plus static checks.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { collectFacts } from './facts.mjs';
import { commonChecks } from './common-checks.mjs';

const EVALS = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(EVALS, '.tmp');
const SKIP = new Set(['node_modules', 'dist', '.claude', '.agents', '.angular', '.git']);
const SOURCE = /\.(ts|html|css)$/;

export const taskIds = () => readdirSync(join(EVALS, 'tasks')).sort();
export const taskDir = (id) => join(EVALS, 'tasks', id);
export const loadTask = async (id) =>
  (await import(pathToFileURL(join(taskDir(id), 'grader.mjs')).href)).default;

function readSources(root, dir = root) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return SKIP.has(entry.name) ? [] : readSources(root, path);
    if (!SOURCE.test(entry.name) || entry.name.endsWith('.spec.ts')) return [];
    return [{ path: relative(root, path), text: readFileSync(path, 'utf8') }];
  });
}

/**
 * One Angular program over every solution, so the compiler loads once. TypeScript and
 * template diagnostics are asked for separately: `ngc` would stop at the first TypeScript
 * error and never check a template.
 * @param {{ path: string, text: string }[][]} solutions
 * @returns {Promise<string[]>} the first error of each solution, or ''
 */
async function typecheckAll(solutions) {
  const ng = await import('@angular/compiler-cli');
  mkdirSync(TMP, { recursive: true });
  const root = mkdtempSync(join(TMP, 'check-'));
  try {
    solutions.forEach((files, index) => {
      for (const file of files) {
        const target = join(root, String(index), file.path);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, file.text);
      }
    });
    const project = join(root, 'tsconfig.json');
    writeFileSync(
      project,
      JSON.stringify({ extends: '../../../tsconfig.examples.json', include: ['./**/*.ts'] }),
    );

    const { options, rootNames, errors } = ng.readConfiguration(project);
    const host = ng.createCompilerHost({ options });
    const program = ng.createProgram({ rootNames, options, host });
    await program.loadNgStructureAsync();

    const diagnostics = [
      ...errors,
      ...program.getTsOptionDiagnostics(),
      ...program.getNgOptionDiagnostics(),
      ...program.getTsSyntacticDiagnostics(),
      ...program.getTsSemanticDiagnostics(),
      ...program.getNgStructuralDiagnostics(),
      ...program.getNgSemanticDiagnostics(),
    ].filter((d) => d.category === ts.DiagnosticCategory.Error);

    const results = solutions.map(() => '');
    const prefix = `${root.replaceAll('\\', '/')}/`.toLowerCase();
    for (const diagnostic of diagnostics) {
      const file = diagnostic.file?.fileName.replaceAll('\\', '/').toLowerCase() ?? '';
      // A template type error can be reported on a shim that sits next to the component.
      const index = file.startsWith(prefix) ? parseInt(file.slice(prefix.length), 10) : NaN;
      const message = `TS${Math.abs(diagnostic.code)}: ${ts.flattenDiagnosticMessageText(
        diagnostic.messageText,
        ' ',
      )}`.slice(0, 160);
      // An error outside every solution (library, config) invalidates all of them.
      results.forEach((current, i) => {
        if (!current && (Number.isNaN(index) || i === index)) results[i] = message;
      });
    }
    return results;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/**
 * @param {{ taskId: string, solutionDir: string }[]} jobs
 * @returns {Promise<{ pass: boolean, failures: { id: string, message: string }[] }[]>}
 */
export async function gradeAll(jobs) {
  const prepared = await Promise.all(
    jobs.map(async ({ taskId, solutionDir }) => {
      const task = await loadTask(taskId);
      // Starter files the solution did not replace stay part of the program.
      const files = new Map(readSources(join(taskDir(taskId), 'starter')).map((f) => [f.path, f]));
      readSources(solutionDir).forEach((f) => files.set(f.path, f));
      return { task, files: [...files.values()] };
    }),
  );
  const typeErrors = await typecheckAll(prepared.map((p) => p.files));

  return prepared.map(({ task, files }, index) => {
    const failures = [];
    if (typeErrors[index]) failures.push({ id: 'typecheck', message: typeErrors[index] });
    const facts = collectFacts(files);
    for (const check of [...commonChecks(task.component), ...task.checks]) {
      if (!check.ok(facts)) failures.push({ id: check.id, message: check.message });
    }
    return { pass: failures.length === 0, failures };
  });
}
