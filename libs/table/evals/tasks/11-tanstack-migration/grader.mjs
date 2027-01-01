export default {
  component: 'BookTableComponent',
  wrongFailsOn: 'invented-api',
  checks: [
    { id: 'with-sorting', message: 'withSorting() is not used', ok: (f) => f.uses('withSorting') },
    {
      id: 'with-filtering',
      message: 'withFiltering() is not used',
      ok: (f) => f.uses('withFiltering') && f.uses('contains', 'filter', 'isContaining'),
    },
    {
      id: 'toggle-sort',
      message: 'headers do not call toggleSort()',
      ok: (f) => f.uses('toggleSort'),
    },
    {
      id: 'render-members',
      message: 'rows must come from renderRows()',
      ok: (f) => f.uses('renderRows'),
    },
  ],
};
