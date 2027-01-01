import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseCatalog, parsePage } from './content.parse.ts';
import type {
  ContentResult,
  ContentSource,
  ContentStore,
  DocPage,
  ExampleFile,
} from './content.types.ts';

export const MAX_FILE_BYTES = 1024 * 1024;

const LIBRARY = 'ng-signal-table';
const EXAMPLE_SUFFIX = '.example.ts';
// `src/` and `dist/` both sit one level below the package root.
const PACKAGE_ROOT = resolve(import.meta.dirname, '..');

export interface LoadOptions {
  /** Directory of the consumer project. */
  cwd: string;
  /** Fallback docs folders, first existing one wins. Overridable for tests. */
  bundledRoots?: string[];
  log?: (message: string) => void;
}

export function loadContent(options: LoadOptions): ContentResult {
  const log =
    options.log ?? ((message: string) => console.error(`[ng-signal-table-mcp] ${message}`));
  let fallbackReason = `${LIBRARY} is not installed in the project`;

  try {
    const installed = findInstalledPackage(options.cwd);
    if (installed) {
      const docs = join(installed, 'docs');
      const version = readVersion(join(installed, 'package.json'));
      fallbackReason = `installed ${LIBRARY} ${version} has no usable docs/ folder`;
      if (existsSync(docs)) {
        return { ok: true, content: readStore(docs, installed, 'installed', log, version) };
      }
      log(`${fallbackReason}; using the bundled copy`);
    }
  } catch (error) {
    fallbackReason = `the installed ${LIBRARY} docs could not be read`;
    log(`${fallbackReason}: ${messageOf(error)}; using the bundled copy`);
  }

  // The second root serves a run from the repository, where nothing was copied yet.
  const roots = options.bundledRoots ?? [
    join(PACKAGE_ROOT, 'content'),
    resolve(PACKAGE_ROOT, '..', 'table', 'guide'),
  ];
  const root = roots.find((candidate) => existsSync(candidate));
  if (!root) {
    const error = `No documentation found: ${fallbackReason}, and the bundled copy is missing.`;
    log(error);
    return { ok: false, error };
  }

  try {
    return {
      ok: true,
      content: { ...readStore(root, root, 'bundled', log), fallbackReason },
    };
  } catch (error) {
    const message = `The bundled documentation is malformed: ${messageOf(error)}`;
    log(message);
    return { ok: false, error: message };
  }
}

function findInstalledPackage(cwd: string): string | null {
  const from = resolve(cwd);
  try {
    return dirname(createRequire(join(from, 'noop.js')).resolve(`${LIBRARY}/package.json`));
  } catch {
    // An `exports` map without "./package.json" blocks `resolve`; look on disk instead.
    for (let dir = from; ; dir = dirname(dir)) {
      const candidate = join(dir, 'node_modules', LIBRARY);
      if (existsSync(join(candidate, 'package.json'))) return candidate;
      if (dirname(dir) === dir) return null;
    }
  }
}

function readVersion(packageJson: string): string {
  const { version } = JSON.parse(readFileSync(packageJson, 'utf8')) as { version?: unknown };
  if (typeof version !== 'string') throw new Error('package.json has no version');
  return version;
}

/**
 * Reads every file once, from directory listings only. Nothing a tool receives later is
 * ever turned into a path.
 */
function readStore(
  docsRoot: string,
  boundary: string,
  source: ContentSource,
  log: (message: string) => void,
  version?: string,
): ContentStore {
  // A docs/ folder that links outside its own package is rejected as a whole.
  const root = assertInside(realpathSync(boundary), docsRoot);
  const read = (file: string): string => {
    const real = assertInside(root, file);
    if (statSync(real).size > MAX_FILE_BYTES) throw new Error(`${file} is larger than 1 MB`);
    return readFileSync(real, 'utf8');
  };
  const list = (dir: string, suffix: string): string[] =>
    readdirSync(dir)
      .filter((name) => name.endsWith(suffix))
      .sort();

  const examples = new Map<string, ExampleFile>();
  const exampleDir = join(root, 'examples');
  if (existsSync(exampleDir)) {
    assertInside(root, exampleDir);
    for (const fileName of list(exampleDir, EXAMPLE_SUFFIX)) {
      const topic = fileName.slice(0, -EXAMPLE_SUFFIX.length);
      try {
        examples.set(topic, { topic, fileName, code: read(join(exampleDir, fileName)) });
      } catch (error) {
        log(`skipped example ${fileName}: ${messageOf(error)}`);
      }
    }
  }

  const pages = new Map<string, DocPage>();
  for (const fileName of list(root, '.md')) {
    try {
      const { page, examplePath } = parsePage(read(join(root, fileName)), fileName);
      const example =
        [...examples.values()].find((file) => examplePath === `examples/${file.fileName}`)?.topic ??
        null;
      if (examplePath && !example) log(`${fileName}: unknown example "${examplePath}"`);
      pages.set(page.id, { ...page, example });
    } catch (error) {
      log(`skipped page ${fileName}: ${messageOf(error)}`);
    }
  }
  if (pages.size === 0) throw new Error('no readable guide pages');

  const catalog = parseCatalog(read(join(root, 'api.json')));

  return {
    version: version ?? catalog.version,
    source,
    pages,
    examples,
    symbols: new Map(catalog.symbols.map((symbol) => [symbol.name, symbol])),
  };
}

function assertInside(root: string, path: string): string {
  const real = realpathSync(path);
  const rel = relative(root, real);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw new Error(`${path} resolves outside the documentation root`);
  }
  return real;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
