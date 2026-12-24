import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import '../../../src/style/grid.css';
import '../../../src/style/typography.css';
import { SiteSidebar } from './SiteSidebar';

const meta: Meta<typeof SiteSidebar> = {
  title: 'Site/SiteSidebar',
  component: SiteSidebar,
  decorators: [
    (Story) => (
      <div className="three columns">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SiteSidebar>;

export const WithAd: Story = {
  args: {
    ads: [
      {
        id: 1,
        name: 'Sponsor',
        picUrl: 'https://placehold.co/600x300?text=Sponsor',
        webUrl: 'https://sponsor.example',
      },
    ],
  },
};

export const NoAds: Story = { args: { ads: [] } };
