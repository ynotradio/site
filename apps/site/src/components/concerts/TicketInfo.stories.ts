import { expect, within } from 'storybook/test';
import type { Meta, StoryObj } from '../../lib/story';
import TicketInfo from './TicketInfo.astro';

const meta: Meta<typeof TicketInfo> = {
  title: 'Concerts/TicketInfo',
  component: TicketInfo,
  args: { ticketUrl: '' },
};

export default meta;
type Story = StoryObj<typeof TicketInfo>;

export const Linked: Story = {
  args: { ticketHtml: 'Buy Tickets', ticketUrl: 'https://tickets.example/1' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Buy Tickets' })).toHaveAttribute(
      'href',
      'https://tickets.example/1',
    );
  },
};

export const Unlinked: Story = {
  args: { ticketHtml: 'Tickets at the door' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Tickets at the door');
    await expect(canvasElement.querySelector('a')).toBeNull();
  },
};

export const TwoLines: Story = {
  args: { ticketHtml: 'SOLD OUT<br>2nd show added', ticketUrl: 'https://tickets.example/1' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('a br')).toBeInTheDocument();
  },
};
