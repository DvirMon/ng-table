export default {
  component: 'TaskTableComponent',
  wrongFailsOn: 'per-row-restore',
  checks: [
    {
      id: 'per-row-restore',
      message: 'no per-row restore point (withOptimistic or withRowEdit is not used)',
      ok: (f) => f.uses('withOptimistic') !== f.uses('withRowEdit'),
    },
    {
      id: 'capture',
      message: 'nothing captures the old row before the write',
      ok: (f) => f.uses('patchEdit', 'captureEdit', 'beginEdit'),
    },
    {
      id: 'release-on-success',
      message: 'releaseEdit() is not called on success',
      ok: (f) => f.callsTo('releaseEdit').some((c) => !c.inFailure),
    },
    {
      id: 'revert-on-failure',
      message: 'revertEdit() is not called in a failure branch',
      ok: (f) => f.callsTo('revertEdit').some((c) => c.inFailure),
    },
    {
      id: 'pending-state',
      message: 'pending() does not drive the UI',
      ok: (f) => f.uses('pending'),
    },
  ],
};
