/* eslint-disable import/no-extraneous-dependencies */
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, within } from 'storybook/test';
import { ResultsDownloadField } from './ResultsDownloadField';

const meta = {
  title: 'Features/Year End Poll/ResultsDownloadField',
  component: ResultsDownloadField,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof ResultsDownloadField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SavedPoll: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('link', { name: 'Download results (CSV)' }),
    ).toHaveAttribute('href', '/api/year-end-polls/1/results');
  },
};
