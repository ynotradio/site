import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import TrackName from './TrackName.astro';

const meta: Meta<typeof TrackName> = { title: 'Shell/TrackName', component: TrackName };

export default meta;
type Story = StoryObj<typeof TrackName>;

export const ArtistAndTitle: Story = {
  args: { track: { artist: 'Dr. Dog', title: 'Heart It Races', art: '' } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Dr. Dog – Heart It Races');
  },
};

export const TitleOnly: Story = {
  args: { track: { artist: '', title: 'Station ID', art: '' } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(/^Station ID$/);
  },
};
