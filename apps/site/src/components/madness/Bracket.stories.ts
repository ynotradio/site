import { expect, within } from 'storybook/test';
import { legacyContrast, type Meta, type StoryObj } from '../../lib/story';
import Bracket from './Bracket.astro';
import { bracket, liveMatch } from './fixtures';

const meta: Meta<typeof Bracket> = {
  title: 'Madness/Bracket',
  component: Bracket,
  args: { matches: bracket },
  parameters: legacyContrast,
};

export default meta;
type Story = StoryObj<typeof Bracket>;

export const Over: Story = {
  play: async ({ canvasElement }) => {
    const count = (selector: string) => canvasElement.querySelectorAll(selector).length;
    await expect(count('.match')).toBe(63);
    await expect(count('.mrm-bracket__region--1 .round1 .match')).toBe(8);
    await expect(count('.mrm-bracket__championship .match')).toBe(3);
    await expect(count('.sponsor')).toBe(0);
  },
};

export const DuringSponsoredMatch: Story = {
  args: { matches: [liveMatch, ...bracket.slice(1)], current: liveMatch },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText(/Example Brewing/)).toHaveLength(2);
  },
};
