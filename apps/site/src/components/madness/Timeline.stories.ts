import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { dates } from './fixtures';
import Timeline from './Timeline.astro';

const meta: Meta<typeof Timeline> = { title: 'Madness/Timeline', component: Timeline };

export default meta;

export const Default: StoryObj<typeof Timeline> = {
  args: { dates },
  play: async ({ canvasElement }) => {
    const items = within(canvasElement).getAllByRole('listitem');
    await expect(items).toHaveLength(11);
    await expect(items[0]).toHaveTextContent('1st ROUNDMarch 23');
    await expect(items[5]).toHaveTextContent('CHAMPIONApril 3');
    await expect(items[10]).toHaveTextContent('1st ROUNDMarch 25');
  },
};
