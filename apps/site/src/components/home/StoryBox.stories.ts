import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { story } from './fixtures';
import StoryBox from './StoryBox.astro';

const meta: Meta<typeof StoryBox> = {
  title: 'Home/StoryBox',
  component: StoryBox,
  args: { story, order: 0 },
};

export default meta;
type Story = StoryObj<typeof StoryBox>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Support Y-Not Radio' });
    await expect(link).toHaveAttribute('href', '/donate');
    await expect(link).toHaveAttribute('target', '_blank');
  },
};

export const LabelledHeadline: Story = {
  args: {
    story: {
      ...story,
      headline: 'Top 11 @ 11: Vote now',
      linkUrl: 'https://www.ynotradio.net/top11.php',
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading').innerHTML).toBe('Top 11 @ 11:<br>Vote now');
    await expect(canvas.getByRole('link')).not.toHaveAttribute('target');
  },
};

export const LongHeadline: Story = {
  args: { story: { ...story, headline: 'Rodney Anonymous Tells You How To Live' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading')).toHaveClass('long-headline');
  },
};

export const WithoutPicture: Story = {
  args: { story: { ...story, imageUrl: '' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('link')).toBeNull();
  },
};
