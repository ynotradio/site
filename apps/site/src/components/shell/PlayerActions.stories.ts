import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { mobile } from './fixtures';
import PlayerActions from './PlayerActions.astro';

const meta: Meta<typeof PlayerActions> = {
  title: 'Shell/PlayerActions',
  component: PlayerActions,
  parameters: { layout: 'fullscreen' },
  globals: mobile,
};

export default meta;
type Story = StoryObj<typeof PlayerActions>;

export const OnAir: Story = {
  args: { onAir: 'Lunch w/ Josh' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Lunch w\/ Josh/ })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Listen Live' })).toHaveAttribute(
      'href',
      'https://player.live365.com/ynotradio',
    );
  },
};

export const BetweenShows: Story = {
  args: { onAir: '' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /Y-Not Radio/ })).toBeVisible();
  },
};
