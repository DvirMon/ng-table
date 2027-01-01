export default {
  component: 'EmployeeTableComponent',
  wrongFailsOn: 'library-visibility',
  checks: [
    {
      id: 'library-visibility',
      message: 'columns are hidden outside the table (renderColumns() never changes)',
      ok: (f) => f.uses('toggleColumnVisibility', 'setColumns'),
    },
    {
      id: 'render-columns',
      message: 'headers and cells must loop over renderColumns()',
      ok: (f) => /@for\s*\([^;]*renderColumns\(\)/.test(f.template),
    },
    {
      id: 'dynamic-index',
      message: 'cells use fixed column indexes',
      ok: (f) =>
        f.elements.every((e) => !/^\s*\d+\s*$/.test(e.attributes.get('ngpTableCell') ?? '')),
    },
  ],
};
