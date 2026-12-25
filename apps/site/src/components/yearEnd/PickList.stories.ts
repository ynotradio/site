import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { pick } from './fixtures';
import PickList from './PickList.astro';

const meta: Meta<typeof PickList> = { title: 'Year end/PickList', component: PickList };

export default meta;
type Story = StoryObj<typeof PickList>;

export const Songs: Story = {
  args: { kind: 'Songs', picks: pick.songs },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading')).toHaveTextContent('Top 2 Songs');
    await expect(canvas.getAllByRole('listitem').map((item) => item.textContent?.trim())).toEqual([
      'The Beths "Metal"',
      '"Untitled"',
    ]);
  },
};

export const Albums: Story = {
  args: { kind: 'Albums', picks: pick.albums },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('listitem')).toHaveTextContent(
      'Wednesday - Bleeds',
    );
  },
};
