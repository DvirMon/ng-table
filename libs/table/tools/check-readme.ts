/**
 * Checks `libs/table/README.md` against the workspace source.
 *
 * Usage: node --experimental-strip-types libs/table/tools/check-readme.ts
 *
 * - Every `ts` block is compiled with the Angular compiler, templates included. Blocks are
 *   held in memory and never written to disk.
 * - Every library symbol named in inline code must be exported.
 * - Every repository link must point to a file that exists; relative links are rejected,
 *   because npm does not resolve them reliably.
 */

import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import {
  createCompilerHost,
  NgtscProgram,
  readConfiguration,
  type CompilerHost,
} from '@angular/compiler-cli';
import ts from 'typescript';

const LIB_ROOT = resolve(import.meta.dirname, '..');
const REPO_ROOT = resolve(LIB_ROOT, '..', '..');
const README = join(LIB_ROOT, 'README.md');
const ENTRY_FILES = ['src/index.ts', 'src/forms/index.ts'].map((file) =>
  toPosix(join(LIB_ROOT, file)),
);

const REPO_LINK =
  /https:\/\/(?:github\.com\/DvirMon\/ng-table\/(?:blob|tree)|raw\.githubusercontent\.com\/DvirMon\/ng-table)\/main\/([^\s"')#?]+)/g;
const LINK_TARGET = /\]\(([^)\s]+)\)|(?:href|src)="([^"]+)"/g;
// The library's own naming patterns. Anything else in inline code is not checked.
const LIBRARY_SYMBOL = /\b(?:with[A-Z]\w*|create[A-Z]\w*|NgTable\w+)\b/g;

interface Fence {
  lang: string;
  code: string;
  /** 0-based README line of the first code line. */
  line: number;
}

function toPosix(path: string): string {
  return path.replace(/\\/g, '/');
}

function lineOf(text: string, offset: number): number {
  return text.slice(0, offset).split('\n').length;
}

function readFences(text: string): Fence[] {
  const pattern = /^([ \t]*)```(\w*)[^\n]*\n([\s\S]*?)^\1```[ \t]*$/gm;
  return [...text.matchAll(pattern)].map((match) => ({
    lang: match[2],
    code: match[3],
    line: lineOf(text, match.index),
  }));
}

// Same length and line count as the input, so offsets still map to README lines.
function blankOut(text: string, pattern: RegExp): string {
  return text.replace(pattern, (match) => match.replace(/[^\n]/g, ' '));
}

function withVirtualFiles(host: CompilerHost, files: ReadonlyMap<string, string>): CompilerHost {
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => files.has(toPosix(file)) || fileExists.call(host, file);
  host.readFile = (file) => files.get(toPosix(file)) ?? readFile.call(host, file);
  host.getSourceFile = (file, languageVersion, ...rest) => {
    const text = files.get(toPosix(file));
    return text === undefined
      ? getSourceFile.call(host, file, languageVersion, ...rest)
      : ts.createSourceFile(file, text, languageVersion, true);
  };
  return host;
}

function describe(diagnostic: ts.Diagnostic, files: ReadonlyMap<string, string>): string {
  const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n  ');
  if (!diagnostic.file || diagnostic.start === undefined) {
    return message;
  }
  const { line } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
  const name = toPosix(diagnostic.file.fileName);
  const shown = files.has(name) ? 'README.md' : toPosix(relative(REPO_ROOT, name));
  return `${shown}:${line + 1} ${message}`;
}

function checkCode(blocks: readonly Fence[]): { errors: string[]; exported: Set<string> } {
  // Leading blank lines keep a block's line numbers equal to the README's.
  const files = new Map(
    blocks.map((block, index) => [
      toPosix(join(LIB_ROOT, `readme-block-${index}.ts`)),
      '\n'.repeat(block.line) + block.code,
    ]),
  );
  const config = readConfiguration(join(LIB_ROOT, 'tsconfig.examples.json'));
  const host = withVirtualFiles(createCompilerHost({ options: config.options }), files);
  const program = new NgtscProgram([...files.keys(), ...ENTRY_FILES], config.options, host);
  const tsProgram = program.getTsProgram();

  const diagnostics = [
    ...config.errors,
    ...program.getTsOptionDiagnostics(),
    ...program.getNgOptionDiagnostics(),
    ...program.getTsSyntacticDiagnostics(),
    ...program.getTsSemanticDiagnostics(),
    ...program.getNgStructuralDiagnostics(),
    ...program.getNgSemanticDiagnostics(),
  ].filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error);

  const checker = tsProgram.getTypeChecker();
  const exported = new Set<string>();
  for (const entry of ENTRY_FILES) {
    const source = tsProgram.getSourceFile(entry);
    const symbol = source && checker.getSymbolAtLocation(source);
    if (!symbol) {
      throw new Error(`Entry point was not loaded: ${entry}`);
    }
    checker.getExportsOfModule(symbol).forEach(({ name }) => exported.add(name));
  }
  return { errors: diagnostics.map((diagnostic) => describe(diagnostic, files)), exported };
}

function checkInlineSymbols(text: string, exported: ReadonlySet<string>): string[] {
  const prose = blankOut(text, /^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$/gm);
  return [...prose.matchAll(/`[^`\n]+`/g)].flatMap((span) =>
    [...span[0].matchAll(LIBRARY_SYMBOL)]
      .filter(([name]) => !exported.has(name))
      .map(
        ([name]) =>
          `README.md:${lineOf(text, span.index)} unknown ng-signal-table symbol "${name}"`,
      ),
  );
}

function checkLinks(text: string): string[] {
  const visible = blankOut(
    blankOut(text, /<!--[\s\S]*?-->/g),
    /^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$/gm,
  );
  const relativeLinks = [...visible.matchAll(LINK_TARGET)]
    .filter((match) => !/^(?:https:|#)/.test(match[1] ?? match[2]))
    .map(
      (match) =>
        `README.md:${lineOf(text, match.index)} link is not absolute: ${match[1] ?? match[2]}`,
    );
  const missingFiles = [...visible.matchAll(REPO_LINK)]
    .filter((match) => !existsSync(join(REPO_ROOT, match[1])))
    .map(
      (match) => `README.md:${lineOf(text, match.index)} linked file does not exist: ${match[1]}`,
    );
  return [...relativeLinks, ...missingFiles];
}

const readme = readFileSync(README, 'utf8').replace(/\r\n/g, '\n');
const blocks = readFences(readme).filter(({ lang }) => lang === 'ts' || lang === 'typescript');
if (blocks.length === 0) {
  throw new Error('No TypeScript blocks found in README.md');
}

const { errors, exported } = checkCode(blocks);
errors.push(...checkInlineSymbols(readme, exported), ...checkLinks(readme));

if (errors.length > 0) {
  console.error(`check-readme: ${errors.length} problem(s)`);
  errors.forEach((error) => console.error(`  - ${error}`));
  process.exit(1);
}
console.log(`check-readme: ok (${blocks.length} TypeScript blocks compiled, templates included)`);
