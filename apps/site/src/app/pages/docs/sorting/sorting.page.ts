import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoBlock } from '../../../content/markdown-body/demo-block/demo-block';
import { injectPageState } from '../../../content/page-state.inject';
import { Callout } from '../../../design-system/callout/callout';
import { CategoryBadge } from '../../../design-system/category-badge/category-badge';
import { CodeChip } from '../../../design-system/code-chip/code-chip';
import { CodeBlock } from '../../../design-system/code-block/code-block';
import { Prose } from '../../../design-system/prose/prose';
import { DocsShell } from '../../../layout/docs-shell/docs-shell';
import * as snippets from './sorting.snippets';

/**
 * The Sorting page, written as a component from `content/state-layer/sorting.md`. The Markdown
 * stays the source for routing, search and the TOC; this template is the page itself, so nothing
 * is parsed or injected at runtime. Keep its headings in step with the Markdown's.
 */
@Component({
  selector: 'ngpt-sorting-page',
  templateUrl: './sorting.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, CategoryBadge, Prose, CodeBlock, Callout, DemoBlock, CodeChip],
})
export class SortingPage {
  protected readonly pageState = injectPageState();
  protected readonly snippets = snippets;
}
