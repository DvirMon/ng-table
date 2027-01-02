import { Component, signal, type Signal, type WritableSignal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { NgsTableRowDirective } from './ngs-table-row.directive';
import { NGS_TABLE_STORE } from './table.tokens';
import type { RenderRow } from '../api/types';
import { createRowMetaKey } from '../engine/row-rules/keys';
import type { RowMetaKey } from '../engine/row-rules/types';
import { createMockTableStore, mockDataRenderRow } from '../table.mock';

type AttrValue = string | number | boolean | null | undefined;

const LOCKED = createRowMetaKey<AttrValue>({ attr: 'locked' });
const BADGE = createRowMetaKey<AttrValue>({ attr: 'badge' });

@Component({
  imports: [NgsTableRowDirective],
  template: `
    <table>
      <tbody>
        <tr [ngsTableRow]="row()"></tr>
      </tbody>
    </table>
  `,
})
class HostComponent {
  readonly row: WritableSignal<RenderRow<unknown>> = signal(mockDataRenderRow());
}

interface Setup {
  fixture: ComponentFixture<HostComponent>;
  rowEl: () => HTMLElement;
  /** Re-renders after a signal write: the attribute effect runs on `tick`. */
  flush: () => void;
}

function setup(overrides: Partial<RenderRow<unknown>> = {}): Setup {
  const store = { ...createMockTableStore(), rowAttrKeys: [LOCKED, BADGE] };
  TestBed.configureTestingModule({
    providers: [
      {
        provide: NGS_TABLE_STORE,
        useValue: { ngsTable: () => store, isTreegrid: () => false, activeTarget: () => null },
      },
    ],
  });
  const fixture = TestBed.createComponent(HostComponent);
  fixture.componentInstance.row.set(mockDataRenderRow(overrides));
  const flush = (): void => {
    fixture.detectChanges();
    TestBed.tick();
  };
  flush();
  const rowEl = (): HTMLElement => fixture.nativeElement.querySelector('[role="row"]');
  return { fixture, rowEl, flush };
}

/** A `meta` that reads `signals` per key, the way a table's rule state does. */
function metaOf(
  signals: ReadonlyMap<RowMetaKey<AttrValue>, Signal<AttrValue>>,
): RenderRow<unknown>['meta'] {
  return <T>(key: RowMetaKey<T>): Signal<T | undefined> => {
    const found = signals.get(key as RowMetaKey<AttrValue>);
    return (found ?? signal(undefined)) as Signal<T | undefined>;
  };
}

describe('NgsTableRowDirective data attributes', () => {
  it('writes data-hidden as a presence attribute that follows row.hidden()', () => {
    const hidden = signal(true);
    const { rowEl, flush } = setup({ hidden });

    expect(rowEl().hasAttribute('data-hidden')).toBe(true);
    expect(rowEl().getAttribute('data-hidden')).toBe('');

    hidden.set(false);
    flush();

    expect(rowEl().hasAttribute('data-hidden')).toBe(false);
  });

  it('writes a true custom key as an empty data-* attribute', () => {
    const value = signal<AttrValue>(true);
    const { rowEl } = setup({ meta: metaOf(new Map([[LOCKED, value]])) });

    expect(rowEl().hasAttribute('data-locked')).toBe(true);
    expect(rowEl().getAttribute('data-locked')).toBe('');
  });

  it.each([false, undefined, null])('removes the attribute when the value is %s', (next) => {
    const value = signal<AttrValue>(true);
    const { rowEl, flush } = setup({ meta: metaOf(new Map([[LOCKED, value]])) });
    expect(rowEl().hasAttribute('data-locked')).toBe(true);

    value.set(next);
    flush();

    expect(rowEl().hasAttribute('data-locked')).toBe(false);
  });

  it('writes string and number values as the attribute value, including 0', () => {
    const value = signal<AttrValue>('gold');
    const { rowEl, flush } = setup({ meta: metaOf(new Map([[BADGE, value]])) });
    expect(rowEl().getAttribute('data-badge')).toBe('gold');

    value.set(0);
    flush();

    expect(rowEl().getAttribute('data-badge')).toBe('0');
  });

  it('updates and removes the attribute when the key value changes', () => {
    const value = signal<AttrValue>('gold');
    const { rowEl, flush } = setup({ meta: metaOf(new Map([[BADGE, value]])) });

    value.set('silver');
    flush();
    expect(rowEl().getAttribute('data-badge')).toBe('silver');

    value.set(undefined);
    flush();
    expect(rowEl().hasAttribute('data-badge')).toBe(false);
  });

  it('follows a replaced RenderRow with the same id', () => {
    const first = signal<AttrValue>('gold');
    const { fixture, rowEl, flush } = setup({
      id: 'row-1',
      meta: metaOf(new Map([[BADGE, first]])),
    });
    const second = signal<AttrValue>('bronze');

    fixture.componentInstance.row.set(
      mockDataRenderRow({ id: 'row-1', meta: metaOf(new Map([[BADGE, second]])) }),
    );
    flush();

    expect(rowEl().getAttribute('data-badge')).toBe('bronze');
  });
});
