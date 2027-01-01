export interface Sale {
  id: number;
  region: string;
  product: string;
  amount: number;
}

export const SALES: Sale[] = [
  { id: 1, region: 'North', product: 'Kite', amount: 40 },
  { id: 2, region: 'South', product: 'Drill', amount: 90 },
  { id: 3, region: 'North', product: 'Hammer', amount: 25 },
];
