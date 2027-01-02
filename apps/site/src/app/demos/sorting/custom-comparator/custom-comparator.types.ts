export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Ticket {
  id: string;
  title: string;
  priority: Priority;
}
