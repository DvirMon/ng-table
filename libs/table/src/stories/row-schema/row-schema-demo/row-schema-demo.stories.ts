import type { Meta, StoryObj } from '@storybook/angular-vite';
import { RowSchemaDemoStoryHostComponent } from './row-schema-demo-story-host.component';

const meta: Meta<RowSchemaDemoStoryHostComponent> = {
  title: 'Table / Row Schema / Demo',
  component: RowSchemaDemoStoryHostComponent,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<RowSchemaDemoStoryHostComponent>;

/**
 * Row schema, hidden, selectable, expandable and a custom key
 *
 * One table composes `withRowSchema`, `withSelection` and `withExpansion`. Archived rows get
 * `data-hidden`; arrow keys and select-all skip them. A selected row that becomes hidden stays
 * selected. Locked rows cannot be selected. Sealed rows keep a disabled panel toggle with
 * `data-expandable="false"`. A `createRowMetaKey({ attr: 'priority' })` key writes
 * `data-priority` on every row.
 */
export const RowSchema: Story = {};
