import { Component, computed, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { createTable } from '../../../api/create-table';
import { withFiltering } from '../../../api/features/with-filtering';
import { withTree } from '../../../api/features/with-tree/feature';
import { NgTableDirective } from '../../../directives/ng-table.directive';
import { NgTableRowDirective } from '../../../directives/ng-table-row.directive';
import { NgTableTreeRowDirective } from '../../../directives/ng-table-tree-row.directive';
import { NgTableTreeToggleDirective } from '../../../directives/ng-table-tree-toggle.directive';
import { TREE_ROWS_MOCK } from '../fixtures/mock';
import { treeConfig } from '../fixtures/schema';
import type { TaskRow } from '../fixtures/types';
import { treeFilters } from './tree-filtering.filters';
import { TreeFilteringToolbarComponent } from './tree-filtering-toolbar.component';

/**
 * Filtered tree story. Proves `withFiltering()` over `withTree()` with the default reveal
 * (TR22, TR36, TR38, TR39, TR42).
 */
@Component({
  selector: 'ng-tree-filtering-story-host',
  imports: [
    NgTableDirective,
    NgTableRowDirective,
    NgTableTreeRowDirective,
    NgTableTreeToggleDirective,
    TreeFilteringToolbarComponent,
  ],
  templateUrl: './tree-filtering-story-host.component.html',
  styleUrls: ['../../styles/story-host.css', '../../styles/tree-recipe.css'],
})
export class TreeFilteringStoryHostComponent {
  protected readonly data = signal<TaskRow[]>(TREE_ROWS_MOCK);

  protected readonly table = createTable(
    this.data,
    treeConfig,
    withFiltering({ schema: treeFilters }),
    withTree({ parentId: (row: TaskRow) => row.parentId }),
  );

  /** Signal Forms directly over the criterion model — `filters().value` is a `WritableSignal`,
   * so the form writes through to the nodes and there is nothing to keep in sync. */
  protected readonly filterForm = form(this.table.filters().value);

  protected readonly rowCount = computed(() => this.table.totalRowCount());

  protected clearFilter(): void {
    this.table.filters().reset(null);
  }
}
