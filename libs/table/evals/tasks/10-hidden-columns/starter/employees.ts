export interface Employee {
  id: number;
  name: string;
  email: string;
  team: string;
  salary: number;
}

export const EMPLOYEES: Employee[] = [
  { id: 1, name: 'Ada', email: 'ada@example.com', team: 'Core', salary: 120000 },
  { id: 2, name: 'Grace', email: 'grace@example.com', team: 'Web', salary: 130000 },
];
