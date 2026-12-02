// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';

vi.mock('@payloadcms/ui', () => ({
  Gutter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useDocumentInfo: vi.fn(),
}));
vi.mock('../shared/LoadingSpinner', () => ({ LoadingSpinner: () => <div>Loading…</div> }));
vi.mock('../shared/EmptyState', () => ({
  EmptyState: ({ message }: { message: string }) => <div>{message}</div>,
}));

const { useDocumentInfo } = await import('@payloadcms/ui');
const { PollResultsTab } = await import('./PollResultsTab');

const RESULTS = {
  voters: 12,
  categories: [
    {
      id: '13',
      name: 'Songs of the Year',
      ballots: 12,
      nominees: [
        { rank: 1, name: 'Wet Leg - catch these fists', votes: 9 },
        { rank: 2, name: 'Pulp - Spike Island', votes: 0 },
      ],
      writeIns: [{ rank: 1, name: 'Fat Dog - Woof', votes: 2 }],
    },
    {
      id: '14',
      name: 'TV Dramas',
      ballots: 0,
      nominees: [{ rank: 1, name: 'Severance', votes: 0 }],
      writeIns: [],
    },
  ],
};

const ENTRANTS = {
  entrants: [
    {
      id: '1',
      name: 'Pat Q',
      email: 'pat@example.com',
      phone: '555-0100',
      hometown: 'Ardmore',
      newsletter: false,
      voted: 1,
      ballot: [
        {
          category: 'Songs of the Year',
          picks: ['Wet Leg - catch these fists'],
          writeIn: 'Fat Dog - Woof',
        },
      ],
    },
    {
      id: '2',
      name: 'Sam R',
      email: 'sam@example.com',
      phone: '',
      hometown: '',
      newsletter: true,
      voted: 0,
      ballot: [],
    },
  ],
};

describe('PollResultsTab', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.mocked(useDocumentInfo).mockReturnValue({ id: 2 } as never);
    fetchMock.mockReset().mockImplementation(async (url: string) => ({
      ok: true,
      json: async () => (String(url).endsWith('/entrants') ? ENTRANTS : RESULTS),
    }));
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows each category with its ballots and leader, and the nominees ranked', async () => {
    render(<PollResultsTab />);

    const songs = (await screen.findByText('Songs of the Year')).closest('details')!;
    expect(songs).toHaveTextContent('12 ballots · #1 Wet Leg - catch these fists (9)');
    const rows = within(within(songs).getByRole('table', { name: 'Nominees' })).getAllByRole('row');
    expect(rows.map((row) => row.textContent)).toEqual([
      'RankNameVotes',
      '1Wet Leg - catch these fists9',
      '2Pulp - Spike Island0',
    ]);
    expect(within(songs).getByRole('table', { name: 'Write-ins' })).toHaveTextContent(
      'Fat Dog - Woof',
    );
    expect(screen.getByText('TV Dramas').closest('details')).toHaveTextContent('0 ballots');
    expect(screen.getByText('TV Dramas').closest('details')).not.toHaveTextContent('#1');
    expect(screen.getByText(/12 voters/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/year-end-polls/2/results-data', {
      credentials: 'include',
    });
  });

  it('links the spreadsheet download', async () => {
    render(<PollResultsTab />);

    expect(await screen.findByRole('link', { name: 'Download results (CSV)' })).toHaveAttribute(
      'href',
      '/api/year-end-polls/2/results',
    );
  });

  it('loads prize entrants only when that section is opened, and shows their picks', async () => {
    render(<PollResultsTab />);
    await screen.findByText('Songs of the Year');
    expect(fetchMock).not.toHaveBeenCalledWith('/api/year-end-polls/2/entrants', expect.anything());

    const section = screen.getByText('Prize entrants and their ballots').closest('details')!;
    section.open = true;
    fireEvent(section, new Event('toggle'));

    const pat = (await screen.findByText('Pat Q')).closest('details')!;
    expect(pat).toHaveTextContent('pat@example.com · Ardmore · voted in 1 category');
    expect(pat).toHaveTextContent('Songs of the Year');
    expect(
      within(pat)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['Wet Leg - catch these fists', 'Write-in: Fat Dog - Woof']);
    expect(screen.getByText('Sam R').closest('details')).toHaveTextContent('voted in 0 categories');
  });

  it('filters entrants by name or email', async () => {
    render(<PollResultsTab />);
    await screen.findByText('Songs of the Year');
    const section = screen.getByText('Prize entrants and their ballots').closest('details')!;
    section.open = true;
    fireEvent(section, new Event('toggle'));
    await screen.findByText('Pat Q');

    fireEvent.change(screen.getByLabelText('Find an entrant'), { target: { value: 'SAM@' } });

    await waitFor(() => expect(screen.queryByText('Pat Q')).not.toBeInTheDocument());
    expect(screen.getByText('Sam R')).toBeInTheDocument();
    expect(screen.getByText('1 entrant of 2')).toBeInTheDocument();
  });

  it('says so when the results cannot be loaded', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 403, json: async () => ({}) });
    render(<PollResultsTab />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the results.');
  });

  it('asks to save a poll that has no id yet', () => {
    vi.mocked(useDocumentInfo).mockReturnValue({ id: undefined } as never);
    render(<PollResultsTab />);

    expect(screen.getByText('Save the poll to see its results.')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
