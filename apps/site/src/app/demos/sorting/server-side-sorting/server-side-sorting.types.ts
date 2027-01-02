export type Department = 'Engineering' | 'Research' | 'Operations';

export interface Person {
  id: string;
  name: string;
  dept: Department;
  age: number;
}

export interface ServerSortRule {
  columnId: string;
  direction: 'asc' | 'desc';
}
