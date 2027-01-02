import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectPageState } from '../../../content/page-state.inject';
import { CategoryBadge } from '../../../design-system/category-badge/category-badge';
import { CodeChip } from '../../../design-system/code-chip/code-chip';
import { CodeBlock } from '../../../design-system/code-block/code-block';
import { Prose } from '../../../design-system/prose/prose';
import { DocsShell } from '../../../layout/docs-shell/docs-shell';

/** The Introduction page, written as a component from `content/getting-started/introduction.md`. */
@Component({
  selector: 'ngpt-introduction-page',
  templateUrl: './introduction.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, CategoryBadge, Prose, CodeBlock, CodeChip],
})
export class IntroductionPage {
  protected readonly pageState = injectPageState();
  protected readonly composeFeatures = `const table = createTable(
  data,
  {
    trackBy: 'id',
    columns,
  },
  withSorting(),
  withExpansion(),
);`;
}
