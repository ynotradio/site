import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import NotFound from './NotFound.astro';

const meta: Meta<typeof NotFound> = { title: 'Info/NotFound', component: NotFound };

export default meta;

export const Default: StoryObj<typeof NotFound> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Oh, No!' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Contact Us' })).toBeVisible();
  },
};
