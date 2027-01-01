/**
 * Generates the machine-readable API catalog of `ng-signal-table` — `libs/table/guide/api.json` —
 * from the two public barrels, resolved with the TypeScript compiler.
 *
 * Run: `npm run table:catalog` (`-- --dry-run` prints, `-- --check` fails on drift,
 * `-- --examples` also type-checks every `@example`).
 * Every run prints a coverage report.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { format, resolveConfig } from 'prettier';
import ts from 'typescript';
import { FEATURE_RELATIONS, GENERAL_SIGNATURES } from './catalog-relations.ts';
import { checkExamples } from './check-catalog-examples.ts';
import { parseDocBlock, splitFence } from './doc-block.ts';

const LIB_ROOT = resolve(import.meta.dirname, '..');
const REPO_ROOT = resolve(LIB_ROOT, '..', '..');
const SOURCE_ROOT = join(LIB_ROOT, 'src');
const OUTPUT_FILE = join(LIB_ROOT, 'guide', 'api.json');
const SCHEMA_VERSION = 1;
const PACKAGE_NAME = 'ng-signal-table';

const ENTRIES = [
  { importPath: PACKAGE_NAME, file: join(SOURCE_ROOT, 'index.ts') },
  { importPath: `${PACKAGE_NAME}/forms`, file: join(SOURCE_ROOT, 'forms', 'index.ts') },
];

type Kind = 'function' | 'directive' | 'token' | 'type' | 'interface' | 'const';

interface Doc {
  summary: string;
  remarks?: string;
  deprecated?: string;
  params: Map<string, string>;
  returns?: string;
  throws: string[];
  examples: { lang: string; code: string }[];
}

interface Member {
  name: string;
  type: string;
  optional: boolean;
  doc: string;
}

interface Input {
  name: string;
  type: string;
  required: boolean;
  doc: string;
}

interface Entry {
  name: string;
  kind: Kind;
  area: string;
  importPath: string;
  signature: string;
  summary: string;
  remarks?: string;
  deprecated?: string;
  params?: { name: string; type: string; optional: boolean; doc: string }[];
  returns?: string;
  throws?: string[];
  examples?: Doc['examples'];
  selector?: string;
  exportAs?: string;
  inputs?: Input[];
  outputs?: { name: string; type: string; doc: string }[];
  members?: Member[];
  related?: string[];
}

interface Catalog {
  schemaVersion: number;
  package: string;
  version: string;
  symbols: Entry[];
}

const LIFECYCLE_HOOK = /^ng(OnInit|OnChanges|OnDestroy|DoCheck|After\w+)$/;
const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed });
const TYPE_FLAGS =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

function toHref(file: string): string {
  return relative(REPO_ROOT, file).replace(/\\/g, '/');
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// --- Doc comments ---------------------------------------------------------------------------

// Drops pointers to maintainer material, which does not ship: first the parenthetical that
// holds one, then any sentence that still does.
function sanitize(text: string): string {
  const internal = /ADR[- ]?\d+|docs\/|\.md\b|#\d{2,}/;
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\{@link(?:code|plain)?\s+([^}|\s]+)(?:\s*\|?\s*([^}]*))?\}/g, (_, target, label) =>
      label?.trim() ? label.trim() : `\`${target}\``,
    )
    .split(/\n{2,}/)
    .map((paragraph) => {
      if (!internal.test(paragraph)) {
        return paragraph;
      }
      return paragraph
        .replace(/\s*\([^()]*\)/g, (group) => (internal.test(group) ? '' : group))
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => !internal.test(sentence))
        .join(' ');
    })
    .filter((paragraph) => paragraph.trim() !== '')
    .join('\n\n')
    .trim();
}

// The doc block of the first declaration that has one (overloads document only the first).
function readDoc(declarations: readonly ts.Declaration[]): Doc {
  const doc: Doc = { summary: '', params: new Map(), throws: [], examples: [] };
  const block = declarations
    .map((node) => ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc).at(-1))
    .find((found) => found !== undefined);
  if (!block) {
    return doc;
  }

  const { description, tags } = parseDocBlock(block);
  doc.summary = sanitize(description);
  for (const { name, text } of tags) {
    if (name === 'example') {
      doc.examples.push(splitFence(text));
    } else if (name === 'param') {
      const [, param = '', about = ''] =
        /^(?:\{[^}]*\}\s*)?(\S+)\s*-?\s*([\s\S]*)$/.exec(text) ?? [];
      doc.params.set(param, sanitize(about));
    } else if (name === 'returns' || name === 'return') {
      doc.returns = sanitize(text);
    } else if (name === 'throws') {
      doc.throws.push(sanitize(text));
    } else if (name === 'remarks') {
      doc.remarks = sanitize(text);
    } else if (name === 'deprecated') {
      doc.deprecated = sanitize(text) || 'Deprecated.';
    }
  }
  return doc;
}

// --- Types and signatures -------------------------------------------------------------------

function print(node: ts.Node): string {
  return printer.printNode(ts.EmitHint.Unspecified, node, node.getSourceFile());
}

function typeText(checker: ts.TypeChecker, type: ts.Type, at: ts.Node): string {
  return checker.typeToString(type, at, TYPE_FLAGS).replace(/import\("[^"]*"\)\./g, '');
}

function declaredType(checker: ts.TypeChecker, node: ts.Node & { type?: ts.TypeNode }): string {
  return node.type ? print(node.type) : typeText(checker, checker.getTypeAtLocation(node), node);
}

function typeParameterText(node: { typeParameters?: ts.NodeArray<ts.TypeParameterDeclaration> }) {
  return node.typeParameters ? `<${node.typeParameters.map(print).join(', ')}>` : '';
}

function parameterText(checker: ts.TypeChecker, parameter: ts.ParameterDeclaration): string {
  const rest = parameter.dotDotDotToken ? '...' : '';
  const optional = parameter.questionToken || parameter.initializer ? '?' : '';
  return `${rest}${print(parameter.name)}${optional}: ${declaredType(checker, parameter)}`;
}

function signatureText(
  checker: ts.TypeChecker,
  name: string,
  node: ts.SignatureDeclaration,
): string {
  const signature = checker.getSignatureFromDeclaration(node);
  const returns = node.type
    ? print(node.type)
    : signature
      ? typeText(checker, checker.getReturnTypeOfSignature(signature), node)
      : 'unknown';
  const parameters = node.parameters.map((parameter) => parameterText(checker, parameter));
  return `${name}${typeParameterText(node)}(${parameters.join(', ')}): ${returns}`;
}

// The declarations a caller sees: the overloads when there are any, else the single body.
function callDeclarations(declarations: readonly ts.Declaration[]): ts.SignatureDeclaration[] {
  const functions = declarations.filter(ts.isFunctionDeclaration);
  if (functions.length > 0) {
    const overloads = functions.filter((node) => !node.body);
    return overloads.length > 0 ? overloads : functions;
  }
  return declarations.flatMap((node) => {
    if (!ts.isVariableDeclaration(node) || !node.initializer) {
      return [];
    }
    let value: ts.Expression = node.initializer;
    while (ts.isParenthesizedExpression(value) || ts.isAsExpression(value)) {
      value = value.expression;
    }
    return ts.isArrowFunction(value) || ts.isFunctionExpression(value) ? [value] : [];
  });
}

function isInSource(node: ts.Node): boolean {
  return resolve(node.getSourceFile().fileName).startsWith(SOURCE_ROOT);
}

function isHidden(node: ts.Declaration): boolean {
  return Boolean(
    ts.getCombinedModifierFlags(node) &
    (ts.ModifierFlags.Private | ts.ModifierFlags.Protected | ts.ModifierFlags.Static),
  );
}

function membersOf(checker: ts.TypeChecker, type: ts.Type, at: ts.Node): Member[] {
  return type.getProperties().flatMap((property) => {
    const node = property.declarations?.[0];
    // `__@` names are unique-symbol brands.
    if (!node || !isInSource(node) || property.name.startsWith('__') || isHidden(node)) {
      return [];
    }
    let text: string;
    if (ts.isPropertySignature(node) && node.type) {
      text = print(node.type);
    } else if (ts.isMethodSignature(node)) {
      text = signatureText(checker, '', node);
    } else {
      text = typeText(checker, checker.getTypeOfSymbolAtLocation(property, at), at);
    }
    return [
      {
        name: property.name,
        type: text,
        optional: Boolean(property.flags & ts.SymbolFlags.Optional),
        doc: readDoc(property.declarations ?? []).summary,
      },
    ];
  });
}

// --- Directives -----------------------------------------------------------------------------

function directiveMetadata(node: ts.ClassDeclaration): Record<string, string> | undefined {
  for (const decorator of ts.getDecorators(node) ?? []) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call) || !/^(Directive|Component)$/.test(call.expression.getText())) {
      continue;
    }
    const [options] = call.arguments;
    const metadata: Record<string, string> = {};
    if (options && ts.isObjectLiteralExpression(options)) {
      for (const property of options.properties) {
        if (ts.isPropertyAssignment(property) && ts.isStringLiteralLike(property.initializer)) {
          metadata[property.name.getText()] = property.initializer.text;
        }
      }
    }
    return metadata;
  }
  return undefined;
}

function aliasOf(options: ts.Expression | undefined): string | undefined {
  if (!options || !ts.isObjectLiteralExpression(options)) {
    return undefined;
  }
  for (const property of options.properties) {
    if (
      ts.isPropertyAssignment(property) &&
      property.name.getText() === 'alias' &&
      ts.isStringLiteralLike(property.initializer)
    ) {
      return property.initializer.text;
    }
  }
  return undefined;
}

function describeDirective(
  checker: ts.TypeChecker,
  node: ts.ClassDeclaration,
): Pick<Entry, 'inputs' | 'outputs' | 'members'> {
  const inputs: Input[] = [];
  const outputs: NonNullable<Entry['outputs']> = [];
  const members: Member[] = [];

  for (const member of node.members) {
    if (!member.name || ts.isPrivateIdentifier(member.name) || isHidden(member)) {
      continue;
    }
    const name = member.name.getText();
    if (ts.isConstructorDeclaration(member) || LIFECYCLE_HOOK.test(name) || name.startsWith('[')) {
      continue;
    }
    const doc = readDoc([member]).summary;
    const call =
      ts.isPropertyDeclaration(member) &&
      member.initializer &&
      ts.isCallExpression(member.initializer)
        ? member.initializer
        : undefined;
    const factory = call?.expression.getText();

    if (call && factory && /^(input|model)(\.required)?$/.test(factory)) {
      const required = factory.endsWith('.required');
      // `input(default, options)`, `input.required(options)`.
      const publicName = aliasOf(call.arguments[required ? 0 : 1]) ?? name;
      const signal = checker.getTypeAtLocation(member) as ts.TypeReference;
      const [read, write] = checker.getTypeArguments(signal);
      const value = write ?? read;
      inputs.push({
        name: publicName,
        type: value ? typeText(checker, value, member) : 'unknown',
        required,
        doc,
      });
      if (factory.startsWith('model')) {
        outputs.push({ name: `${publicName}Change`, type: inputs.at(-1)!.type, doc });
      }
    } else if (call && factory && /^(output|outputFromObservable)$/.test(factory)) {
      const type = call.typeArguments?.map(print).join(', ') ?? 'void';
      outputs.push({ name: aliasOf(call.arguments[0]) ?? name, type, doc });
    } else if (ts.isMethodDeclaration(member)) {
      members.push({ name, type: signatureText(checker, '', member), optional: false, doc });
    } else if (ts.isPropertyDeclaration(member) || ts.isGetAccessorDeclaration(member)) {
      const type = typeText(checker, checker.getTypeAtLocation(member), member);
      members.push({ name, type, optional: false, doc });
    }
  }

  return { inputs, outputs, members };
}

// --- Symbols --------------------------------------------------------------------------------

function areaOf(file: string): string {
  const path = relative(SOURCE_ROOT, file).replace(/\\/g, '/');
  if (path.startsWith('directives/')) return 'directive';
  if (path.startsWith('mutations/')) return 'mutation';
  if (path.startsWith('columns-schema/')) return 'column';
  if (path.startsWith('engine/') || path.startsWith('schema/')) return 'engine';
  if (/^api\/features\/with-[^/]+\/(rules|matchers|schema)\.ts$/.test(path)) return 'rule';
  if (/^api\/features\/(with-computed|compose-features)/.test(path)) return 'core';
  if (path.startsWith('api/features/')) return 'feature';
  return 'core';
}

interface ExportedSymbol {
  name: string;
  importPath: string;
  symbol: ts.Symbol;
  runtime: boolean;
}

function exportsOf(program: ts.Program): ExportedSymbol[] {
  const checker = program.getTypeChecker();

  return ENTRIES.flatMap(({ importPath, file }) => {
    const source = program.getSourceFile(file.replace(/\\/g, '/'));
    const module = source && checker.getSymbolAtLocation(source);
    if (!module) {
      throw new Error(`Cannot resolve the exports of ${toHref(file)}.`);
    }
    return checker.getExportsOfModule(module).map((exported) => {
      const symbol =
        exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const typeOnly = (exported.declarations ?? []).some(
        (node) => ts.isExportSpecifier(node) && ts.isTypeOnlyExportDeclaration(node),
      );
      return {
        name: exported.name,
        importPath,
        symbol,
        runtime: !typeOnly && Boolean(symbol.flags & ts.SymbolFlags.Value),
      };
    });
  });
}

function describe(checker: ts.TypeChecker, exported: ExportedSymbol): Entry {
  const { name, importPath, symbol, runtime } = exported;
  const declarations = symbol.declarations ?? [];
  const main =
    declarations.find((node) =>
      runtime
        ? ts.isVariableDeclaration(node) ||
          ts.isFunctionDeclaration(node) ||
          ts.isClassDeclaration(node)
        : ts.isInterfaceDeclaration(node) ||
          ts.isTypeAliasDeclaration(node) ||
          ts.isClassDeclaration(node),
    ) ?? declarations[0];
  if (!main) {
    throw new Error(`${name} has no declaration.`);
  }

  const doc = readDoc(declarations);
  const entry: Entry = {
    name,
    kind: 'const',
    area: areaOf(main.getSourceFile().fileName),
    importPath,
    signature: '',
    summary: doc.summary,
    remarks: doc.remarks,
    deprecated: doc.deprecated,
    returns: doc.returns,
    throws: doc.throws.length > 0 ? doc.throws : undefined,
    examples: doc.examples.length > 0 ? doc.examples : undefined,
  };

  const calls = callDeclarations(declarations);

  if (ts.isClassDeclaration(main)) {
    const metadata = directiveMetadata(main);
    entry.kind = metadata ? 'directive' : 'const';
    entry.signature = `class ${name}${typeParameterText(main)}`;
    entry.selector = metadata?.['selector'];
    entry.exportAs = metadata?.['exportAs'];
    Object.assign(entry, describeDirective(checker, main));
  } else if (ts.isInterfaceDeclaration(main)) {
    entry.kind = 'interface';
    entry.signature = declarations.filter(ts.isInterfaceDeclaration).map(print).join('\n');
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    entry.members = membersOf(checker, type, main);
  } else if (ts.isTypeAliasDeclaration(main)) {
    entry.kind = 'type';
    entry.signature = print(main);
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    if (!type.isUnion() && type.getCallSignatures().length === 0) {
      const members = membersOf(checker, type, main);
      entry.members = members.length > 0 ? members : undefined;
    }
  } else if (GENERAL_SIGNATURES[name]) {
    entry.kind = 'function';
    entry.signature = GENERAL_SIGNATURES[name];
  } else if (calls.length > 0) {
    entry.kind = 'function';
    entry.signature = calls.map((node) => signatureText(checker, name, node)).join('\n');
    // The overload with the most parameters documents every one of them.
    const widest = calls.reduce((a, b) => (b.parameters.length > a.parameters.length ? b : a));
    entry.params = widest.parameters.map((parameter) => ({
      name: print(parameter.name),
      type: declaredType(checker, parameter),
      optional: Boolean(
        parameter.questionToken || parameter.initializer || parameter.dotDotDotToken,
      ),
      doc: doc.params.get(parameter.name.getText()) ?? '',
    }));
  } else {
    const type = checker.getTypeOfSymbolAtLocation(symbol, main);
    const text = typeText(checker, type, main);
    const isToken = text.startsWith('InjectionToken<');
    entry.kind = isToken ? 'token' : type.getCallSignatures().length > 0 ? 'function' : 'const';
    entry.signature = `const ${name}: ${text}`;
  }

  return entry;
}

// --- Relations ------------------------------------------------------------------------------

// A feature lists its companions; each companion points back at its features.
function relate(entries: Entry[]): void {
  const byName = new Map(entries.map((entry) => [entry.name, entry]));
  const problems: string[] = [];

  for (const entry of entries) {
    if (/^with[A-Z]/.test(entry.name) && !FEATURE_RELATIONS[entry.name]) {
      problems.push(`${entry.name} is a feature with no entry in FEATURE_RELATIONS`);
    }
  }
  for (const name of Object.keys(GENERAL_SIGNATURES)) {
    if (!byName.has(name)) {
      problems.push(`GENERAL_SIGNATURES names ${name}, which is not exported`);
    }
  }

  const related = new Map<string, Set<string>>();
  const link = (from: string, to: string): void => {
    related.set(from, (related.get(from) ?? new Set()).add(to));
  };
  for (const [feature, companions] of Object.entries(FEATURE_RELATIONS)) {
    for (const name of [feature, ...companions]) {
      if (!byName.has(name)) {
        problems.push(`FEATURE_RELATIONS.${feature} names ${name}, which is not exported`);
      }
    }
    for (const companion of companions) {
      link(feature, companion);
      link(companion, feature);
    }
  }

  if (problems.length > 0) {
    throw new Error(`catalog-relations.ts is out of date:\n  ${problems.join('\n  ')}`);
  }
  for (const [name, names] of related) {
    byName.get(name)!.related = [...names].sort(compareText);
  }
}

// --- Output ---------------------------------------------------------------------------------

function readVersion(): string {
  const manifest = join(LIB_ROOT, 'package.json');
  if (!existsSync(manifest)) {
    return '0.0.0';
  }
  return (JSON.parse(readFileSync(manifest, 'utf8')) as { version?: string }).version ?? '0.0.0';
}

function compilerOptions(): ts.CompilerOptions {
  const configFile = join(LIB_ROOT, 'tsconfig.lib.json');
  const { config } = ts.readConfigFile(configFile, ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(
    config,
    ts.sys,
    LIB_ROOT,
    undefined,
    configFile,
  );
  return { ...options, noEmit: true, incremental: false, composite: false, skipLibCheck: true };
}

async function render(catalog: Catalog): Promise<string> {
  const json = JSON.stringify(catalog, null, 2);
  const leak = /ADR[- ]?\d|docs\/|[A-Za-z]:[\\/](?:Users|home)|node_modules/.exec(json);
  if (leak) {
    const around = json.slice(Math.max(0, leak.index - 200), leak.index + 100);
    throw new Error(`Internal reference or absolute path in the catalog:\n${around}`);
  }
  const options = await resolveConfig(OUTPUT_FILE);
  return format(json, { ...options, filepath: OUTPUT_FILE, parser: 'json', endOfLine: 'lf' });
}

function describeDrift(current: string, catalog: Catalog): string[] {
  let previous: Catalog;
  try {
    previous = JSON.parse(current) as Catalog;
  } catch {
    return ['api.json is not valid JSON'];
  }
  const drift = (['schemaVersion', 'package', 'version'] as const)
    .filter((field) => previous[field] !== catalog[field])
    .map((field) => `field ${field}: ${previous[field]} -> ${catalog[field]}`);

  const index = (symbols: Entry[] = []) =>
    new Map(symbols.map((entry) => [`${entry.importPath} ${entry.name}`, entry]));
  const before = index(previous.symbols);
  const after = index(JSON.parse(JSON.stringify(catalog.symbols)) as Entry[]);
  for (const [key, entry] of after) {
    const old = before.get(key);
    if (!old) {
      drift.push(`added: ${key}`);
      continue;
    }
    const fields = new Set([...Object.keys(old), ...Object.keys(entry)]) as Set<keyof Entry>;
    const changed = [...fields].filter(
      (field) => JSON.stringify(old[field]) !== JSON.stringify(entry[field]),
    );
    if (changed.length > 0) {
      drift.push(`changed: ${key} (${changed.join(', ')})`);
    }
  }
  for (const key of before.keys()) {
    if (!after.has(key)) {
      drift.push(`removed: ${key}`);
    }
  }
  return drift.length > 0 ? drift : ['same data, different formatting or order'];
}

function reportCoverage(entries: Entry[], runtime: ReadonlySet<string>): void {
  const values = entries.filter((entry) => runtime.has(`${entry.importPath} ${entry.name}`));
  const missing = values.filter((entry) => !entry.summary).map((entry) => entry.name);
  const kinds = new Map<string, number>();
  for (const entry of entries) {
    kinds.set(entry.kind, (kinds.get(entry.kind) ?? 0) + 1);
  }
  process.stdout.write(
    [
      `Symbols: ${entries.length} (${[...kinds].map(([k, n]) => `${k} ${n}`).join(', ')})`,
      `Runtime exports: ${values.length}; with summary ${values.length - missing.length}; ` +
        `with example ${values.filter((entry) => entry.examples).length}`,
      `Runtime exports missing a summary: ${missing.join(', ') || 'none'}`,
      '',
    ].join('\n'),
  );
}

function runExamples(program: ts.Program, exported: ExportedSymbol[]): void {
  const sourceFiles = program.getSourceFiles().filter((file) => isInSource(file));
  const report = checkExamples({
    sourceFiles,
    compilerOptions: program.getCompilerOptions(),
    virtualDir: join(LIB_ROOT, '__catalog_examples__'),
    exports: new Map(exported.map((item) => [item.name, item.importPath])),
    toHref,
  });
  process.stdout.write(
    `Examples: ${report.checked.length} type-checked, ${report.skipped.length} skipped, ` +
      `${report.failed.length} failed\n`,
  );
  for (const { location, reason } of report.skipped) {
    process.stdout.write(`  skipped ${location} — ${reason}\n`);
  }
  for (const { location, errors } of report.failed) {
    process.stderr.write(`  FAILED ${location}\n    ${errors.join('\n    ')}\n`);
    process.exitCode = 1;
  }
}

async function main(): Promise<void> {
  const isCheck = process.argv.includes('--check');
  const isDryRun = !isCheck && process.argv.includes('--dry-run');

  const program = ts.createProgram(
    ENTRIES.map((entry) => entry.file.replace(/\\/g, '/')),
    compilerOptions(),
  );
  const checker = program.getTypeChecker();
  const exported = exportsOf(program);
  const symbols = exported
    .map((item) => describe(checker, item))
    .sort((a, b) => compareText(a.importPath, b.importPath) || compareText(a.name, b.name));
  relate(symbols);

  const catalog: Catalog = {
    schemaVersion: SCHEMA_VERSION,
    package: PACKAGE_NAME,
    version: readVersion(),
    symbols,
  };
  const output = await render(catalog);
  const href = toHref(OUTPUT_FILE);

  if (isDryRun) {
    process.stdout.write(output);
    return;
  }

  reportCoverage(
    symbols,
    new Set(exported.filter((i) => i.runtime).map((i) => `${i.importPath} ${i.name}`)),
  );

  if (isCheck) {
    const current = existsSync(OUTPUT_FILE)
      ? readFileSync(OUTPUT_FILE, 'utf8').replace(/\r\n/g, '\n')
      : '';
    if (current === output) {
      process.stdout.write(`${href} is up to date.\n`);
    } else {
      const drift = describeDrift(current, catalog);
      process.stderr.write(`${href} is stale — run \`npm run table:catalog\`:\n`);
      process.stderr.write(`  ${drift.join('\n  ')}\n`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(OUTPUT_FILE, output, 'utf8');
    process.stdout.write(`Wrote ${href} (${Buffer.byteLength(output)} bytes).\n`);
  }

  if (process.argv.includes('--examples')) {
    runExamples(program, exported);
  }
}

await main();
