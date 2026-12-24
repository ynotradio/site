import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { days } from './fixtures';
import ScheduleTable from './ScheduleTable.astro';

const meta: Meta<typeof ScheduleTable> = {
  title: 'Schedule/ScheduleTable',
  component: ScheduleTable,
  args: { days },
};

export default meta;
type Story = StoryObj<typeof ScheduleTable>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const rows = within(canvasElement).getAllByRole('row');
    await expect(rows.map((row) => row.className.includes('subheader'))).toEqual([
      false,
      true,
      false,
      false,
      true,
      false,
    ]);
    await expect(rows[3]).toHaveTextContent('12PM - 1:30PM');
    await expect(within(rows[3]).getByText('Sounds Canadian').tagName).toBe('I');
  },
};

export const Mobile: Story = { globals: mobile };

export const Empty: Story = { args: { days: [] } };
