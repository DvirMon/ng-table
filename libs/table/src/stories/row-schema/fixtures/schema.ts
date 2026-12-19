import { createColumns } from '../../../api/create-columns';
import type { TableConfig } from '../../../api/types';
import type { TicketRow } from './types';

// `createColumns()`'s data witness is never read — only its type binds `TRow`.
const ticketData = (): readonly TicketRow[] | undefined => undefined;

const ticketColumnSet = createColumns(ticketData, (col) => [
  col('name', { label: 'Ticket' }),
  col('status', { label: 'Status' }),
]);

/** Config for the row-schema story. `satisfies` keeps the literal column ids. */
export const ticketConfig = {
  trackBy: 'id',
  columns: ticketColumnSet,
} satisfies TableConfig<TicketRow>;
