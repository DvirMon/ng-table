export default {
  component: 'LogTableComponent',
  wrongFailsOn: 'invented-api',
  checks: [
    {
      id: 'slices-rows',
      message: 'nothing limits the rows to one page',
      ok: (f) => f.uses('slice') || /\|\s*slice\s*:/.test(f.template),
    },
    {
      id: 'page-buttons',
      message: 'Previous and Next buttons are missing',
      ok: (f) =>
        f.elements.filter((e) => e.tag === 'button' && e.attributes.has('click')).length >= 2,
    },
  ],
};
