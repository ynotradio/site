import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import '../../../src/style/grid.css';
import '../../../src/style/typography.css';
import '../../../src/style/table.css';
import { ConcertsTable } from './ConcertsTable';

const meta: Meta<typeof ConcertsTable> = {
  title: 'Site/ConcertsTable',
  component: ConcertsTable,
  args: {
    concerts: [
      {
        id: 1,
        date: 'Sun 12/13',
        titleHtml: "Strand of Oaks' <i>Winter Classic</i> (solo)",
        artists: 'Strand of Oaks',
        venue: "Johnny Brenda's",
        ticketInfo: 'Tickets Available',
        ticketUrl: 'https://tickets.example.com/1',
        soldOut: false,
      },
      {
        id: 2,
        date: 'Sun 12/13',
        titleHtml: '',
        artists: 'Bouncing Souls',
        venue: 'Union Transfer',
        ticketInfo: 'SOLD OUT',
        ticketUrl: 'https://tickets.example.com/2',
        soldOut: true,
      },
      {
        id: 3,
        date: 'Thu 12/31',
        titleHtml: '',
        artists: 'Noun',
        venue: "God's Automatic Body",
        ticketInfo: 'Tickets At The Door',
        ticketUrl: '',
        soldOut: false,
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof ConcertsTable>;

export const Default: Story = {};

export const Empty: Story = { args: { concerts: [] } };
