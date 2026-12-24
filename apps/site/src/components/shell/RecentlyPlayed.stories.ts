import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { legacyContrast, mobile, nowPlaying } from './fixtures';
import RecentlyPlayed from './RecentlyPlayed.astro';

const meta: Meta<typeof RecentlyPlayed> = {
  title: 'Shell/RecentlyPlayed',
  component: RecentlyPlayed,
  parameters: { layout: 'fullscreen', ...legacyContrast },
  globals: mobile,
};

export default meta;
type Story = StoryObj<typeof RecentlyPlayed>;

const open = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  canvasElement.querySelector('#np-panel')?.classList.add('is-open');
};

export const Open: Story = {
  args: { tracks: nowPlaying.recent },
  play: async (context) => {
    await open(context);
    const tracks = within(context.canvasElement).getAllByRole('listitem');
    await expect(tracks).toHaveLength(4);
    await expect(tracks[1]).toHaveTextContent('Dr. Dog – Both Sides of the Line');
  },
};

export const NoHistory: Story = {
  args: { tracks: [] },
  play: async (context) => {
    await open(context);
    await expect(
      within(context.canvasElement).getByText('Track history unavailable'),
    ).toBeInTheDocument();
  },
};
