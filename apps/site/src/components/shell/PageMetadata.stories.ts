import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import PageMetadata from './PageMetadata.astro';

const meta: Meta<typeof PageMetadata> = {
  title: 'Shell/PageMetadata',
  component: PageMetadata,
  args: { title: 'Concerts | Y-Not Radio', canonicalPath: '/concerts' },
};

export default meta;
type Story = StoryObj<typeof PageMetadata>;

const content = (root: HTMLElement, name: string) =>
  root.querySelector(`[name="${name}"], [property="${name}"]`)?.getAttribute('content');

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('title')).toHaveTextContent('Concerts | Y-Not Radio');
    await expect(canvasElement.querySelector('[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://www.ynotradio.net/concerts',
    );
    await expect(content(canvasElement, 'description')).toContain('indie rock in Philadelphia');
    await expect(content(canvasElement, 'og:image')).toMatch(/^https?:.*ynot-fb/);
  },
};

export const OwnImageAndDescription: Story = {
  args: { description: 'A review', image: 'https://example.com/cover.jpg' },
  play: async ({ canvasElement }) => {
    await expect(content(canvasElement, 'og:description')).toBe('A review');
    await expect(content(canvasElement, 'og:image')).toBe('https://example.com/cover.jpg');
  },
};

export const ErrorPage: Story = {
  args: { title: 'Page not found | Y-Not Radio', canonicalPath: undefined },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[rel="canonical"]')).toBeNull();
    await expect(content(canvasElement, 'og:url')).toBeUndefined();
  },
};
