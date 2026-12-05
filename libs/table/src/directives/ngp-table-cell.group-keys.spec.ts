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

function setup(hostType: typeof TreegridGroupHost | typeof GridGroupHost, dir?: 'rtl') {
  const fixture = TestBed.createComponent(hostType);
  const root: HTMLElement = fixture.nativeElement;
  document.body.appendChild(root);
  const flush = (): void => {
    TestBed.tick();
    fixture.detectChanges();
  };
  flush();
  // Note: jsdom ignores the `dir` attribute; `isRtlAt` reads the computed style of the grid host.
  if (dir !== undefined) {
    const host = root.querySelector<HTMLElement>('[role="grid"], [role="treegrid"]') ?? root;
    host.style.direction = dir;
  }
  const groupCell = (): HTMLElement => {
    const cell = root.querySelector<HTMLElement>('[data-row-kind="group"] [role="gridcell"]');
    if (cell === null) throw new Error('no group cell');
    return cell;
  };
  const rowCount = (): number => root.querySelectorAll('[role="row"]').length;
  return { fixture, root, flush, groupCell, rowCount };
}

describe('group header cell → / ← in a treegrid', () => {
  it('expands a collapsed group on →', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const before = rowCount();

    const event = press(groupCell(), 'ArrowRight');
    flush();

    expect(event.defaultPrevented).toBe(true);
    expect(rowCount()).toBeGreaterThan(before);
  });

  it('collapses an open group on ←', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const collapsed = rowCount();
    press(groupCell(), 'ArrowRight');
    flush();

    press(groupCell(), 'ArrowLeft');
    flush();

    expect(rowCount()).toBe(collapsed);
  });

  it('does nothing on ← for a closed group and on → for an open one', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const collapsed = rowCount();

    press(groupCell(), 'ArrowLeft');
    flush();
    expect(rowCount()).toBe(collapsed);

    press(groupCell(), 'ArrowRight');
    flush();
    const open = rowCount();
    press(groupCell(), 'ArrowRight');
    flush();
    expect(rowCount()).toBe(open);
  });

  it('swaps the keys under RTL', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost, 'rtl');
    const collapsed = rowCount();

    press(groupCell(), 'ArrowRight');
    flush();
    expect(rowCount()).toBe(collapsed);

    press(groupCell(), 'ArrowLeft');
    flush();
    expect(rowCount()).toBeGreaterThan(collapsed);
  });

  it('expands a collapsed group on Enter', () => {
    const { flush, groupCell, rowCount } = setup(TreegridGroupHost);
    const collapsed = rowCount();

    press(groupCell(), 'Enter');
    flush();

    expect(rowCount()).toBeGreaterThan(collapsed);
  });
});

describe('group header cell → / ← in a plain grid', () => {
  it('keeps the group as it is', () => {
    const { flush, groupCell, rowCount } = setup(GridGroupHost);
    const before = rowCount();

    press(groupCell(), 'ArrowRight');
    press(groupCell(), 'ArrowLeft');
    flush();

    expect(rowCount()).toBe(before);
  });
});
