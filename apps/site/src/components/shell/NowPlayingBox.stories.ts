import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { nothingPlaying, nowPlaying } from './fixtures';
import NowPlayingBox from './NowPlayingBox.astro';

const meta: Meta<typeof NowPlayingBox> = {
  title: 'Shell/NowPlayingBox',
  component: NowPlayingBox,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof NowPlayingBox>;

export const Playing: Story = {
  args: { nowPlaying },
  play: async ({ canvasElement }) => {
    const tracks = within(canvasElement).getAllByRole('listitem');
    await expect(tracks).toHaveLength(5);
    await expect(tracks[0]).toHaveTextContent('Neutral Milk Hotel – In The Aeroplane Over The Sea');
    await expect(tracks[3]).toHaveTextContent(/^Station ID$/);
  },
};

export const NoArtwork: Story = {
  args: { nowPlaying: { ...nowPlaying, current: { ...nowPlaying.current, art: '' } } },
};

export const NothingPlaying: Story = {
  args: { nowPlaying: nothingPlaying },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Nothing playing right now.')).toBeVisible();
  },
};
