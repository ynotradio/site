import { expect, userEvent, waitFor, within } from 'storybook/test';
import { legacyContrast, mobile, type Meta, type StoryObj } from '../../lib/story';
import { nowPlaying } from './fixtures';
import MobileDrawer from './MobileDrawer.astro';

const meta: Meta<typeof MobileDrawer> = {
  title: 'Shell/MobileDrawer',
  component: MobileDrawer,
  parameters: { layout: 'fullscreen', ...legacyContrast },
  globals: mobile,
  args: { path: '/concerts', onAir: 'Lunch w/ Josh', track: nowPlaying.current },
};

export default meta;
type Story = StoryObj<typeof MobileDrawer>;

/** Opened by hand because this story has no menu button. SiteHeader's stories cover that. */
const open = async (canvasElement: HTMLElement) => {
  const drawer = canvasElement.querySelector<HTMLElement>('#mobile-drawer')!;
  drawer.inert = false;
  drawer.ariaHidden = 'false';
  return drawer;
};

export const Open: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(await open(canvasElement));
    await expect(canvas.getByText(/On Air: Lunch w\/ Josh/)).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Concerts' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
};

export const ClosesFromButton: Story = {
  play: async ({ canvasElement }) => {
    const drawer = await open(canvasElement);
    const close = within(drawer).getByRole('button', { name: 'Close menu' });
    await waitFor(async () => {
      await userEvent.click(close);
      await expect(drawer).toHaveAttribute('aria-hidden', 'true');
    });
  },
};
