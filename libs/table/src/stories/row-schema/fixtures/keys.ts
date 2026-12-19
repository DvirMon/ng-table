import { createRowMetaKey } from '../../../index';
import type { TicketPriority } from './types';

/** A custom row key. `attr: 'priority'` makes the row directive write `data-priority`, which the
 * story stylesheet reads. Created once at module level: object identity is the key. */
export const PRIORITY = createRowMetaKey<TicketPriority>({ attr: 'priority' });
