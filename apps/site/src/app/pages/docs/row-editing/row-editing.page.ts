import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoBlock } from '../../../content/markdown-body/demo-block/demo-block';
import { injectPageState } from '../../../content/page-state.inject';
import { Callout } from '../../../design-system/callout/callout';
import { CategoryBadge } from '../../../design-system/category-badge/category-badge';
import { CodeChip } from '../../../design-system/code-chip/code-chip';
import { CodeBlock } from '../../../design-system/code-block/code-block';
import { Prose } from '../../../design-system/prose/prose';
import { DocsShell } from '../../../layout/docs-shell/docs-shell';
import * as snippets from './row-editing.snippets';

/** The Row Editing page, written as a component from `content/features/row-editing.md`. */
@Component({
  selector: 'ngpt-row-editing-page',
  templateUrl: './row-editing.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, CategoryBadge, Prose, CodeBlock, Callout, DemoBlock, CodeChip],
})
export class RowEditingPage {
  protected readonly pageState = injectPageState();
  protected readonly snippets = snippets;
}
