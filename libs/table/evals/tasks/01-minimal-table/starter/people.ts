export interface Person {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

export const PEOPLE: Person[] = [
  { id: 1, name: 'Ada', email: 'ada@example.com', role: 'admin' },
  { id: 2, name: 'Grace', email: 'grace@example.com', role: 'member' },
];
