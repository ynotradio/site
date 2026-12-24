import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import EpisodeRow from './EpisodeRow.astro';
import { episode, oldEpisode } from './fixtures';

/** A table row, so it loses its layout without the table around it. See EpisodeTable. */
const meta: Meta<typeof EpisodeRow> = {
  title: 'On Demand/EpisodeRow',
  component: EpisodeRow,
};

export default meta;
type Story = StoryObj<typeof EpisodeRow>;

export const Default: Story = {
  args: { episode },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Date: 10/30/26');
  },
};

export const WithoutPlayer: Story = { args: { episode: oldEpisode } };
