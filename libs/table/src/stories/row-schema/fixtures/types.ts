import type { RowId } from '../../../api/types';

export type TicketPriority = 'high' | 'normal' | 'low';

/** Fixture row for the row-schema story. `status`, `locked`, `sealed` and `priority` each feed
 * one row rule. */
export interface TicketRow {
  id: RowId;
  name: string;
  status: 'open' | 'archived';
  /** Feeds the `selectable` rule: a locked row cannot be selected. */
  locked: boolean;
  /** Feeds the `expandable` rule: a sealed row has no detail panel to open. */
  sealed: boolean;
  priority: TicketPriority;
  detail: string;
}
