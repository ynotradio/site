import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { entries } from './fixtures';
import Top11Chart from './Top11Chart.astro';

const meta: Meta<typeof Top11Chart> = {
  title: 'Voting/Top11Chart',
  component: Top11Chart,
  args: { weekOf: 'December 10, 2026', entries },
};

export default meta;
type Story = StoryObj<typeof Top11Chart>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading')).toHaveTextContent(
      'Top 11 @ 11 for December 10, 2026',
    );
    const [, second] = canvas.getAllByRole('row');
    await expect(
      within(second)
        .getAllByRole('cell')
        .map((cell) => cell.textContent),
    ).toEqual(['T-1', 'Kurt Vile', 'Holiday OKV', '(new)']);
  },
};

export const Mobile: Story = { globals: mobile };
