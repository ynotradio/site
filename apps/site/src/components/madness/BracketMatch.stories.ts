import { expect } from 'storybook/test';
import { legacyContrast, type Meta, type StoryObj } from '../../lib/story';
import BracketMatch from './BracketMatch.astro';
import { liveMatch, match } from './fixtures';

const meta: Meta<typeof BracketMatch> = {
  title: 'Madness/BracketMatch',
  component: BracketMatch,
  args: { match },
  // The losing band is grey.
  parameters: legacyContrast,
};

export default meta;
type Story = StoryObj<typeof BracketMatch>;

export const Over: Story = {
  play: async ({ canvasElement }) => {
    const [winner, loser] = canvasElement.querySelectorAll('.band');
    await expect(winner).toHaveTextContent('1 WetLeg 92%');
    await expect(winner).toHaveClass('mrm_winner');
    await expect(loser).toHaveClass('mrm_loser');
  },
};

export const Live: Story = {
  args: { match: liveMatch },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.live_match')).toHaveAttribute(
      'data-live',
      'match-1',
    );
  },
};

export const WithoutScore: Story = {
  args: { match: { ...match, score: null, winner: null } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).not.toHaveTextContent('%');
    await expect(canvasElement.querySelector('.mrm_loser')).toBeNull();
  },
};
