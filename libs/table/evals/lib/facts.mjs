// Turns a solution's source files into the facts that graders check.
import { createRequire } from 'node:module';

const ts = createRequire(import.meta.url)('typescript');

const TAG = /<([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const ATTRIBUTE = /([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;

function parseElements(template) {
  return [...template.matchAll(TAG)].map(([, tag, body]) => {
    const attributes = new Map();
    for (const [, raw, double, single] of body.matchAll(ATTRIBUTE)) {
      attributes.set(raw.replace(/^[[(*]+|[\])]+$/g, ''), double ?? single ?? '');
    }
    return { tag, attributes };
  });
}

const calleeName = (call) => {
  const callee = call.expression;
  if (ts.isIdentifier(callee)) return callee.text;
  return ts.isPropertyAccessExpression(callee) ? callee.name.text : '';
};

/** True when `node` sits in a branch that only runs after a failure. */
function isInFailureBranch(node, failureMethods) {
  for (let child = node, parent = node.parent; parent; child = parent, parent = parent.parent) {
    if (ts.isCatchClause(parent)) return true;
    if (
      (ts.isPropertyAssignment(parent) || ts.isMethodDeclaration(parent)) &&
      parent.name.getText() === 'error'
    ) {
      return true;
    }
    if (ts.isCallExpression(parent)) {
      const name = calleeName(parent);
      if (name === 'catchError' || name === 'catch') return true;
      if ((name === 'subscribe' || name === 'then') && parent.arguments[1] === child) return true;
    }
    if (ts.isMethodDeclaration(parent) && failureMethods.has(parent.name.getText())) return true;
  }
  return false;
}

/** @param {{ path: string, text: string }[]} files */
export function collectFacts(files) {
  const imports = [];
  const calls = [];
  const classImports = new Set();
  const exportedClasses = new Set();
  const inlineTemplates = [];
  const code = [];
  const printer = ts.createPrinter({ removeComments: true });

  for (const file of files.filter((f) => f.path.endsWith('.ts'))) {
    const source = ts.createSourceFile(file.path, file.text, ts.ScriptTarget.Latest, true);
    code.push(printer.printFile(source));

    const visit = (node) => {
      if (ts.isImportDeclaration(node)) {
        const from = node.moduleSpecifier.text;
        const named = node.importClause?.namedBindings;
        imports.push({ from, name: '*' });
        if (named && ts.isNamedImports(named)) {
          named.elements.forEach((e) => imports.push({ from, name: e.name.text }));
        }
      }
      if (ts.isCallExpression(node)) calls.push({ name: calleeName(node), node });
      if (ts.isPropertyAssignment(node) && node.name.getText() === 'imports') {
        if (ts.isArrayLiteralExpression(node.initializer)) {
          node.initializer.elements.forEach((e) => classImports.add(e.getText()));
        }
      }
      if (ts.isPropertyAssignment(node) && node.name.getText() === 'template') {
        const value = node.initializer;
        if (ts.isStringLiteralLike(value)) inlineTemplates.push(value.text);
        else inlineTemplates.push(value.getText());
      }
      if (
        ts.isClassDeclaration(node) &&
        node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
      ) {
        exportedClasses.add(node.name?.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }

  // A method called from a failure branch is part of that branch.
  const failureMethods = new Set();
  let size = -1;
  while (size !== failureMethods.size) {
    size = failureMethods.size;
    calls
      .filter((c) => c.node.expression.getText().startsWith('this.'))
      .filter((c) => isInFailureBranch(c.node, failureMethods))
      .forEach((c) => failureMethods.add(c.name));
  }
  calls.forEach((c) => (c.inFailure = isInFailureBranch(c.node, failureMethods)));

  const htmlTemplates = files.filter((f) => f.path.endsWith('.html')).map((f) => f.text);
  const template = [...inlineTemplates, ...htmlTemplates]
    .join('\n')
    .replace(/<!--[\s\S]*?-->/g, '');

  const callsTo = (...names) => calls.filter((c) => names.includes(c.name));
  return {
    imports,
    classImports,
    exportedClasses,
    template,
    elements: parseElements(template),
    code: code.join('\n'),
    /** TypeScript and template together, comments removed. */
    all: `${code.join('\n')}\n${template}`,
    callsTo,
    /** Called in TypeScript or in a template expression. */
    uses: (...names) =>
      callsTo(...names).length > 0 ||
      names.some((name) => new RegExp(`\\b${name}\\s*\\(`).test(template)),
    has: (attribute) => parseElements(template).some((e) => e.attributes.has(attribute)),
  };
}
