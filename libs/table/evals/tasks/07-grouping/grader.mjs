export default {
  component: 'SalesTableComponent',
  wrongFailsOn: 'collapse-with-tree',
  checks: [
    {
      id: 'with-grouping',
      message: 'withGrouping() is not used',
      ok: (f) => f.uses('withGrouping'),
    },
    { id: 'aggregate', message: 'totals do not use aggregate()', ok: (f) => f.uses('aggregate') },
    {
      id: 'collapse-with-tree',
      message: 'groups need withTree() to collapse; withExpansion() is for detail panels',
      ok: (f) => f.uses('withTree') && !f.uses('withExpansion'),
    },
    {
      id: 'start-open',
      message: 'groups start closed and are never opened',
      ok: (f) => /groupIds/.test(f.all) || /\binitial\s*:[^,]*'g/.test(f.code),
    },
    {
      id: 'tree-row',
      message: 'group rows lack ngpTableTreeRow',
      ok: (f) => f.has('ngpTableTreeRow'),
    },
  ],
};
