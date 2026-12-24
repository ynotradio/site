import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import EpisodeList from './EpisodeList.astro';
import { episode, oldEpisode } from './fixtures';

const meta: Meta<typeof EpisodeList> = {
  title: 'On Demand/EpisodeList',
  component: EpisodeList,
  args: { episodes: [oldEpisode, episode] },
};

export default meta;

export const Default: StoryObj<typeof EpisodeList> = {
  play: async ({ canvasElement }) => {
    const [first] = within(canvasElement).getAllByRole('link');
    await expect(first).toHaveTextContent('Free Energy ( 02/14/11)');
    await expect(first).toHaveAttribute('href', '/ondemand?id=2');
  },
};
