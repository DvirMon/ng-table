import { symlinkSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { loadContent, MAX_FILE_BYTES } from './content.loader.ts';
import { docsFiles, tempDir, writeFiles } from './content.testing.ts';

function consumer(files: Record<string, string>, version = '1.2.3'): string {
  const cwd = tempDir();
  const root = join(cwd, 'node_modules', 'ng-signal-table');
  writeFiles(root, { 'package.json': JSON.stringify({ name: 'ng-signal-table', version }) });
  writeFiles(join(root, 'docs'), files);
  return cwd;
}

function bundled(): string {
  const root = tempDir();
  writeFiles(root, docsFiles('0.0.1'));
  return root;
}

function load(cwd: string, bundledRoots = [bundled()]) {
  const log = vi.fn();
  return { result: loadContent({ cwd, bundledRoots, log }), log };
}

describe('loadContent', () => {
  it('reads the installed package and its version', () => {
    const { result } = load(consumer(docsFiles()));

    expect(result).toMatchObject({ ok: true, content: { source: 'installed', version: '1.2.3' } });
  });

  it('finds the package from a nested directory', () => {
    const cwd = consumer(docsFiles());
    writeFiles(cwd, { 'apps/web/keep': '' });

    const { result } = load(join(cwd, 'apps', 'web'));

    expect(result).toMatchObject({ ok: true, content: { source: 'installed' } });
  });

  it('uses the bundled copy when the package is not installed', () => {
    const { result } = load(tempDir());

    expect(result).toMatchObject({ ok: true, content: { source: 'bundled', version: '0.0.1' } });
  });

  it('falls back and logs when the installed catalog is malformed', () => {
    const { result, log } = load(consumer({ ...docsFiles(), 'api.json': '{' }));

    expect(result).toMatchObject({ ok: true, content: { source: 'bundled' } });
    expect(log).toHaveBeenCalled();
  });

  it('reports an error instead of throwing when nothing is readable', () => {
    const { result, log } = load(tempDir(), [join(tempDir(), 'absent')]);

    expect(result.ok).toBe(false);
    expect(log).toHaveBeenCalled();
  });

  it('ignores an example path that leaves the docs root', () => {
    const page = docsFiles()['sorting.md']!.replace('examples/sorting.example.ts', '../secret.ts');

    const { result } = load(consumer({ ...docsFiles(), 'sorting.md': page }));

    expect(result.ok && result.content.pages.get('sorting')?.example).toBeNull();
  });

  it('rejects a linked folder that resolves outside the docs root', () => {
    const outside = tempDir();
    writeFiles(outside, { 'secret.example.ts': 'secret' });
    const { 'examples/sorting.example.ts': _removed, ...files } = docsFiles();
    const cwd = consumer(files);
    // A junction needs no elevated rights on Windows; other systems ignore the type.
    symlinkSync(
      outside,
      join(cwd, 'node_modules', 'ng-signal-table', 'docs', 'examples'),
      'junction',
    );

    const { result } = load(cwd);

    expect(result).toMatchObject({ ok: true, content: { source: 'bundled' } });
    expect(result.ok && result.content.examples.has('secret')).toBe(false);
  });

  it('rejects a file over the size limit', () => {
    const files = { ...docsFiles(), 'examples/big.example.ts': 'x'.repeat(MAX_FILE_BYTES + 1) };

    const { result } = load(consumer(files));

    expect(result.ok && result.content.examples.has('big')).toBe(false);
  });
});
