import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import ServerError from './ServerError.astro';

const meta: Meta<typeof ServerError> = { title: 'Info/ServerError', component: ServerError };

export default meta;

export const Default: StoryObj<typeof ServerError> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Oh, No!' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Listen Live' })).toHaveAttribute(
      'href',
      'https://player.live365.com/ynotradio',
    );
  },
};
