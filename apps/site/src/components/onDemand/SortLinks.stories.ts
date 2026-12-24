import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import SortLinks from './SortLinks.astro';

const meta: Meta<typeof SortLinks> = { title: 'On Demand/SortLinks', component: SortLinks };

export default meta;

export const Default: StoryObj<typeof SortLinks> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('link')).toHaveLength(5);
    await expect(canvas.getByRole('link', { name: 'Artist' })).toHaveAttribute(
      'href',
      '/ondemand?sort=artist',
    );
  },
};
