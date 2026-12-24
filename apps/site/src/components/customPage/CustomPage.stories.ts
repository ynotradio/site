import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import CustomPage from './CustomPage.astro';
import { banner, page } from './fixtures';

const meta: Meta<typeof CustomPage> = {
  title: 'Custom page/CustomPage',
  component: CustomPage,
  args: { page },
};

export default meta;
type Story = StoryObj<typeof CustomPage>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Support Y-Not Radio' })).toBeVisible();
    await expect(canvas.getByRole('cell', { name: 'T-shirt' })).toBeVisible();
  },
};

export const WithBanner: Story = { args: { page: { ...page, bannerUrl: banner } } };

export const Mobile: Story = {
  args: { page: { ...page, bannerUrl: banner } },
  globals: mobile,
  play: async ({ canvasElement }) => {
    const image = within(canvasElement).getByRole('img');
    await expect(image.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};
