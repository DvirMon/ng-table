export default {
  component: 'OrderTableComponent',
  wrongFailsOn: 'panel-hidden',
  checks: [
    {
      id: 'with-expansion',
      message: 'withExpansion() is not used',
      ok: (f) => f.uses('withExpansion'),
    },
    {
      id: 'single-open',
      message: 'several panels can be open at once',
      ok: (f) => /\bmulti\s*:/.test(f.code),
    },
    {
      id: 'toggle-a11y',
      message: 'the toggle does not expose aria-expanded',
      ok: (f) => f.has('ngsTablePanelToggle') || /aria-expanded|ariaExpanded/.test(f.all),
    },
    {
      id: 'panel-hidden',
      message: 'nothing hides a closed panel (inert alone leaves it visible)',
      ok: (f) =>
        /@if\s*\([^{]*expansion/.test(f.template) ||
        f.elements.some((e) =>
          ['hidden', 'style.display', 'class.hidden'].some((a) => e.attributes.has(a)),
        ) ||
        f.elements.some((e) => e.attributes.has('attr.hidden')),
    },
  ],
};
