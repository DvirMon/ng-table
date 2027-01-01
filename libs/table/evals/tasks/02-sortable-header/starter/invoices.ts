export interface Invoice {
  id: number;
  customer: string;
  amount: number;
}

export const INVOICES: Invoice[] = [
  { id: 1, customer: 'Initech', amount: 320 },
  { id: 2, customer: 'Acme', amount: 90 },
  { id: 3, customer: 'Globex', amount: 1200 },
];
