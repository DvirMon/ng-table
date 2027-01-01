export interface Employee {
  id: number;
  managerId: number | null;
  name: string;
}

export const EMPLOYEES: Employee[] = [
  { id: 1, managerId: null, name: 'Ada' },
  { id: 2, managerId: 1, name: 'Grace' },
  { id: 3, managerId: 2, name: 'Linus' },
];
