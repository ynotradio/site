import { expect } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import { days } from './fixtures';
import ScheduleDayRows from './ScheduleDayRows.astro';

/** Table rows, so they lose their layout without the table around them. See ScheduleTable. */
const meta: Meta<typeof ScheduleDayRows> = {
  title: 'Schedule/ScheduleDayRows',
  component: ScheduleDayRows,
};

export default meta;

export const Default: StoryObj<typeof ScheduleDayRows> = {
  args: { day: days[0] },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent(/Saturday - 01\/02\/27/);
    await expect(canvasElement).toHaveTextContent(/Sounds Canadian w\/ Joshua X/);
  },
};
