import type { Meta, StoryObj } from '../../lib/story';
import { TwoAds } from './AdList.stories';
import SiteSidebar from './SiteSidebar.astro';

const meta: Meta<typeof SiteSidebar> = {
  title: 'Shell/SiteSidebar',
  component: SiteSidebar,
  args: { ads: TwoAds.args!.ads! },
};

export default meta;

export const Default: StoryObj<typeof SiteSidebar> = {};
