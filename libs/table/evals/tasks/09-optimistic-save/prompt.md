We use `ng-signal-table` in this project. Show the tasks from `tasks.api.ts` with a
"done" checkbox per row. Ticking it should feel instant, but the server call
(`TasksApi.setDone`) sometimes fails, and then the screen must not lie about
what was saved. While a row is saving, its checkbox should be disabled.

Write the component in `task-table.component.ts` and export the class
`TaskTableComponent`.
