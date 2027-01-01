import { InjectionToken } from '@angular/core';

import type { NgTableDirective } from './ng-table.directive';
import type { NgTableRowMoveDirective } from './ng-table-row-move.directive';
import type { NgTableRowDirective } from './ng-table-row.directive';

// Injected type is erased to `unknown` — DI can't preserve a generic's actual `TRow` across
// injection.
/**
 * Injects the ancestor `ngTable` directive.
 */
export const NG_TABLE_STORE = new InjectionToken<NgTableDirective<unknown>>('NG_TABLE_STORE');
/**
 * Injects the ancestor `ngTableRow` directive.
 */
export const NG_TABLE_ROW = new InjectionToken<NgTableRowDirective<unknown>>('NG_TABLE_ROW');
/**
 * Injects the `ngTableRowMove` directive, when the table opts into row animation.
 */
export const NG_TABLE_ROW_MOVE = new InjectionToken<NgTableRowMoveDirective<unknown>>(
  'NG_TABLE_ROW_MOVE',
);
