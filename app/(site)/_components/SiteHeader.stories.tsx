import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import '../../../src/style/grid.css';
import '../../../src/style/typography.css';
import { SiteHeader } from './SiteHeader';

const meta: Meta<typeof SiteHeader> = {
  title: 'Site/SiteHeader',
  component: SiteHeader,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/concerts' } },
  },
  args: {
    legacyUrl: 'https://www.ynotradio.net',
    nav: [
      { href: 'https://www.ynotradio.net/index.php', route: '/index', title: 'Home' },
      { href: '/concerts', route: '/concerts', title: 'Concerts' },
      { href: 'https://www.ynotradio.net/top11.php', route: '/top11', title: 'Top 11 @ 11' },
    ],
    onAir: 'Lunch w/ Josh',
    nowPlaying: {
      available: true,
      current: { artist: 'Neutral Milk Hotel', title: 'In The Aeroplane Over The Sea' },
      recent: [
        { artist: 'The Linda Lindas', title: 'Gotta Get Out' },
        { artist: 'Dr. Dog', title: 'Both Sides of the Line' },
      ],
    },
    headerImage: 'https://www.ynotradio.net/imgs/header_front_2022.png',
    logoImage: 'https://www.ynotradio.net/imgs/ynot-logo.svg',
  },
  decorators: [
    (Story) => (
      <div id="container">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SiteHeader>;

export const Desktop: Story = {};

export const NothingPlaying: Story = {
  args: {
    onAir: '',
    nowPlaying: { available: false, current: { artist: '', title: 'Y-Not Radio' }, recent: [] },
  },
};

export const MobileDrawerOpen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Menu/ }));
    await expect(canvasElement.querySelector('#mobile-drawer')).toHaveAttribute(
      'aria-hidden',
      'false',
    );
  },
};
