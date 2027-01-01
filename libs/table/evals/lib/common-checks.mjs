// Rules every task shares. A check is { id, message, ok(facts) }.

const DIRECTIVES = {
  ngpTable: ['NgpTableDirective', ['table', 'div']],
  ngpTableRow: ['NgpTableRowDirective', ['tr', 'div']],
  ngpTableCell: ['NgpTableCellDirective', ['td', 'div']],
  ngpTableHeaderCell: ['NgpTableHeaderCellDirective', ['th', 'div']],
  ngpTableTreeRow: ['NgpTableTreeRowDirective', ['tr', 'div']],
  ngpTableTreeToggle: ['NgpTableTreeToggleDirective', ['button']],
  ngpTablePanel: ['NgpTablePanelDirective', null],
  ngpTablePanelToggle: ['NgpTablePanelToggleDirective', ['button']],
  ngpTableRowMove: ['NgpTableRowMoveDirective', ['table', 'div']],
  ngpTableRowField: ['NgpTableRowFieldDirective', null],
};

const usedDirectives = (facts) =>
  Object.keys(DIRECTIVES).filter((attribute) => facts.has(attribute));

export const commonChecks = (componentName) => [
  {
    id: 'component-export',
    message: `must export class ${componentName}`,
    ok: (f) => f.exportedClasses.has(componentName),
  },
  {
    id: 'uses-library',
    message: 'createTable() from ng-signal-table is not used',
    ok: (f) =>
      f.imports.some((i) => i.from === 'ng-signal-table' && i.name === 'createTable') &&
      f.uses('createTable'),
  },
  {
    id: 'other-table-library',
    message: 'imports another table library',
    ok: (f) =>
      !f.imports.some((i) =>
        /tanstack|ag-grid|@angular\/(material|cdk)\/table|primeng/.test(i.from),
      ),
  },
  {
    id: 'invented-api',
    message: 'uses an API that ng-signal-table does not have',
    ok: (f) =>
      !/\b(useTable|createAngularTable|getRowModel|getCoreRowModel|createColumnHelper|flexRender|withPagination|ngpTableSort|ngpTableColumn)\b/.test(
        f.all,
      ),
  },
  {
    id: 'directive-imports',
    message: 'a directive used in the template is missing from component imports (fails silently)',
    ok: (f) => usedDirectives(f).every((a) => f.classImports.has(DIRECTIVES[a][0])),
  },
  {
    id: 'directive-host',
    message: 'a directive is on an element its selector does not match',
    ok: (f) =>
      f.elements.every((element) =>
        Object.entries(DIRECTIVES).every(
          ([attribute, [, tags]]) =>
            !element.attributes.has(attribute) || !tags || tags.includes(element.tag),
        ),
      ),
  },
  {
    id: 'tree-row-host',
    message: 'ngpTableTreeRow without ngpTableRow on the same element matches nothing',
    ok: (f) =>
      f.elements.every(
        (e) => !e.attributes.has('ngpTableTreeRow') || e.attributes.has('ngpTableRow'),
      ),
  },
  {
    id: 'cell-index',
    message: 'ngpTableCell / ngpTableHeaderCell takes a column index, not an id',
    ok: (f) =>
      f.elements.every((e) =>
        ['ngpTableCell', 'ngpTableHeaderCell'].every(
          (a) => !/\.id\b|^\s*'/.test(e.attributes.get(a) ?? ''),
        ),
      ),
  },
  {
    id: 'grid-markup',
    message: 'the table, row and cell directives are not all used',
    ok: (f) => ['ngpTable', 'ngpTableRow', 'ngpTableCell'].every((a) => f.has(a)),
  },
];
