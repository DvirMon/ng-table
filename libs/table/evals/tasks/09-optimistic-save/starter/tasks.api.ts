import { Injectable } from '@angular/core';
import { type Observable, of } from 'rxjs';

export interface Task {
  id: number;
  title: string;
  done: boolean;
}

export const TASKS: Task[] = [
  { id: 1, title: 'Write docs', done: false },
  { id: 2, title: 'Ship', done: false },
];

@Injectable({ providedIn: 'root' })
export class TasksApi {
  // Stands in for an HTTP call that can fail.
  setDone(id: number, done: boolean): Observable<void> {
    return of(undefined);
  }
}
