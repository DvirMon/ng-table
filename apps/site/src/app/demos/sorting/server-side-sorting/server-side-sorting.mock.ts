import type { Person, ServerSortRule } from './server-side-sorting.types';

const PEOPLE: readonly Person[] = [
  { id: 'r1', name: 'Ada Lovelace', dept: 'Engineering', age: 36 },
  { id: 'r2', name: 'Alan Turing', dept: 'Research', age: 41 },
  { id: 'r3', name: 'Katherine Johnson', dept: 'Operations', age: 101 },
  { id: 'r4', name: 'Grace Hopper', dept: 'Engineering', age: 85 },
];

export const UNSORTED_PEOPLE: Person[] = [...PEOPLE];

function compareByRules(rules: readonly ServerSortRule[], a: Person, b: Person): number {
  for (const { columnId, direction } of rules) {
    if (columnId !== 'name' && columnId !== 'dept' && columnId !== 'age') {
      continue;
    }
    const left = a[columnId];
    const right = b[columnId];
    const order = left < right ? -1 : left > right ? 1 : 0;
    if (order !== 0) {
      return direction === 'asc' ? order : -order;
    }
  }
  return 0;
}

/** A stand-in for a server call: sorts in memory, then answers after a short delay. */
export function fetchSortedPeople(rules: readonly ServerSortRule[]): Promise<Person[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...PEOPLE].sort((a, b) => compareByRules(rules, a, b))), 400);
  });
}
