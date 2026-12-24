import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import MainNav from './MainNav.astro';

const meta: Meta<typeof MainNav> = {
  title: 'Shell/MainNav',
  component: MainNav,
  args: { path: '/concerts' },
};

export default meta;

export const Default: StoryObj<typeof MainNav> = {
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole('link');
    await expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Home',
      'Concerts',
      'Top 11 @ 11',
      'New Music',
      'Schedule',
      'Dee Jays',
      'On Demand',
      'CD of The Week',
      'Y-Mail',
      'Donate',
    ]);
    await expect(links.filter((link) => link.ariaCurrent === 'page')).toEqual([links[1]]);
    await expect(links[1]).toHaveClass('active');
  },
};
