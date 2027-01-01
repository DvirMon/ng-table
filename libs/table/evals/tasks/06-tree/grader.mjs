export default {
  component: 'OrgTableComponent',
  wrongFailsOn: 'tree-row-host',
  checks: [
    {
      id: 'with-tree',
      message: 'withTree({ parentId }) is not used',
      ok: (f) => f.uses('withTree') && /parentId/.test(f.code),
    },
    {
      id: 'tree-row',
      message: 'rows lack ngpTableTreeRow (no keyboard open/close)',
      ok: (f) => f.has('ngpTableTreeRow'),
    },
    {
      id: 'mouse-toggle',
      message: 'no button opens a branch with the mouse',
      ok: (f) => f.has('ngpTableTreeToggle') || /tree\.toggle\(/.test(f.all),
    },
    {
      id: 'initially-open',
      message: 'the top level does not start open',
      ok: (f) => /\binitial\s*:/.test(f.code) || /tree\.(expand|set)\(/.test(f.all),
    },
    {
      id: 'indent',
      message: 'rows are not indented by depth',
      ok: (f) => /--ngp-table-row-depth|\.depth\b/.test(f.all),
    },
  ],
};
