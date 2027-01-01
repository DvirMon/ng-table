export default {
  component: 'ProductTableComponent',
  wrongFailsOn: 'typecheck',
  checks: [
    {
      id: 'with-filtering',
      message: 'withFiltering() is not used',
      ok: (f) => f.uses('withFiltering'),
    },
    {
      id: 'filter-values',
      message: 'inputs do not write table.filters',
      ok: (f) => /\.filters\b/.test(f.all),
    },
    {
      id: 'render-members',
      message: 'rows must come from renderRows()',
      ok: (f) => f.uses('renderRows'),
    },
  ],
};
