import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectPageState } from '../../../content/page-state.inject';
import { CategoryBadge } from '../../../design-system/category-badge/category-badge';
import { CodeChip } from '../../../design-system/code-chip/code-chip';
import { Prose } from '../../../design-system/prose/prose';
import { DocsShell } from '../../../layout/docs-shell/docs-shell';

/** The Overview page, written as a component from `content/overview.md`. */
@Component({
  selector: 'ngpt-overview-page',
  templateUrl: './overview.page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, CategoryBadge, Prose, CodeChip],
})
export class OverviewPage {
  protected readonly pageState = injectPageState();
}
