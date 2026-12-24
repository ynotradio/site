import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { banner } from './fixtures';
import PageHeading from './PageHeading.astro';

const meta: Meta<typeof PageHeading> = {
  title: 'Custom page/PageHeading',
  component: PageHeading,
  args: { title: 'Top 225 of 2025', bannerUrl: '', centerTitle: false },
};

export default meta;
type Story = StoryObj<typeof PageHeading>;

export const Text: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading')).toHaveTextContent('Top 225 of 2025');
  },
};

export const Banner: Story = {
  args: { bannerUrl: banner },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('heading', { name: 'Top 225 of 2025' }),
    ).toContainElement(within(canvasElement).getByRole('img'));
  },
};

export const Centered: Story = { args: { centerTitle: true } };
