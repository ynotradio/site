/* eslint-disable import/no-extraneous-dependencies */
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { PollResultsTab } from './PollResultsTab';

const results = {
  voters: 12,
  categories: [
    {
      id: '13',
      name: 'Songs of the Year',
      ballots: 12,
      nominees: [
        { rank: 1, name: 'Wet Leg - catch these fists', votes: 9 },
        { rank: 2, name: 'Pulp - Spike Island', votes: 4 },
        { rank: 3, name: 'Fontaines D.C. - Tongue', votes: 0 },
      ],
      writeIns: [{ rank: 1, name: 'Fat Dog - Woof', votes: 2 }],
    },
  ],
};

const meta = {
  title: 'Features/Year End Poll/PollResultsTab',
  component: PollResultsTab,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof PollResultsTab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loaded: Story = {
  beforeEach: () => {
    const { fetch } = window;
    window.fetch = async () => new Response(JSON.stringify(results));
    return () => {
      window.fetch = fetch;
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(await canvas.findByText('Songs of the Year')).toBeVisible();
  },
};
