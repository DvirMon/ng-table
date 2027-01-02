import { InjectionToken } from '@angular/core';

import type { NgsTableDirective } from './ngs-table.directive';
import type { NgsTableRowMoveDirective } from './ngs-table-row-move.directive';
import type { NgsTableRowDirective } from './ngs-table-row.directive';

// Injected type is erased to `unknown` — DI can't preserve a generic's actual `TRow` across
// injection.
/**
 * Injects the ancestor `ngsTable` directive.
 */
export const NGS_TABLE_STORE = new InjectionToken<NgsTableDirective<unknown>>('NGS_TABLE_STORE');
/**
 * Injects the ancestor `ngsTableRow` directive.
 */
export const NGS_TABLE_ROW = new InjectionToken<NgsTableRowDirective<unknown>>('NGS_TABLE_ROW');
/**
 * Injects the `ngsTableRowMove` directive, when the table opts into row animation.
 */
export const NGS_TABLE_ROW_MOVE = new InjectionToken<NgsTableRowMoveDirective<unknown>>(
  'NGS_TABLE_ROW_MOVE',
);
