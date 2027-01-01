export default {
  component: 'ContactTableComponent',
  wrongFailsOn: 'release-edit',
  checks: [
    {
      id: 'with-row-edit',
      message: 'withRowEdit() alone is required',
      ok: (f) => f.uses('withRowEdit') && !f.uses('withOptimistic'),
    },
    {
      id: 'draft-form',
      message: 'the form is not built on table.draft',
      ok: (f) => f.callsTo('form').some((c) => /\.draft\b/.test(c.node.arguments[0]?.getText())),
    },
    { id: 'begin-edit', message: 'no row is opened', ok: (f) => f.uses('beginEdit') },
    { id: 'end-edit', message: 'Save never calls endEdit()', ok: (f) => f.uses('endEdit') },
    {
      id: 'release-edit',
      message: 'Save never calls releaseEdit(), so the row stays pending',
      ok: (f) => f.uses('releaseEdit'),
    },
    {
      id: 'saves-values',
      message: 'the typed values are never written to the data',
      ok: (f) =>
        f.uses('patchRow') ||
        f.callsTo('endEdit').some((c) => c.node.arguments.length > 1) ||
        f
          .callsTo('set', 'update')
          .some(
            (c) =>
              /\.(data|value)\.(set|update)$/.test(c.node.expression.getText()) &&
              /draft/.test(c.node.getText()),
          ),
    },
    {
      id: 'cancel',
      message: 'Cancel does not restore the row',
      ok: (f) => f.uses('revertEdit', 'clearEdit'),
    },
  ],
};
