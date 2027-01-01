export interface Book {
  id: number;
  title: string;
  year: number;
}

export const BOOKS: Book[] = [
  { id: 1, title: 'Dune', year: 1965 },
  { id: 2, title: 'Emma', year: 1815 },
];
