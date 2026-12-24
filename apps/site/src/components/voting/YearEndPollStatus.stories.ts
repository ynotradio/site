import { expect, within } from 'storybook/test';
import { legacyContrast, type Meta, type StoryObj } from '../../lib/story';
import { poll } from './fixtures';
import YearEndPollStatus from './YearEndPollStatus.astro';

const meta: Meta<typeof YearEndPollStatus> = {
  title: 'Voting/YearEndPollStatus',
  component: YearEndPollStatus,
  args: { poll },
};

export default meta;
type Story = StoryObj<typeof YearEndPollStatus>;

export const Open: Story = {
  parameters: legacyContrast,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/favorite music/)).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Log in to Vote' })).toBeVisible();
  },
};

export const Upcoming: Story = {
  args: { poll: { ...poll, voting: 'upcoming' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Voting opens Monday, November 30.')).toBeVisible();
    await expect(canvas.queryByRole('link')).toBeNull();
  },
};

export const Closed: Story = {
  args: { poll: { ...poll, voting: 'closed' } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Voting is now closed. Tune in');
    await expect(canvasElement).not.toHaveTextContent('Pick all of your favorite');
  },
};

export const ClosedWithoutText: Story = {
  args: { poll: { ...poll, voting: 'closed', closedHtml: '' } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Thanks to everyone who voted!');
  },
};
