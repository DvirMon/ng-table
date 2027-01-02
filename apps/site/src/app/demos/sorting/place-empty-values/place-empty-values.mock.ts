import type { Task } from './place-empty-values.types';

export const TASKS: Task[] = [
  { id: 't1', title: 'Write the docs', owner: 'Ada', estimate: 5 },
  { id: 't2', title: 'Fix the build', owner: 'Alan', estimate: null },
  { id: 't3', title: 'Review the PR', owner: 'Grace', estimate: 2 },
  { id: 't4', title: 'Plan the release', owner: 'Katherine', estimate: null },
  { id: 't5', title: 'Triage issues', owner: 'Edsger', estimate: 8 },
];
