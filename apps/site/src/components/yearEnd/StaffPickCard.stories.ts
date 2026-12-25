import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { pick } from './fixtures';
import StaffPickCard from './StaffPickCard.astro';

const meta: Meta<typeof StaffPickCard> = {
  title: 'Year end/StaffPickCard',
  component: StaffPickCard,
  args: { pick },
};

export default meta;
type Story = StoryObj<typeof StaffPickCard>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Sounds Canadian')).toBeVisible();
    await expect(canvas.getAllByRole('heading')).toHaveLength(2);
    await expect(
      canvas.getByRole('link', { name: "Listen to Joshua X's picks (2)" }),
    ).toBeVisible();
  },
};

export const SongsOnly: Story = {
  args: { pick: { ...pick, showName: '', albums: [], playerUrls: [] } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('heading')).toHaveLength(1);
  },
};

export const Mobile: Story = { globals: mobile };
