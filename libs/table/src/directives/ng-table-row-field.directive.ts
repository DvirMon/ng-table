import {
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  ViewContainerRef,
  type EmbeddedViewRef,
  type InputSignal,
} from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';

import { resolveRowField } from './ng-table-row-field.resolve';
// `/forms` code: must import the primary entry point by package name. The rule
// sees this folder as part of the primary entry.
// eslint-disable-next-line @nx/enforce-module-boundaries
import type { RenderRow } from 'ng-signal-table';

export interface NgTableRowFieldContext<TRow> {
  // Not readonly: the directive mutates these in place on `sourceIndex` change instead of
  // recreating the embedded view (matches `NgIfContext`'s own mutable-field pattern).
  $implicit: FieldTree<TRow>;
  ngTableRowField: FieldTree<TRow>;
}

/**
 * Structural directive folding `@if (row.sourceIndex !== undefined) { @let field =
 * rows[row.sourceIndex]; }` into one template line. Exported from the `ng-signal-table/forms`
 * secondary entry point, not the root barrel — the root stays forms-free even at type level.
 */
@Directive({ selector: '[ngTableRowField]' })
export class NgTableRowFieldDirective<TRow> {
  private readonly templateRef = inject<TemplateRef<NgTableRowFieldContext<TRow>>>(TemplateRef);
  private readonly viewContainerRef = inject(ViewContainerRef);

  private viewRef: EmbeddedViewRef<NgTableRowFieldContext<TRow>> | null = null;

  readonly ngTableRowField: InputSignal<RenderRow<TRow>> = input.required<RenderRow<TRow>>();
  readonly ngTableRowFieldFrom: InputSignal<FieldTree<TRow[]>> =
    input.required<FieldTree<TRow[]>>();

  static ngTemplateContextGuard<TRow>(
    _dir: NgTableRowFieldDirective<TRow>,
    _ctx: unknown,
  ): _ctx is NgTableRowFieldContext<TRow> {
    return true;
  }

  constructor() {
    effect(() => {
      const field = resolveRowField(this.ngTableRowFieldFrom(), this.ngTableRowField());
      if (field === undefined) {
        this.viewRef = null;
        this.viewContainerRef.clear();
        return;
      }
      if (this.viewRef === null) {
        this.viewRef = this.viewContainerRef.createEmbeddedView(this.templateRef, {
          $implicit: field,
          ngTableRowField: field,
        });
        return;
      }
      this.viewRef.context.$implicit = field;
      this.viewRef.context.ngTableRowField = field;
    });
  }
}
