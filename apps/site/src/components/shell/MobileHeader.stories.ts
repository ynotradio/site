import { expect, userEvent, waitFor, within } from 'storybook/test';
import { legacyContrast, mobile, type Meta, type StoryObj } from '../../lib/story';
import { nowPlaying } from './fixtures';
import MobileHeader from './MobileHeader.astro';

const meta: Meta<typeof MobileHeader> = {
  title: 'Shell/MobileHeader',
  component: MobileHeader,
  parameters: { layout: 'fullscreen', ...legacyContrast },
  globals: mobile,
  args: { onAir: 'Lunch w/ Josh', nowPlaying },
};

export default meta;
type Story = StoryObj<typeof MobileHeader>;

export const Default: Story = {};

export const RecentlyPlayedOpen: Story = {
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: /On Air/ });
    // Retried because the component's script can load after the story renders.
    await waitFor(async () => {
      await userEvent.click(button);
      await expect(button).toHaveAttribute('aria-expanded', 'true');
    });
    await expect(canvasElement.querySelector('#np-panel')).toHaveClass('is-open');
  },
};
