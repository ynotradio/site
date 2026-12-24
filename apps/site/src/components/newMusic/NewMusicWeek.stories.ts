import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import NewMusicWeek from './NewMusicWeek.astro';

const meta: Meta<typeof NewMusicWeek> = {
  title: 'New music/NewMusicWeek',
  component: NewMusicWeek,
  args: {
    week: {
      label: 'December 14th, 2026',
      songs: [
        { artist: 'The Beths', title: 'Metal', url: 'https://songs.example/1' },
        { artist: 'Wednesday', title: 'Elderberry Wine', url: '' },
      ],
    },
  },
};

export default meta;
type Story = StoryObj<typeof NewMusicWeek>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('term')).toHaveTextContent(
      'New Music Week of December 14th, 2026',
    );
    await expect(canvas.getAllByRole('definition')).toHaveLength(2);
  },
};

export const Mobile: Story = { globals: mobile };
