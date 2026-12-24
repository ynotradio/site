import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import NewSongLine from './NewSongLine.astro';

const song = { artist: 'The Beths', title: 'Metal', url: 'https://songs.example/1' };

const meta: Meta<typeof NewSongLine> = {
  title: 'New music/NewSongLine',
  component: NewSongLine,
};

export default meta;
type Story = StoryObj<typeof NewSongLine>;

export const Linked: Story = {
  args: { song },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('The Beths — Metal');
    await expect(within(canvasElement).getByRole('link', { name: 'Metal' })).toHaveAttribute(
      'href',
      song.url,
    );
  },
};

export const Unlinked: Story = {
  args: { song: { ...song, url: '' } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('The Beths — Metal');
    await expect(within(canvasElement).queryByRole('link')).toBeNull();
  },
};
