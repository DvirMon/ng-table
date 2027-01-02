export default {
  component: 'UserTableComponent',
  wrongFailsOn: 'locked-rows-in-header',
  checks: [
    {
      id: 'with-selection',
      message: 'withSelection() is not used',
      ok: (f) => f.uses('withSelection'),
    },
    {
      id: 'row-rule',
      message: 'admins are not excluded through a selectable row rule',
      ok: (f) => f.uses('selectable'),
    },
    {
      id: 'mixed-state',
      message: 'the header checkbox has no indeterminate state',
      ok: (f) => /indeterminate/.test(f.all),
    },
    {
      id: 'locked-rows-in-header',
      message: 'header state counts unselectable rows, so it can never read "all"',
      ok: (f) =>
        f.uses('isSelectable') || f.callsTo('filter').some((c) => /isAdmin/.test(c.node.getText())),
    },
  ],
};
