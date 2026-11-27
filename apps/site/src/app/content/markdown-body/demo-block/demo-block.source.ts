import { toDemoSourceUrl } from '../../page-body-url';
import type { DemoSourceFile } from './demo-block.types';

function isDemoSourceFile(value: unknown): value is DemoSourceFile {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'code' in value &&
    typeof value.code === 'string'
  );
}

/** Fetches a demo's source files; rejects when the file is missing or is not a list of files. */
export async function fetchDemoSource(demo: string): Promise<readonly DemoSourceFile[]> {
  const response = await fetch(toDemoSourceUrl(demo));
  if (!response.ok) {
    throw new Error(`Demo source "${demo}" failed to load (${response.status}).`);
  }
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isDemoSourceFile)) {
    throw new Error(`Demo source "${demo}" is not a list of files.`);
  }
  return data;
}

/** The Source tab shows one string, so each file follows a `// <name>` banner. */
export function joinDemoSource(files: readonly DemoSourceFile[]): string {
  return files.map((file) => `// ${file.name}\n${file.code.trimEnd()}`).join('\n\n');
}
