import { Component, computed, signal } from '@angular/core';
import {
  createTable,
  expandable,
  NgpTableDirective,
  NgpTableRowDirective,
  NgpTableTreeRowDirective,
  NgpTableTreeToggleDirective,
  withTree,
} from '../../../index';
import type { RowId } from '../../../index';
import { TREE_ROWS_MOCK } from '../fixtures/mock';
import { treeConfig } from '../fixtures/schema';

/**
 * The `expandable` rule on a tree
 *
 * `withTree({ schema })` declares `expandable(p, { when })`, which replaced the removed
 * `isExpandable` config callback. A parent the rule rejects is treated as a leaf: no
 * `data-expandable`, so the recipe hides its toggle, and `tree.expand()` with no ids walks past
 * it. The structural check (does this row have children) still applies on top — a rule cannot
 * make a leaf expandable.
 */
@Component({
  selector: 'ngp-tree-expandable-story-host',
  templateUrl: './tree-expandable-story-host.component.html',
  styleUrls: ['../../styles/story-host.css', '../../styles/tree-recipe.css'],
  imports: [
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableTreeRowDirective,
    NgpTableTreeToggleDirective,
  ],
})
export class TreeExpandableStoryHostComponent {
  /** Same seed as `tree-basic`, so the two stories differ only in the rule. */
  private static readonly INITIAL_OPEN = ['t1', 't2', 't3'];

  private readonly data = signal(TREE_ROWS_MOCK);

  /** Flipped by the toolbar so one click shows the rule's effect against the same data. */
  protected readonly ruleOn = signal(true);

  protected readonly table = createTable(
    this.data,
    treeConfig,
    withTree({
      parentId: (row) => row.parentId,
      initial: TreeExpandableStoryHostComponent.INITIAL_OPEN,
      schema: (p) => {
        expandable(p, { when: ({ value }) => !this.ruleOn() || value().status !== 'Pending' });
      },
    }),
  );

  protected readonly treeState = computed(() => {
    const state = this.table.tree.state();
    if (state === 'all') return 'All open';
    if (state === 'some') return 'Some open';
    return 'None open';
  });

  /**
   * Parents the rule rejects — named so the readout says which rows "Expand all" walked past.
   * Derived from the data's own parent links, not from `hasChildren`: the rule makes a rejected
   * parent report `hasChildren === false`, which is exactly what a true leaf reports too.
   */
  protected readonly blockedParentNames = computed(() => {
    if (!this.ruleOn()) {
      return [];
    }
    const rows = this.data();
    const parentIds = new Set<RowId>(
      rows.map((row) => row.parentId).filter((id): id is string => id !== null),
    );
    return rows
      .filter((row) => row.status === 'Pending' && parentIds.has(row.id))
      .map((row) => row.name);
  });

  protected readonly openCount = computed(() => this.table.tree().size);

  protected expandAll(): void {
    this.table.tree.expand();
  }

  protected collapseAll(): void {
    this.table.tree.collapse();
  }

  protected toggleRule(event: Event): void {
    this.ruleOn.set((event.target as HTMLInputElement).checked);
  }
}
