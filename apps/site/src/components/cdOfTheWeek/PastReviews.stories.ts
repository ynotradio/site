import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { pastReviews } from './fixtures';
import PastReviews from './PastReviews.astro';

const meta: Meta<typeof PastReviews> = {
  title: 'CD of the Week/PastReviews',
  component: PastReviews,
  args: { reviews: pastReviews },
};

export default meta;
type Story = StoryObj<typeof PastReviews>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole('link');
    await expect(links).toHaveLength(5);
    await expect(links[0]).toHaveAccessibleName('Noun - Album 1');
    await expect(links[0]).toHaveAttribute('href', '/cdoftheweek?id=100');
  },
};

export const Mobile: Story = { globals: mobile };
