// Rules every task shares. A check is { id, message, ok(facts) }.

const DIRECTIVES = {
  ngsTable: ['NgsTableDirective', ['table', 'div']],
  ngsTableRow: ['NgsTableRowDirective', ['tr', 'div']],
  ngsTableCell: ['NgsTableCellDirective', ['td', 'div']],
  ngsTableHeaderCell: ['NgsTableHeaderCellDirective', ['th', 'div']],
  ngsTableTreeRow: ['NgsTableTreeRowDirective', ['tr', 'div']],
  ngsTableTreeToggle: ['NgsTableTreeToggleDirective', ['button']],
  ngsTablePanel: ['NgsTablePanelDirective', null],
  ngsTablePanelToggle: ['NgsTablePanelToggleDirective', ['button']],
  ngsTableRowMove: ['NgsTableRowMoveDirective', ['table', 'div']],
  ngsTableRowField: ['NgsTableRowFieldDirective', null],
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
    message: 'createTable() from ngs-table is not used',
    ok: (f) =>
      f.imports.some((i) => i.from === 'ngs-table' && i.name === 'createTable') &&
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
    message: 'uses an API that ngs-table does not have',
    ok: (f) =>
      !/\b(useTable|createAngularTable|getRowModel|getCoreRowModel|createColumnHelper|flexRender|withPagination|ngsTableSort|ngsTableColumn)\b/.test(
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
    message: 'ngsTableTreeRow without ngsTableRow on the same element matches nothing',
    ok: (f) =>
      f.elements.every(
        (e) => !e.attributes.has('ngsTableTreeRow') || e.attributes.has('ngsTableRow'),
      ),
  },
  {
    id: 'cell-index',
    message: 'ngsTableCell / ngsTableHeaderCell takes a column index, not an id',
    ok: (f) =>
      f.elements.every((e) =>
        ['ngsTableCell', 'ngsTableHeaderCell'].every(
          (a) => !/\.id\b|^\s*'/.test(e.attributes.get(a) ?? ''),
        ),
      ),
  },
  {
    id: 'grid-markup',
    message: 'the table, row and cell directives are not all used',
    ok: (f) => ['ngsTable', 'ngsTableRow', 'ngsTableCell'].every((a) => f.has(a)),
  },
];
