export default {
  component: 'PeopleTableComponent',
  wrongFailsOn: 'cell-index',
  checks: [
    {
      id: 'render-members',
      message: 'rows must come from renderRows()',
      ok: (f) => f.uses('renderRows'),
    },
    {
      id: 'columns-declared',
      message: 'columns must come from createColumns()',
      ok: (f) => f.uses('createColumns'),
    },
  ],
};
