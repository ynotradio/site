import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import DjGrid from './DjGrid.astro';
import { djs } from './fixtures';

const meta: Meta<typeof DjGrid> = {
  title: 'DJs/DjGrid',
  component: DjGrid,
  args: { djs },
};

export default meta;
type Story = StoryObj<typeof DjGrid>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const names = within(canvasElement)
      .getAllByRole('heading')
      .map((heading) => heading.textContent);
    // Left column first, then right.
    await expect(names).toEqual(['Josh T. Landow', 'Robert Drake', 'Joey O.']);
  },
};

export const Mobile: Story = { globals: mobile };
