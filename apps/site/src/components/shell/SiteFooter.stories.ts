import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import SiteFooter from './SiteFooter.astro';

const meta: Meta<typeof SiteFooter> = {
  title: 'Shell/SiteFooter',
  component: SiteFooter,
  args: { year: 2027 },
};

export default meta;

export const Default: StoryObj<typeof SiteFooter> = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Copyright 2027 Y-Not Radio/)).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'href',
      'https://www.ynotradio.net/contact.php',
    );
  },
};
