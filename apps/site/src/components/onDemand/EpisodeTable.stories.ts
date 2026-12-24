import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import EpisodeTable from './EpisodeTable.astro';
import { episode, oldEpisode } from './fixtures';

const meta: Meta<typeof EpisodeTable> = {
  title: 'On Demand/EpisodeTable',
  component: EpisodeTable,
  args: { episodes: [episode, oldEpisode] },
};

export default meta;
type Story = StoryObj<typeof EpisodeTable>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const [first, second] = within(canvasElement).getAllByRole('row');
    await expect(first).toHaveTextContent('Songs Performed: Metal / Expert In A Dying Field');
    await expect(within(first).getByTitle('Listen to The Beths in the Y-Not Studio')).toBeVisible();
    await expect(second).toHaveTextContent('Songs Performed: n/a');
    await expect(second.querySelector('iframe')).toBeNull();
    await expect(second.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('ondemand-placeholder.png'),
    );
  },
};

export const Mobile: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    const player = canvasElement.querySelector('iframe')!;
    await expect(player.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};
