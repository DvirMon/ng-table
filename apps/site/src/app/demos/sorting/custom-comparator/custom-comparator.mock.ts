import type { Priority, Ticket } from './custom-comparator.types';

export const PRIORITY_RANK: Record<Priority, number> = { Low: 0, Medium: 1, High: 2, Urgent: 3 };

export const TICKETS: Ticket[] = [
  { id: 'k1', title: 'Login page is slow', priority: 'High' },
  { id: 'k2', title: 'Typo in the footer', priority: 'Low' },
  { id: 'k3', title: 'Payments are failing', priority: 'Urgent' },
  { id: 'k4', title: 'Add a dark theme', priority: 'Medium' },
  { id: 'k5', title: 'Export crashes on large files', priority: 'High' },
];
