import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import AlbumCover from './AlbumCover.astro';
import { album } from './fixtures';

const meta: Meta<typeof AlbumCover> = {
  title: 'CD of the Week/AlbumCover',
  component: AlbumCover,
  args: { album, artistUrl: '' },
};

export default meta;
type Story = StoryObj<typeof AlbumCover>;

export const Linked: Story = {
  args: { artistUrl: 'https://noun.example' },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('link', { name: 'Noun - Holy Hell album cover' }),
    ).toHaveAttribute('href', 'https://noun.example');
  },
};

export const Unlinked: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img')).toBeVisible();
    await expect(within(canvasElement).queryByRole('link')).toBeNull();
  },
};

export const Missing: Story = {
  args: { album: { ...album, coverUrl: '' }, artistUrl: 'https://noun.example' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('a, img')).toBeNull();
  },
};
