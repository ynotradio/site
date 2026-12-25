import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { liveMatch, wetLeg } from './fixtures';
import TournamentStatus from './TournamentStatus.astro';

const next = { match: liveMatch, when: 'Tomorrow at 10:00 AM EDT' };

const meta: Meta<typeof TournamentStatus> = {
  title: 'Madness/TournamentStatus',
  component: TournamentStatus,
  args: { year: '2026', champion: null, waitingForChampion: false, next },
};

export default meta;
type Story = StoryObj<typeof TournamentStatus>;

export const NextMatch: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(
      'Next Match: (1) Wet Leg vs (16) Ratboys | Tomorrow at 10:00 AM EDT',
    );
  },
};

export const CountingVotes: Story = {
  args: { waitingForChampion: true, next: null },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Hang in there');
  },
};

export const Champion: Story = {
  args: { champion: wetLeg, next: null },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Wet Leg!');
    await expect(canvasElement).not.toHaveTextContent('Next Match');
  },
};
