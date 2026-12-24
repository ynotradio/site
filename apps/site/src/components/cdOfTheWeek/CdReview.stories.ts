import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import CdReview from './CdReview.astro';
import { review } from './fixtures';

const meta: Meta<typeof CdReview> = {
  title: 'CD of the Week/CdReview',
  component: CdReview,
  args: { review },
};

export default meta;
type Story = StoryObj<typeof CdReview>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading')).toHaveTextContent('Noun - Holy Hell (Don Giovanni)');
    await expect(canvas.getByText('Review by Joey O.')).toBeVisible();
  },
};

export const Mobile: Story = { globals: mobile };

export const NoLabelOrReviewer: Story = {
  args: { review: { ...review, album: { ...review.album, label: '' }, reviewer: '' } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading')).toHaveTextContent(
      /^Noun - Holy Hell$/,
    );
    await expect(within(canvasElement).queryByText(/Review by/)).toBeNull();
  },
};
