export default {
  component: 'InvoiceTableComponent',
  wrongFailsOn: 'invented-api',
  checks: [
    { id: 'with-sorting', message: 'withSorting() is not used', ok: (f) => f.uses('withSorting') },
    { id: 'toggle-sort', message: 'no header calls toggleSort()', ok: (f) => f.uses('toggleSort') },
    {
      id: 'header-button',
      message: 'sorting is not triggered from a button',
      ok: (f) => f.elements.some((e) => e.tag === 'button' && e.attributes.has('click')),
    },
    {
      id: 'aria-sort',
      message: 'header cells do not set aria-sort',
      ok: (f) => /aria-sort|ariaSort/.test(f.all),
    },
  ],
};
