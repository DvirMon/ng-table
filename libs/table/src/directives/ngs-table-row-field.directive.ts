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

import { resolveRowField } from './ngs-table-row-field.resolve';
// `/forms` code: must import the primary entry point by package name. The rule
// sees this folder as part of the primary entry.
// eslint-disable-next-line @nx/enforce-module-boundaries
import type { RenderRow } from 'ngs-table';

export interface NgsTableRowFieldContext<TRow> {
  // Not readonly: the directive mutates these in place on `sourceIndex` change instead of
  // recreating the embedded view (matches `NgIfContext`'s own mutable-field pattern).
  $implicit: FieldTree<TRow>;
  ngsTableRowField: FieldTree<TRow>;
}

/**
 * Structural directive folding `@if (row.sourceIndex !== undefined) { @let field =
 * rows[row.sourceIndex]; }` into one template line. Exported from the `ngs-table/forms`
 * secondary entry point, not the root barrel — the root stays forms-free even at type level.
 */
@Directive({ selector: '[ngsTableRowField]' })
export class NgsTableRowFieldDirective<TRow> {
  private readonly templateRef = inject<TemplateRef<NgsTableRowFieldContext<TRow>>>(TemplateRef);
  private readonly viewContainerRef = inject(ViewContainerRef);

  private viewRef: EmbeddedViewRef<NgsTableRowFieldContext<TRow>> | null = null;

  readonly ngsTableRowField: InputSignal<RenderRow<TRow>> = input.required<RenderRow<TRow>>();
  readonly ngsTableRowFieldFrom: InputSignal<FieldTree<TRow[]>> =
    input.required<FieldTree<TRow[]>>();

  static ngTemplateContextGuard<TRow>(
    _dir: NgsTableRowFieldDirective<TRow>,
    _ctx: unknown,
  ): _ctx is NgsTableRowFieldContext<TRow> {
    return true;
  }

  constructor() {
    effect(() => {
      const field = resolveRowField(this.ngsTableRowFieldFrom(), this.ngsTableRowField());
      if (field === undefined) {
        this.viewRef = null;
        this.viewContainerRef.clear();
        return;
      }
      if (this.viewRef === null) {
        this.viewRef = this.viewContainerRef.createEmbeddedView(this.templateRef, {
          $implicit: field,
          ngsTableRowField: field,
        });
        return;
      }
      this.viewRef.context.$implicit = field;
      this.viewRef.context.ngsTableRowField = field;
    });
  }
}
