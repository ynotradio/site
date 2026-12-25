import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { swapLiveElements } from '../../scripts/refreshNowPlaying';
import Scoreboard from './Scoreboard.astro';

const meta: Meta<typeof Scoreboard> = {
  title: 'Madness/Scoreboard',
  component: Scoreboard,
  args: { score: [59, 41] },
};

export default meta;
type Story = StoryObj<typeof Scoreboard>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Score: 59% vs 41%' })).toBeVisible();
  },
};

export const NoVotes: Story = {
  args: { score: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Score: 50% vs 50%' })).toBeVisible();
  },
};

export const Refreshed: Story = {
  play: async ({ canvasElement }) => {
    swapLiveElements(canvasElement.innerHTML.replaceAll('59%', '60%').replaceAll('41%', '40%'));
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Score: 60% vs 40%' })).toBeVisible();
  },
};

export const Mobile: Story = { globals: mobile };
