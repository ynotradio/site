import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import AdList from './AdList.astro';

const meta: Meta<typeof AdList> = { title: 'Shell/AdList', component: AdList };

export default meta;
type Story = StoryObj<typeof AdList>;

const ad = (name: string) => ({
  name,
  picUrl: `https://placehold.co/600x300?text=${name}`,
  webUrl: 'https://sponsor.example/',
});

export const TwoAds: Story = {
  args: { ads: [ad('Venue'), ad('Label')] },
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole('link');
    await expect(links).toHaveLength(2);
    await expect(links[0]).toHaveAttribute('href', 'https://sponsor.example/');
    await expect(within(links[0]).getByRole('img', { name: 'Venue' })).toBeInTheDocument();
  },
};

export const NoAds: Story = {
  args: { ads: [] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.ads')).toBeNull();
  },
};
