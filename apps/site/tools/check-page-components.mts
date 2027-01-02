/**
 * Fails when a hand-written page component's headings drift from its Markdown.
 *
 * Each `src/app/pages/docs/<name>/<name>.page.html` starts with `<!-- page: <slug> -->`. This
 * script compares that template's `<h2 id>` / `<h3 id>` list with the headings the content
 * generator put in the manifest for the same slug (same order, same anchors, same text), so the
 * TOC and search anchors always land on a real heading.
 *
 * Run: `npm run site:pages:check`.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENT_MANIFEST } from '../src/app/content/content.manifest.ts';
import { decodeEntities } from '../src/app/content/inline-text.ts';

const PAGES_DIR = join(import.meta.dirname, '../src/app/pages/docs');
const HEADING = /<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;

interface Heading {
  readonly level: number;
  readonly anchor: string;
  readonly text: string;
}

function headingsOf(template: string): Heading[] {
  return [...template.matchAll(HEADING)].map((match) => ({
    level: Number(match[1]),
    anchor: match[2],
    text: decodeEntities(match[3].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim(),
  }));
}

const failures: string[] = [];
const covered = new Set<string>();

for (const dir of readdirSync(PAGES_DIR, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const file = join(PAGES_DIR, dir.name, `${dir.name}.page.html`);
  const template = readFileSync(file, 'utf8');
  const slug = /^<!-- page: (\S+) -->/.exec(template)?.[1];
  if (!slug) {
    failures.push(`${file}: first line must be \`<!-- page: <slug> -->\``);
    continue;
  }
  const page = CONTENT_MANIFEST.pages.find((entry) => entry.slug === slug);
  if (!page) {
    failures.push(`${file}: no Markdown page has slug ${slug}`);
    continue;
  }
  covered.add(slug);

  const bare = [...template.matchAll(/<code(?![\w-])(?![^>]*\bngptCodeChip\b)[^>]*>/g)];
  if (bare.length > 0) {
    failures.push(`${slug}: ${bare.length} <code> without ngptCodeChip (first: ${bare[0][0]})`);
  }
  const noId = [...template.matchAll(/<h[23](?![^>]*\sid=)[^>]*>/g)];
  if (noId.length > 0) {
    failures.push(`${slug}: ${noId.length} <h2>/<h3> without id (first: ${noId[0][0]})`);
  }
  const ts = readFileSync(join(PAGES_DIR, dir.name, `${dir.name}.page.ts`), 'utf8');
  if (/innerHTML|bypassSecurityTrust/.test(template + ts)) {
    failures.push(`${slug}: innerHTML / bypassSecurityTrust is not allowed in a page`);
  }

  const expected = page.headings.map((h) => `${h.level} ${h.anchor} ${h.text}`);
  const actual = headingsOf(template).map((h) => `${h.level} ${h.anchor} ${h.text}`);
  const length = Math.max(expected.length, actual.length);
  for (let i = 0; i < length; i++) {
    if (expected[i] !== actual[i]) {
      failures.push(
        `${slug}: heading ${i + 1} differs\n    markdown:  ${expected[i] ?? '(none)'}\n    component: ${actual[i] ?? '(none)'}`,
      );
      break;
    }
  }
}

if (failures.length > 0) {
  console.error(`site:pages:check — ${failures.length} page(s) out of step:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`site:pages:check — ${covered.size} page component(s) match their Markdown headings.`);
