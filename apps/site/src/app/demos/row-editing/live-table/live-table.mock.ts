import type { Department, Person } from './live-table.types';

export const DEPARTMENTS: readonly Department[] = ['Engineering', 'Research', 'Operations'];

export const PEOPLE: Person[] = [
  { id: 'r1', name: 'Ada Lovelace', dept: 'Engineering' },
  { id: 'r2', name: 'Alan Turing', dept: 'Research' },
  { id: 'r3', name: 'Katherine Johnson', dept: 'Operations' },
];
