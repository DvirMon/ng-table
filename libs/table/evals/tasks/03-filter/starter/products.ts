export interface Product {
  id: number;
  name: string;
  category: 'tools' | 'toys';
}

export const PRODUCTS: Product[] = [
  { id: 1, name: 'Hammer', category: 'tools' },
  { id: 2, name: 'Drill', category: 'tools' },
  { id: 3, name: 'Kite', category: 'toys' },
];
