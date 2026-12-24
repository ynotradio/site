import { expect, userEvent, waitFor, within } from 'storybook/test';
import { legacyContrast, mobile, type Meta, type StoryObj } from '../../lib/story';
import { swapLiveElements } from '../../scripts/refreshNowPlaying';
import { nothingPlaying, nowPlaying } from './fixtures';
import SiteHeader from './SiteHeader.astro';

const meta: Meta<typeof SiteHeader> = {
  title: 'Shell/SiteHeader',
  component: SiteHeader,
  parameters: { layout: 'fullscreen', ...legacyContrast },
  args: { path: '/concerts', onAir: 'Lunch w/ Josh', nowPlaying },
};

export default meta;
type Story = StoryObj<typeof SiteHeader>;

export const Desktop: Story = {};

export const NothingPlaying: Story = { args: { onAir: '', nowPlaying: nothingPlaying } };

export const Mobile: Story = { globals: mobile };

const openDrawer = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  const menu = canvas.getByRole('button', { name: 'Menu' });
  // Retried because the component's script can load after the story renders.
  await waitFor(async () => {
    await userEvent.click(menu);
    await expect(canvas.getByRole('button', { name: 'Close menu' })).toHaveFocus();
  });
  return menu;
};

export const MobileDrawerOpen: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    await openDrawer(canvasElement);
    await expect(document.body).toHaveClass('drawer-open');
  },
};

export const DrawerClosesOnEscape: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    const drawer = canvasElement.querySelector<HTMLElement>('#mobile-drawer');
    await expect(drawer?.inert).toBe(true);
    const menu = await openDrawer(canvasElement);
    await expect(drawer?.inert).toBe(false);
    await userEvent.keyboard('{Escape}');
    await expect(drawer?.inert).toBe(true);
    await expect(menu).toHaveFocus();
    await expect(document.body).not.toHaveClass('drawer-open');
  },
};

export const LiveRefresh: Story = {
  play: async ({ canvasElement }) => {
    const recent = canvasElement.querySelector('[data-live="recent"]');
    swapLiveElements(
      '<span class="np-marquee__text" data-live="marquee">New Band – New Song</span>',
    );
    await expect(canvasElement.querySelector('[data-live="marquee"]')).toHaveTextContent(
      'New Band – New Song',
    );
    await expect(canvasElement.querySelector('[data-live="recent"]')).toBe(recent);
  },
};
