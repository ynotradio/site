import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import Top11Message from './Top11Message.astro';

const meta: Meta<typeof Top11Message> = {
  title: 'Voting/Top11Message',
  component: Top11Message,
};

export default meta;

export const Default: StoryObj<typeof Top11Message> = {
  args: { html: '<p>Tune in at <strong>11am</strong> on Thursday for the countdown.</p>' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('img', { name: 'Top 11' })).toBeInTheDocument();
    await expect(canvas.getByText('11am')).toBeVisible();
  },
};
