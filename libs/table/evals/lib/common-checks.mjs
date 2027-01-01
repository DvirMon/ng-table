// Rules every task shares. A check is { id, message, ok(facts) }.

const DIRECTIVES = {
  ngTable: ['NgTableDirective', ['table', 'div']],
  ngTableRow: ['NgTableRowDirective', ['tr', 'div']],
  ngTableCell: ['NgTableCellDirective', ['td', 'div']],
  ngTableHeaderCell: ['NgTableHeaderCellDirective', ['th', 'div']],
  ngTableTreeRow: ['NgTableTreeRowDirective', ['tr', 'div']],
  ngTableTreeToggle: ['NgTableTreeToggleDirective', ['button']],
  ngTablePanel: ['NgTablePanelDirective', null],
  ngTablePanelToggle: ['NgTablePanelToggleDirective', ['button']],
  ngTableRowMove: ['NgTableRowMoveDirective', ['table', 'div']],
  ngTableRowField: ['NgTableRowFieldDirective', null],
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
      !/\b(useTable|createAngularTable|getRowModel|getCoreRowModel|createColumnHelper|flexRender|withPagination|ngTableSort|ngTableColumn)\b/.test(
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
    message: 'ngTableTreeRow without ngTableRow on the same element matches nothing',
    ok: (f) =>
      f.elements.every(
        (e) => !e.attributes.has('ngTableTreeRow') || e.attributes.has('ngTableRow'),
      ),
  },
  {
    id: 'cell-index',
    message: 'ngTableCell / ngTableHeaderCell takes a column index, not an id',
    ok: (f) =>
      f.elements.every((e) =>
        ['ngTableCell', 'ngTableHeaderCell'].every(
          (a) => !/\.id\b|^\s*'/.test(e.attributes.get(a) ?? ''),
        ),
      ),
  },
  {
    id: 'grid-markup',
    message: 'the table, row and cell directives are not all used',
    ok: (f) => ['ngTable', 'ngTableRow', 'ngTableCell'].every((a) => f.has(a)),
  },
];
