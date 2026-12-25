import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { banner } from './fixtures';
import YearEndBanner from './YearEndBanner.astro';

const meta: Meta<typeof YearEndBanner> = {
  title: 'Year end/YearEndBanner',
  component: YearEndBanner,
  args: banner,
};

export default meta;
type Story = StoryObj<typeof YearEndBanner>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    const image = within(canvasElement).getByRole('img', { name: banner.alt });
    await expect(image.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};
