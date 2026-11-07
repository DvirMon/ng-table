import { Component, signal, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { NgpTableCellDirective } from './ngp-table-cell.directive';
import { NgpTableRowDirective } from './ngp-table-row.directive';
import { NgpTableTreeRowDirective } from './ngp-table-tree-row.directive';
import { NgpTableDirective } from './ngp-table.directive';
import { createColumns } from '../api/create-columns';
import { createTable } from '../api/create-table';
import { withGrouping } from '../api/features/with-grouping/feature';
import { withTree } from '../api/features/with-tree/feature';
import {
  createTaskTreeTable,
  mockGroupingRows,
  mockGroupingTrackBy,
  noData,
  type GroupingMockRow,
} from '../table.mock';

const GROUP_TEMPLATE = `
  <div [ngpTable]="table">
    @for (row of table.renderRows(); track row.id) {
      <div [ngpTableRow]="row" ngpTableTreeRow>
        <div [ngpTableCell]="0">{{ row.kind }}</div>
      </div>
    }
  </div>
`;

const imports = [
  NgpTableDirective,
  NgpTableRowDirective,
  NgpTableCellDirective,
  NgpTableTreeRowDirective,
];

@Component({ imports, template: GROUP_TEMPLATE })
class TreegridGroupHost {
  readonly table = createTable(
    signal<GroupingMockRow[]>([...mockGroupingRows]),
    {
      trackBy: mockGroupingTrackBy,
      columns: createColumns(noData<GroupingMockRow>(), (col) => [col('region')]),
    },
    withGrouping({ initial: ['region'] }),
    withTree(),
  );
}

@Component({ imports, template: GROUP_TEMPLATE })
class GridGroupHost {
  readonly table = createTable(
    signal<GroupingMockRow[]>([...mockGroupingRows]),
    {
      trackBy: mockGroupingTrackBy,
      columns: createColumns(noData<GroupingMockRow>(), (col) => [col('region')]),
    },
    withGrouping({ initial: ['region'] }),
  );
}

@Component({ imports, template: GROUP_TEMPLATE })
class TaskTreeHost {
  readonly table = createTaskTreeTable();
}

function setup(hostType: Type<unknown>) {
  const fixture = TestBed.createComponent(hostType);
  const root: HTMLElement = fixture.nativeElement;
  document.body.appendChild(root);
  const flush = (): void => {
    TestBed.tick();
    fixture.detectChanges();
  };
  flush();
  const groupRow = (): HTMLElement => {
    const row = root.querySelector<HTMLElement>('[data-row-kind="group"]');
    if (row === null) throw new Error('no group row');
    return row;
  };
  const groupCell = (): HTMLElement => {
    const cell = groupRow().querySelector<HTMLElement>('[role="gridcell"]');
    if (cell === null) throw new Error('no group cell');
    return cell;
  };
  return { root, flush, groupRow, groupCell };
}

describe('group header aria-expanded in a treegrid', () => {
  it('sits on the group cell and follows isExpanded', () => {
    const { flush, groupCell } = setup(TreegridGroupHost);
    expect(groupCell().getAttribute('aria-expanded')).toBe('false');

    groupCell().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    flush();
    expect(groupCell().getAttribute('aria-expanded')).toBe('true');

    groupCell().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }),
    );
    flush();
    expect(groupCell().getAttribute('aria-expanded')).toBe('false');
  });

  it('is absent from the group row', () => {
    const { groupRow } = setup(TreegridGroupHost);
    expect(groupRow().hasAttribute('aria-expanded')).toBe(false);
  });

  it('stays on an expandable tree row', () => {
    const { root } = setup(TaskTreeHost);
    const expandable = root.querySelector('[role="row"][data-expandable]');
    expect(expandable?.hasAttribute('aria-expanded')).toBe(true);
  });
});

describe('group header aria-expanded in a plain grid', () => {
  it('is absent from the group cell and the group row', () => {
    const { groupRow, groupCell } = setup(GridGroupHost);
    expect(groupCell().hasAttribute('aria-expanded')).toBe(false);
    expect(groupRow().hasAttribute('aria-expanded')).toBe(false);
  });
});
