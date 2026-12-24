import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import AboutUs from './AboutUs.astro';

const meta: Meta<typeof AboutUs> = { title: 'Info/AboutUs', component: AboutUs };

export default meta;

export const Default: StoryObj<typeof AboutUs> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('link')).toHaveLength(5);
    await expect(canvas.getByRole('link', { name: 'Y-Not Radio Staff' })).toHaveAttribute(
      'href',
      '/deejays',
    );
  },
};
