import type { Meta, StoryObj } from '@storybook/angular-vite';
import { TreeExpandableStoryHostComponent } from './tree-expandable-story-host.component';

const meta: Meta<TreeExpandableStoryHostComponent> = {
  title: 'Table / Tree',
  component: TreeExpandableStoryHostComponent,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<TreeExpandableStoryHostComponent>;

/**
 * Tree with an `expandable` rule
 *
 * `withTree({ schema })` declaring `expandable(p, { when })` — the replacement for the removed
 * `isExpandable` callback. A parent the rule rejects renders as a leaf and `tree.expand()` with no
 * ids walks past it; the rule narrows the structural check rather than overriding it, so it can
 * never make a childless row expandable. Untick the rule to compare against plain structure.
 */
export const TreeExpandable: Story = {};
