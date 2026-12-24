import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import DjCard from './DjCard.astro';
import { dj } from './fixtures';

const meta: Meta<typeof DjCard> = {
  title: 'DJs/DjCard',
  component: DjCard,
  args: { dj },
};

export default meta;
type Story = StoryObj<typeof DjCard>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'E-Mail Josh T. Landow' })).toHaveAttribute(
      'href',
      'mailto:josh@example.com',
    );
    await expect(canvas.getByRole('link', { name: 'Follow Josh' })).toBeVisible();
  },
};

export const NameOnly: Story = {
  args: { dj: { ...dj, photoUrl: '', showsHtml: '', email: '', link: null } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryAllByRole('link')).toHaveLength(0);
    await expect(canvasElement.querySelector('img')).toBeNull();
  },
};
