import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { NgpTableCellDirective } from './ngp-table-cell.directive';
import { NgpTableRowDirective } from './ngp-table-row.directive';
import { NgpTableDirective } from './ngp-table.directive';
import { createColumns } from '../api/create-columns';
import { createTable } from '../api/create-table';
import { withGrouping } from '../api/features/with-grouping/feature';
import { withTree } from '../api/features/with-tree/feature';
import { mockGroupingRows, mockGroupingTrackBy, noData, type GroupingMockRow } from '../table.mock';

const TEMPLATE = `
  <div [ngpTable]="table">
    @for (row of table.renderRows(); track row.id) {
      <div [ngpTableRow]="row">
        <div [ngpTableCell]="0">{{ row.kind }}</div>
      </div>
    }
  </div>
`;

function groupedColumns() {
  return createColumns(noData<GroupingMockRow>(), (col) => [col('region')]);
}

@Component({
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: TEMPLATE,
})
class TreegridGroupHost {
  readonly table = createTable(
    signal<GroupingMockRow[]>([...mockGroupingRows]),
    { trackBy: mockGroupingTrackBy, columns: groupedColumns() },
    withGrouping({ initial: ['region'] }),
    withTree(),
  );
}

@Component({
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective],
  template: TEMPLATE,
})
class GridGroupHost {
  readonly table = createTable(
    signal<GroupingMockRow[]>([...mockGroupingRows]),
    { trackBy: mockGroupingTrackBy, columns: groupedColumns() },
    withGrouping({ initial: ['region'] }),
  );
}

function press(cell: HTMLElement, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  cell.dispatchEvent(event);
  return event;
}

function setup(hostType: typeof TreegridGroupHost | typeof GridGroupHost) {
  const fixture = TestBed.createComponent(hostType);
  const root: HTMLElement = fixture.nativeElement;
  document.body.appendChild(root);
  const flush = (): void => {
    TestBed.tick();
    fixture.detectChanges();
  };
  flush();
  const groupCell = (): HTMLElement => {
    const cell = root.querySelector<HTMLElement>('[data-row-kind="group"] [role="gridcell"]');
    if (cell === null) throw new Error('no group cell');
    return cell;
  };
  const rowCount = (): number => root.querySelectorAll('[role="row"]').length;
  return { flush, groupCell, rowCount };
}

describe('group header cell Enter in a treegrid', () => {
  it('expands a collapsed group', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const collapsed = rowCount();

    press(groupCell(), 'Enter');
    flush();

    expect(rowCount()).toBeGreaterThan(collapsed);
  });

  it('collapses an expanded group', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const collapsed = rowCount();
    press(groupCell(), 'Enter');
    flush();
    expect(rowCount()).toBeGreaterThan(collapsed);

    press(groupCell(), 'Enter');
    flush();

    expect(rowCount()).toBe(collapsed);
  });

  it('does nothing on Space', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const collapsed = rowCount();

    press(groupCell(), ' ');
    flush();

    expect(rowCount()).toBe(collapsed);
  });
});

describe('group header cell Enter in a plain grid', () => {
  it('does nothing', () => {
    const { flush, groupCell, rowCount } = setup(GridGroupHost);
    const before = rowCount();

    press(groupCell(), 'Enter');
    flush();

    expect(rowCount()).toBe(before);
  });
});
