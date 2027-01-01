/**
 * Type-checks the `@example` blocks of the library source. Used by
 * `generate-catalog.ts --examples`.
 *
 * Each TypeScript example becomes a virtual module next to the library, held in memory and
 * never written to disk, with imports and a small set of fixtures prepended. An example that
 * cannot be completed that way is reported as a skipped fragment with the reason.
 */

import { join } from 'node:path';
import ts from 'typescript';
import { parseDocBlock, splitFence } from './doc-block.ts';

export interface ExampleReport {
  checked: string[];
  skipped: { location: string; reason: string }[];
  failed: { location: string; errors: string[] }[];
}

interface Example {
  location: string;
  lang: string;
  code: string;
}

const ANGULAR_CORE = ['computed', 'effect', 'inject', 'signal', 'Injector'];

// Row fields a fixture `Person` gets only when the example mentions them.
const FIELDS: Record<string, string> = {
  salary: 'number',
  amount: 'number',
  qty: 'number',
  total: 'number',
  balance: 'number',
  region: 'string',
  parentId: 'string | null',
  deletedAt: 'Date | null',
};

// Only declared when the example uses the name without declaring it.
function fixturesFor(code: string): Record<string, { code: string; needs: string[] }> {
  const fields = Object.keys(FIELDS).filter((name) => new RegExp(`\\b${name}\\b`).test(code));
  const typed = ['id: string', 'name: string', ...fields.map((f) => `${f}: ${FIELDS[f]}`)];
  const columns = ['id', 'name', ...fields].map((f) => `col('${f}')`);
  return {
    Person: { code: `interface Person { ${typed.join('; ')} }`, needs: [] },
    Row: { code: 'type Row = Person;', needs: ['Person'] },
    people: { code: 'declare const people: Person[];', needs: ['Person'] },
    data: { code: 'const data = signal<Person[]>([]);', needs: ['Person', 'signal'] },
    columns: {
      code: `const columns = createColumns(data, (col) => [${columns.join(', ')}]);`,
      needs: ['data', 'createColumns'],
    },
    table: {
      code: `const table = createTable(data, { trackBy: 'id', columns }, withRowEdit(),
        withTree({ parentId: (row) => null }));`,
      needs: ['data', 'columns', 'createTable', 'withRowEdit', 'withTree'],
    },
    save: { code: 'declare function save(...args: unknown[]): void;', needs: [] },
    showSalary: { code: 'declare function showSalary(): boolean;', needs: [] },
    dedupeRows: { code: 'declare function dedupeRows<T>(rows: T[]): T[];', needs: [] },
  };
}

function collectExamples(files: readonly ts.SourceFile[], toHref: (file: string) => string) {
  const examples: Example[] = [];
  const seen = new Set<ts.JSDoc>();

  for (const file of files) {
    const visit = (node: ts.Node): void => {
      for (const block of ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc)) {
        if (seen.has(block) || block.getSourceFile() !== file) {
          continue;
        }
        seen.add(block);
        for (const tag of parseDocBlock(block).tags.filter((t) => t.name === 'example')) {
          const position = block.getStart(file) + tag.offset;
          const line = file.getLineAndCharacterOfPosition(position).line + 1;
          examples.push({ location: `${toHref(file.fileName)}:${line}`, ...splitFence(tag.text) });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }

  return examples.sort((a, b) => a.location.localeCompare(b.location, 'en', { numeric: true }));
}

function identifiers(source: ts.SourceFile): { used: Set<string>; declared: Set<string> } {
  const used = new Set<string>();
  const declared = new Set<string>();
  const visit = (node: ts.Node): void => {
    if (ts.isIdentifier(node)) {
      const parent = node.parent;
      const isMemberName =
        (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
        (ts.isPropertyAssignment(parent) && parent.name === node);
      if (!isMemberName) {
        used.add(node.text);
      }
      if (
        (ts.isVariableDeclaration(parent) ||
          ts.isPropertyDeclaration(parent) ||
          ts.isInterfaceDeclaration(parent) ||
          ts.isTypeAliasDeclaration(parent)) &&
        parent.name === node
      ) {
        declared.add(node.text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return { used, declared };
}

// Completes a snippet into a compilable module. `exports` maps an export name to its module.
function toModule(code: string, exports: ReadonlyMap<string, string>): string {
  let body = code;
  const source = ts.createSourceFile('snippet.ts', code, ts.ScriptTarget.Latest, true);

  if (/^\s*(protected|private|public|readonly)\s/.test(code)) {
    body = `export class Host {\n${code}\n}`;
  } else {
    // A bare `withX(...)` call gets the table that supplies its row type. Back to front, so
    // earlier positions stay valid.
    for (const statement of [...source.statements].reverse()) {
      if (
        ts.isExpressionStatement(statement) &&
        ts.isCallExpression(statement.expression) &&
        /^(with[A-Z]\w*|composeFeatures)$/.test(statement.expression.expression.getText(source))
      ) {
        const call = statement.expression.getText(source);
        body =
          body.slice(0, statement.getStart(source)) +
          `createTable(data, { trackBy: 'id', columns }, ${call});` +
          body.slice(statement.end);
      }
    }
  }

  const parsed = ts.createSourceFile('body.ts', body, ts.ScriptTarget.Latest, true);
  const { used, declared } = identifiers(parsed);
  const wanted = new Set<string>();
  const fixtures: string[] = [];
  const available = fixturesFor(code);
  const addFixture = (name: string): void => {
    const fixture = available[name];
    if (!fixture) {
      wanted.add(name);
      return;
    }
    if (declared.has(name) || fixtures.includes(fixture.code)) {
      return;
    }
    fixture.needs.forEach(addFixture);
    fixtures.push(fixture.code);
  };
  // `this.data` inside a class snippet reads a member, not the fixture.
  used.forEach(addFixture);

  const imports = new Map<string, string[]>();
  for (const name of [...wanted].sort()) {
    const from = ANGULAR_CORE.includes(name) ? '@angular/core' : exports.get(name);
    if (from && !declared.has(name)) {
      imports.set(from, [...(imports.get(from) ?? []), name]);
    }
  }

  return [
    ...[...imports].map(([from, names]) => `import { ${names.join(', ')} } from '${from}';`),
    ...fixtures,
    body,
    'export {};',
    '',
  ].join('\n');
}

function message(diagnostic: ts.Diagnostic): string {
  return ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ');
}

export function checkExamples(options: {
  sourceFiles: readonly ts.SourceFile[];
  compilerOptions: ts.CompilerOptions;
  virtualDir: string;
  exports: ReadonlyMap<string, string>;
  toHref: (file: string) => string;
}): ExampleReport {
  const report: ExampleReport = { checked: [], skipped: [], failed: [] };
  const modules = new Map<string, { location: string; text: string }>();

  collectExamples(options.sourceFiles, options.toHref).forEach((example, index) => {
    if (example.lang !== 'ts' && example.lang !== 'typescript') {
      report.skipped.push({
        location: example.location,
        reason: `${example.lang} template, needs a host component`,
      });
      return;
    }
    const path = join(options.virtualDir, `example-${index}.ts`).replace(/\\/g, '/');
    modules.set(path, {
      location: example.location,
      text: toModule(example.code, options.exports),
    });
  });

  const host = ts.createCompilerHost(options.compilerOptions, true);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => modules.has(file) || fileExists(file);
  host.readFile = (file) => modules.get(file)?.text ?? readFile(file);
  host.getSourceFile = (file, languageVersion, ...args) => {
    const virtual = modules.get(file);
    return virtual
      ? ts.createSourceFile(file, virtual.text, languageVersion, true)
      : getSourceFile(file, languageVersion, ...args);
  };

  const program = ts.createProgram([...modules.keys()], options.compilerOptions, host);

  for (const [path, { location }] of modules) {
    const source = program.getSourceFile(path);
    if (!source) {
      throw new Error(`Example module was not loaded: ${location}`);
    }
    const syntax = program.getSyntacticDiagnostics(source);
    if (syntax.length > 0) {
      report.skipped.push({ location, reason: `not standalone TypeScript: ${message(syntax[0])}` });
      continue;
    }
    const diagnostics = program.getSemanticDiagnostics(source);
    // "Cannot find name" only: the snippet relies on code it does not show.
    const missing = diagnostics.filter((d) => [2304, 2552, 18004].includes(d.code));
    if (diagnostics.length === 0) {
      report.checked.push(location);
    } else if (missing.length === diagnostics.length) {
      report.skipped.push({ location, reason: [...new Set(missing.map(message))].join('; ') });
    } else {
      report.failed.push({ location, errors: diagnostics.map(message) });
    }
  }

  return report;
}
