import {
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  type OnChanges,
  type OnDestroy,
  type OnInit,
  Renderer2,
  type Signal,
  type SimpleChanges,
} from '@angular/core';

import { hasExpansion } from './expansion.guard';
import { NGS_TABLE_PANEL_REGISTRY } from './panel-registry';
import { NGS_TABLE_STORE } from './table.tokens';
import type { RowId } from '../api/types';

function assertExpansionComposed(readTable: () => unknown): void {
  if (typeof ngDevMode === 'undefined' || !ngDevMode) return;
  if (hasExpansion(readTable())) return;
  throw new Error(
    'ngsTablePanel requires a table created with withExpansion(); add withExpansion() to createTable().',
  );
}

/**
 * Marks an element as the detail panel of one row.
 *
 * @remarks
 * Mints a table-scoped `id` that stays the same across close and reopen, and sets the
 * `inert` attribute while the row is closed. Escape inside the panel calls `close()`
 * unless the event was already handled. Note: throws in dev mode unless the table
 * composes `withExpansion()`, and when a second panel registers for the same row.
 *
 * @example
 * <div [ngsTablePanel]="row.id" role="region"></div>
 */
@Directive({
  selector: '[ngsTablePanel]',
  host: {
    '[id]': 'panelId',
    '[attr.inert]': 'isOpen() ? null : ""',
    '(keydown.escape)': 'onEscape($event)',
    '(focusin)': 'onFocusIn()',
    '(focusout)': 'onFocusOut()',
  },
  exportAs: 'ngsTablePanel',
})
export class NgsTablePanelDirective implements OnChanges, OnInit, OnDestroy {
  /** Id of the row this element is the detail panel for. */
  readonly ngsTablePanel = input.required<RowId>();

  private readonly table = inject(NGS_TABLE_STORE);
  private readonly registry = inject(NGS_TABLE_PANEL_REGISTRY);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  protected panelId = '';
  private registeredId: RowId | null = null;
  // Angular detaches the panel's DOM before `ngOnDestroy`, which drops focus to `<body>`;
  // `contains(activeElement)` is then false, so track focus while the panel is mounted.
  private hasFocusInside = false;

  protected readonly isOpen: Signal<boolean> = computed((): boolean => {
    const table = this.table.ngsTable();
    return hasExpansion(table) && table.expansion().has(this.ngsTablePanel());
  });

  ngOnChanges(changes: SimpleChanges): void {
    const change = changes['ngsTablePanel'];
    const isChangedAfterInit = change !== undefined && !change.firstChange;
    const isMovedAfterInit = isChangedAfterInit && this.registeredId !== null;
    if (!isMovedAfterInit) return;
    const id = this.ngsTablePanel();
    this.panelId = this.registry.movePanel(this.host.nativeElement, id);
    this.registeredId = id;
  }

  ngOnInit(): void {
    assertExpansionComposed(() => this.table.ngsTable());
    const id = this.ngsTablePanel();
    this.panelId = this.registry.registerPanel(id, this.host.nativeElement);
    this.registeredId = id;
  }

  /** Collapses this panel's row and returns focus to its toggle when focus was inside or lost. */
  close(): void {
    const table = this.table.ngsTable();
    if (hasExpansion(table)) table.expansion.collapse([this.ngsTablePanel()]);
    this.returnFocus(this.ngsTablePanel(), { allowBody: true });
  }

  protected onEscape(event: Event): void {
    if (event.defaultPrevented) return;
    this.close();
    event.preventDefault();
  }

  protected onFocusIn(): void {
    this.hasFocusInside = true;
  }

  protected onFocusOut(): void {
    // A focusout fired by the DOM removal itself must not clear the flag.
    if (!this.host.nativeElement.isConnected) return;
    this.hasFocusInside = false;
  }

  private returnFocus(id: RowId, { allowBody }: { allowBody: boolean }): void {
    const active = document.activeElement;
    const isActiveInside = active !== null && this.host.nativeElement.contains(active);
    const isFocusInside = isActiveInside || this.hasFocusInside;
    const isFocusLost = allowBody && (active === null || active === document.body);
    if (!isFocusInside && !isFocusLost) return;
    const toggle = this.registry.toggleOf(id);
    if (toggle !== null && toggle.isConnected) toggle.focus();
  }

  ngOnDestroy(): void {
    if (this.registeredId === null) return;
    const id = this.registeredId;
    this.returnFocus(id, { allowBody: false });
    // The `@if` view is destroyed before its bindings refresh (Angular 22.1.2), so the
    // `attr.inert` binding never marks a leaving panel; write it here.
    this.renderer.setAttribute(this.host.nativeElement, 'inert', '');
    this.registry.unregisterPanel(this.host.nativeElement);
  }
}
