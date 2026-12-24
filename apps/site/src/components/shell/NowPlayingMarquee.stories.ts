import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { nothingPlaying, nowPlaying } from './fixtures';
import NowPlayingMarquee from './NowPlayingMarquee.astro';

const meta: Meta<typeof NowPlayingMarquee> = {
  title: 'Shell/NowPlayingMarquee',
  component: NowPlayingMarquee,
  parameters: { layout: 'fullscreen' },
  globals: mobile,
};

export default meta;
type Story = StoryObj<typeof NowPlayingMarquee>;

export const Playing: Story = {
  args: { nowPlaying },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('Neutral Milk Hotel – In The Aeroplane Over The Sea'),
    ).toBeInTheDocument();
  },
};

export const NothingPlaying: Story = {
  args: { nowPlaying: nothingPlaying },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText("Y-Not Radio — Philadelphia's Real Alternative"),
    ).toBeInTheDocument();
  },
};
