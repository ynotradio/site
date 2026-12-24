import { expect, within } from 'storybook/test';
import type { Concert } from '../../content/concerts';
import { legacyContrast, mobile, type Meta, type StoryObj } from '../../lib/story';
import ConcertsTable from './ConcertsTable.astro';

const concert = (overrides: Partial<Concert>): Concert => ({
  date: 'Sun 12/13',
  titleHtml: 'Bouncing Souls',
  venue: 'Union Transfer',
  ticketHtml: 'Tickets Available',
  ticketUrl: 'https://tickets.example/1',
  soldOut: false,
  ...overrides,
});

const meta: Meta<typeof ConcertsTable> = {
  title: 'Concerts/ConcertsTable',
  component: ConcertsTable,
  parameters: legacyContrast,
  args: {
    concerts: [
      concert({ titleHtml: "Strand of Oaks' <i>Winter Classic</i> (solo)" }),
      concert({ ticketHtml: 'SOLD OUT', soldOut: true }),
      concert({ titleHtml: 'Noun', ticketHtml: 'SOLD OUT', ticketUrl: '', soldOut: true }),
    ],
  },
};

export default meta;
type Story = StoryObj<typeof ConcertsTable>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const [, first, second, third] = within(canvasElement).getAllByRole('row');
    await expect(within(first).getByText('Winter Classic').tagName).toBe('I');
    await expect(second.lastElementChild).toHaveClass('soldout');
    // PHP only styles sold-out shows that have a link.
    await expect(third.lastElementChild).not.toHaveClass('soldout');
  },
};

export const Mobile: Story = { globals: mobile };

export const Empty: Story = { args: { concerts: [] } };
