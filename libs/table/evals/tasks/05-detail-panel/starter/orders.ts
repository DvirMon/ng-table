export interface Order {
  id: number;
  customer: string;
  notes: string;
}

export const ORDERS: Order[] = [
  { id: 1, customer: 'Acme', notes: 'Deliver to dock 4.' },
  { id: 2, customer: 'Globex', notes: 'Fragile.' },
];
