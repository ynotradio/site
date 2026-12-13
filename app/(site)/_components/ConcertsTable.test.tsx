import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ConcertsTable } from './ConcertsTable';
import type { ConcertRow } from '../_lib/concerts';

const row = (overrides: Partial<ConcertRow>): ConcertRow => ({
  id: 1,
  date: 'Sat 01/02',
  titleHtml: '',
  artists: 'Band',
  venue: 'Union Transfer',
  ticketInfo: '$20',
  ticketUrl: '',
  soldOut: false,
  ...overrides,
});

describe('ConcertsTable', () => {
  it('renders the title HTML when present, artist names otherwise', () => {
    render(
      <ConcertsTable
        concerts={[
          row({ id: 1, titleHtml: '<strong>Tom &amp; Jerry</strong>' }),
          row({ id: 2, artists: 'A & B' }),
        ]}
      />,
    );
    expect(screen.getByText('Tom & Jerry').tagName).toBe('STRONG');
    expect(screen.getByText('A & B')).toBeInTheDocument();
  });

  it('links tickets and marks sold-out linked rows', () => {
    render(
      <ConcertsTable
        concerts={[row({ ticketInfo: 'SOLD OUT', ticketUrl: 'https://t.example', soldOut: true })]}
      />,
    );
    const link = screen.getByRole('link', { name: 'SOLD OUT' });
    expect(link).toHaveAttribute('href', 'https://t.example');
    expect(link.closest('td')).toHaveClass('soldout');
  });

  it('leaves unlinked sold-out rows unstyled, like the PHP page', () => {
    render(<ConcertsTable concerts={[row({ ticketInfo: 'SOLD OUT', soldOut: true })]} />);
    expect(screen.getByText('SOLD OUT').closest('td')).not.toHaveClass('soldout');
  });
});
