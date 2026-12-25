import { expect, waitFor, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { startCountdown } from '../../scripts/madness';
import { liveMatch } from './fixtures';
import MatchCard from './MatchCard.astro';

const meta: Meta<typeof MatchCard> = {
  title: 'Madness/MatchCard',
  component: MatchCard,
  args: { match: liveMatch },
};

export default meta;
type Story = StoryObj<typeof MatchCard>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Sponsored by: Example Records')).toBeVisible();
    await expect(canvas.getByText('Match sponsored by: Example Brewing')).toBeVisible();
    const [link] = canvas.getAllByRole('link', { name: 'Log in to vote' });
    await expect(link).toHaveAttribute(
      'href',
      'https://www.ynotradio.net/auth_login.php?returnTo=/madness',
    );

    const timer = canvasElement.querySelector<HTMLElement>('[data-ends-at]')!;
    timer.dataset.endsAt = new Date(Date.now() + 330_000).toISOString();
    startCountdown(timer);
    await waitFor(() => expect(timer).toHaveTextContent(/^05:(30|29)$/));
  },
};

export const WithoutSponsors: Story = {
  args: {
    match: {
      ...liveMatch,
      sponsor: '',
      bands: [{ ...liveMatch.bands[0], sponsor: '' }, liveMatch.bands[1]],
    },
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).not.toHaveTextContent('ponsored by');
  },
};

export const Mobile: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    const timer = canvasElement.querySelector('[data-ends-at]')!;
    const lines = document.createRange();
    lines.selectNodeContents(timer);
    await expect(lines.getClientRects()).toHaveLength(1);
  },
};
