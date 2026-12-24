import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import MixcloudFollow from './MixcloudFollow.astro';

const meta: Meta<typeof MixcloudFollow> = {
  title: 'Shell/MixcloudFollow',
  component: MixcloudFollow,
};

export default meta;

export const Default: StoryObj<typeof MixcloudFollow> = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTitle(/MixCloud/)).toBeInTheDocument();
  },
};
