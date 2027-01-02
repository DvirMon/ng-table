import type { Meta, StoryObj } from '@storybook/angular-vite';
import { HiddenRowsStoryHostComponent } from './hidden-rows-story-host.component';

const meta: Meta<HiddenRowsStoryHostComponent> = {
  title: 'Table / Row Schema / Hidden rows',
  component: HiddenRowsStoryHostComponent,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<HiddenRowsStoryHostComponent>;

/**
 * What the library itself reads `hidden` for
 *
 * The rule's two library-side readers, on screen rather than in prose: `expand()` with no ids
 * leaves out hidden rows (and rows the `expandable` rule rejects), and `aria-rowcount` subtracts
 * them while `totalRowCount()` does not, so paging and row counts still include them. Hiding a row
 * that is already open does not close it.
 */
export const HiddenRows: Story = {};
