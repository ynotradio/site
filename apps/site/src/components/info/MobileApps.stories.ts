import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import MobileApps from './MobileApps.astro';

const meta: Meta<typeof MobileApps> = { title: 'Info/MobileApps', component: MobileApps };

export default meta;
type Story = StoryObj<typeof MobileApps>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: 'iOS' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Android' })).toBeVisible();
  },
};

export const Mobile: Story = { globals: mobile };
