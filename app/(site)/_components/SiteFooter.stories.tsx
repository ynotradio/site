import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import '../../../src/style/typography.css';
import { SiteFooter } from './SiteFooter';

const meta: Meta<typeof SiteFooter> = {
  title: 'Site/SiteFooter',
  component: SiteFooter,
  args: { legacyUrl: 'https://www.ynotradio.net', year: 2027 },
};

export default meta;
type Story = StoryObj<typeof SiteFooter>;

export const Default: Story = {};
