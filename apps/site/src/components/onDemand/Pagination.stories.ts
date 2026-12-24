import { expect, within } from 'storybook/test';
import { legacyContrast, mobile, type Meta, type StoryObj } from '../../lib/story';
import Pagination from './Pagination.astro';

const meta: Meta<typeof Pagination> = {
  title: 'On Demand/Pagination',
  component: Pagination,
  args: { page: 1, lastPage: 106, href: '/ondemand?sort=date&page=' },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const First: Story = {
  // "previous" is greyed out here.
  parameters: legacyContrast,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('1')).toHaveAttribute('aria-current', 'page');
    await expect(canvas.queryByRole('link', { name: '« previous' })).toBeNull();
    await expect(canvas.getByRole('link', { name: 'next »' })).toHaveAttribute(
      'href',
      '/ondemand?sort=date&page=2',
    );
  },
};

export const Middle: Story = {
  args: { page: 50 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('link', { name: '« previous' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: '53' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: '54' })).toBeNull();
  },
};

export const Last: Story = { args: { page: 106 }, parameters: legacyContrast };

export const SinglePage: Story = {
  args: { lastPage: 1 },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('navigation')).toBeNull();
  },
};

export const Mobile: Story = { args: { page: 50 }, globals: mobile };
