import { expect, within } from 'storybook/test';
import { mobile, type Meta, type StoryObj } from '../../lib/story';
import { stories } from './fixtures';
import StoryColumns from './StoryColumns.astro';

const meta: Meta<typeof StoryColumns> = {
  title: 'Home/StoryColumns',
  component: StoryColumns,
  args: { stories },
};

export default meta;
type Story = StoryObj<typeof StoryColumns>;

const headlinesFromTheTop = (canvasElement: HTMLElement) =>
  within(canvasElement)
    .getAllByRole('heading')
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
    .map((heading) => heading.textContent?.split(':')[0]);

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const columns = [...canvasElement.querySelectorAll<HTMLElement>('.stories-col')];
    await expect(columns.map(headlinesFromTheTop)).toEqual([
      ['Support Y-Not Radio', 'Rodney Anonymous Tells You How To Live', 'CD of The Week'],
      ['Top 11 @ 11', 'Words With Nerds'],
    ]);
  },
};

export const Mobile: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    await expect(headlinesFromTheTop(canvasElement)).toEqual(
      stories.map(({ headline }) => headline.split(':')[0]),
    );
  },
};
