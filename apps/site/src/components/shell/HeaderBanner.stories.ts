import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { nowPlaying } from './fixtures';
import HeaderBanner from './HeaderBanner.astro';

const meta: Meta<typeof HeaderBanner> = {
  title: 'Shell/HeaderBanner',
  component: HeaderBanner,
  parameters: { layout: 'fullscreen' },
  args: { nowPlaying },
};

export default meta;

export const Default: StoryObj<typeof HeaderBanner> = {
  play: async ({ canvasElement }) => {
    const banner = canvasElement.querySelector('img');
    const map = canvasElement.querySelector('map');
    await expect(banner?.useMap).toBe(`#${map?.name}`);
    await expect(map?.areas).toHaveLength(6);

    const box = canvasElement.querySelector('[data-live="box"]')?.getBoundingClientRect();
    await expect(box?.bottom).toBeLessThan(banner?.getBoundingClientRect().bottom ?? 0);
  },
};
