import { expect, within } from 'storybook/test';
import { legacyContrast, type Meta, type StoryObj } from '../../lib/story';
import VoteLogin from './VoteLogin.astro';

const meta: Meta<typeof VoteLogin> = { title: 'Voting/VoteLogin', component: VoteLogin };

export default meta;

export const Default: StoryObj<typeof VoteLogin> = {
  args: { poll: 'the Top 11 @ 11', returnTo: '/top11' },
  // White on the shared green button.
  parameters: legacyContrast,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Please log in to vote in the Top 11 @ 11.')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Log in to Vote' })).toHaveAttribute(
      'href',
      'https://www.ynotradio.net/auth_login.php?returnTo=/top11',
    );
  },
};
