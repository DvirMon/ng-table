# Design brief: ng-signal-table docs site

## What it is

Docs site for `ng-signal-table`, a headless table library for Angular.
It gives state and small attribute directives. Readers write the markup
and styles. So pages must show live tables and copyable source.

## Readers

- Angular developers choosing or learning a table library.
- Developers looking up one option or member.
- Developers who let a coding agent write the code (MCP setup).

## Pages

- Home (hand-written): hero, features, MCP setup, footer.
- Docs pages in one shell: Getting Started, Core, Features, Guides.
- Feature page is the template. API reference and examples are sections
  inside it, not separate pages.

## Base: ng-primitives (https://angularprimitives.com)

Taken from it:

- page rhythm: eyebrow, H1, short lede, demo, then H2 blocks
- demo above the fold, Preview/Source
- type steps for H1/H2/H3, 32px sidebar rows
- drawer on small screens, search as a dialog

Our differences, on purpose:

- three bordered floating panels; they have none
- dark only; they have light and dark
- magenta accent; body 15px in a brighter colour
- contents list below 1280 hidden, sidebar drawer below 1100
- capped source view with one tab per file
- copy on every code block; API descriptions visible without a click
- API tables keep all columns on phones
- demos show loading, failure and retry

## Rules

- WCAG 2.2 AA, full keyboard use, visible focus.
- Reduced motion and reduced transparency are honoured.
- Sample names and copy not taken from the docs are marked MOCK.
- Launch before npm release: "Not on npm yet" on Home and
  Installation.
