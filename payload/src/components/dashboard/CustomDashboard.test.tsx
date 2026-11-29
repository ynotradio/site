// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import {
  CustomDashboard,
  isMrmTileActive,
  isYearEndPollTileActive,
  type MrmTournament,
} from './CustomDashboard';

// Mock the Payload UI hook
vi.mock('@payloadcms/ui', () => ({
  useConfig: vi.fn(),
}));

// Mock Next.js Link component
vi.mock('next/link', () => ({
  default: ({ href, children, className }: any) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

const { useConfig } = await import('@payloadcms/ui');

function makePayloadResponse(docs: MrmTournament[]): Promise<Response> {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ docs }),
  } as Response);
}

describe('isYearEndPollTileActive', () => {
  const june = new Date('2026-06-15T12:00:00Z');

  it('is active October through January', () => {
    expect(isYearEndPollTileActive([], new Date('2026-10-01T12:00:00Z'))).toBe(true);
    expect(isYearEndPollTileActive([], new Date('2027-01-20T12:00:00Z'))).toBe(true);
    expect(isYearEndPollTileActive([], new Date('2027-02-10T12:00:00Z'))).toBe(false);
  });

  it('is active off-season when a poll is in draft or open', () => {
    expect(isYearEndPollTileActive([{ status: 'draft' }], june)).toBe(true);
    expect(isYearEndPollTileActive([{ status: 'open' }], june)).toBe(true);
    expect(isYearEndPollTileActive([{ status: 'closed' }], june)).toBe(false);
  });
});

describe('isMrmTileActive', () => {
  const NOW = new Date('2025-03-15T12:00:00.000Z');
  const FUTURE = new Date('2025-04-01T00:00:00.000Z').toISOString();
  const PAST = new Date('2025-01-01T00:00:00.000Z').toISOString();
  const RECENT = new Date(NOW.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(); // 10 days ago
  const OLD = new Date(NOW.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString(); // 60 days ago

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns false for an empty array', () => {
    expect(isMrmTileActive([])).toBe(false);
  });

  it('returns true when a tournament is active', () => {
    expect(isMrmTileActive([{ status: 'active', startDate: PAST, updatedAt: OLD }])).toBe(true);
  });

  it('returns true when a tournament is upcoming (startDate in the future)', () => {
    expect(isMrmTileActive([{ status: 'draft', startDate: FUTURE, updatedAt: OLD }])).toBe(true);
  });

  it('returns true when a completed tournament was updated within 30 days', () => {
    expect(isMrmTileActive([{ status: 'complete', startDate: PAST, updatedAt: RECENT }])).toBe(
      true,
    );
  });

  it('returns false when a completed tournament was updated more than 30 days ago', () => {
    expect(isMrmTileActive([{ status: 'complete', startDate: PAST, updatedAt: OLD }])).toBe(false);
  });

  it('returns false for a draft tournament with a past startDate', () => {
    expect(isMrmTileActive([{ status: 'draft', startDate: PAST, updatedAt: OLD }])).toBe(false);
  });

  it('returns true when any tournament in the list meets the criteria', () => {
    expect(
      isMrmTileActive([
        { status: 'complete', startDate: PAST, updatedAt: OLD },
        { status: 'active', startDate: PAST, updatedAt: OLD },
      ]),
    ).toBe(true);
  });
});

describe('CustomDashboard', () => {
  beforeEach(() => {
    vi.mocked(useConfig).mockReturnValue({
      config: {
        routes: {
          admin: '/admin',
        },
      },
    } as any);
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(makePayloadResponse([])));
    // Outside Year End Poll season, so only the tiles under test appear.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('Year End Poll tile', () => {
    it('shows during poll season with links to polls, categories and staff picks', async () => {
      vi.setSystemTime(new Date('2026-11-20T12:00:00Z'));
      await act(async () => {
        render(<CustomDashboard />);
      });
      await waitFor(() => expect(screen.getByText('Year End Poll')).toBeInTheDocument());
      expect(screen.getByText('Polls').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/year-end-polls',
      );
      expect(screen.getByText('Categories').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/year-end-poll-categories',
      );
      expect(screen.getByText('Staff Picks').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/year-end-staff-picks',
      );
    });

    it('is hidden off-season when no poll is in draft or open', async () => {
      await act(async () => {
        render(<CustomDashboard />);
      });
      expect(screen.queryByText('Year End Poll')).not.toBeInTheDocument();
    });
  });

  describe('header', () => {
    it('renders the dashboard title', () => {
      render(<CustomDashboard />);
      expect(screen.getByText('YNotRadio.net Admin')).toBeInTheDocument();
    });
  });

  describe('primary collections', () => {
    it('renders all 9 primary collection cards', () => {
      render(<CustomDashboard />);

      expect(screen.getByText('Posts')).toBeInTheDocument();
      expect(screen.getByText('New Music')).toBeInTheDocument();
      expect(screen.getByText('CD of the Week')).toBeInTheDocument();
      expect(screen.getByText('Concerts')).toBeInTheDocument();
      expect(screen.getByText('On Demand')).toBeInTheDocument();
      expect(screen.getByText('Schedule')).toBeInTheDocument();
      expect(screen.getByText('DJs')).toBeInTheDocument();
      expect(screen.getByText('Top 11')).toBeInTheDocument();
      expect(screen.getByText('Pages')).toBeInTheDocument();
    });

    it('renders primary collection descriptions', () => {
      render(<CustomDashboard />);

      expect(
        screen.getByText(
          'Add or edit front-page stories. Set date ranges to control when they appear.',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Add songs and toggle "Feature on New Music" to update the New Music page.',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Pick an album, write a review, and set the date. Only one should be current.',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Add concert listings. Toggle "Featured" to promote shows on the homepage.',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Post archived recordings. Link audio files and tag the DJs and artists.'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Build the weekly schedule. Use Show Cloner to copy a week to new dates.'),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Manage DJ profiles. Toggle "On Air" to show or hide them on the website.',
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          'Run the weekly Top 11 contest: open voting, pick a winner, publish results.',
        ),
      ).toBeInTheDocument();
    });

    it('renders primary collection icons', () => {
      render(<CustomDashboard />);

      expect(screen.getByText('📰')).toBeInTheDocument();
      expect(screen.getByText('🎵')).toBeInTheDocument();
      expect(screen.getByText('💿')).toBeInTheDocument();
      expect(screen.getByText('🎸')).toBeInTheDocument();
      expect(screen.getByText('🎧')).toBeInTheDocument();
      expect(screen.getByText('📻')).toBeInTheDocument();
      expect(screen.getByText('🎙️')).toBeInTheDocument();
      expect(screen.getByText('🎶')).toBeInTheDocument();
    });

    it('applies correct CSS classes to primary cards', () => {
      const { container } = render(<CustomDashboard />);
      const primaryCards = container.querySelectorAll('.primary-card');
      expect(primaryCards).toHaveLength(9);
    });
  });

  describe('action links', () => {
    it('renders View All and Add New links for each primary collection', () => {
      render(<CustomDashboard />);

      expect(screen.getAllByText('View All')).toHaveLength(9);
      expect(screen.getAllByText('+ Add New')).toHaveLength(9);
    });

    it('generates correct View All href for each collection', () => {
      render(<CustomDashboard />);

      const viewAllLinks = screen.getAllByText('View All');
      const expectedSlugs = [
        'posts',
        'songs',
        'cdoftheweek',
        'concerts',
        'ondemand',
        'shows',
        'djs',
        'top11-contests',
        'pages',
      ];

      viewAllLinks.forEach((link, i) => {
        expect(link.closest('a')).toHaveAttribute('href', `/admin/collections/${expectedSlugs[i]}`);
      });
    });

    it('generates correct Add New href for each collection', () => {
      render(<CustomDashboard />);

      const addNewLinks = screen.getAllByText('+ Add New');
      const expectedSlugs = [
        'posts',
        'songs',
        'cdoftheweek',
        'concerts',
        'ondemand',
        'shows',
        'djs',
        'top11-contests',
        'pages',
      ];

      addNewLinks.forEach((link, i) => {
        expect(link.closest('a')).toHaveAttribute(
          'href',
          `/admin/collections/${expectedSlugs[i]}/create`,
        );
      });
    });

    it('applies the --add modifier class on Add New links', () => {
      render(<CustomDashboard />);

      const addNewLinks = screen.getAllByText('+ Add New');
      addNewLinks.forEach((link) => {
        expect(link.closest('a')).toHaveClass('primary-card-action--add');
      });
    });

    it('uses custom admin route from config for both link types', () => {
      vi.mocked(useConfig).mockReturnValue({
        config: { routes: { admin: '/custom-admin' } },
      } as any);

      render(<CustomDashboard />);

      const viewAll = screen.getAllByText('View All')[0].closest('a');
      expect(viewAll).toHaveAttribute('href', '/custom-admin/collections/posts');

      const addNew = screen.getAllByText('+ Add New')[0].closest('a');
      expect(addNew).toHaveAttribute('href', '/custom-admin/collections/posts/create');
    });

    it('falls back to /admin when config is missing', () => {
      vi.mocked(useConfig).mockReturnValue({ config: undefined } as any);

      render(<CustomDashboard />);

      const viewAll = screen.getAllByText('View All')[0].closest('a');
      expect(viewAll).toHaveAttribute('href', '/admin/collections/posts');
    });
  });

  describe('secondary collections accordion', () => {
    it('is collapsed by default', () => {
      render(<CustomDashboard />);

      expect(screen.queryByText('Records')).not.toBeInTheDocument();
      expect(screen.queryByText('Artists')).not.toBeInTheDocument();
      expect(screen.queryByText('Venues')).not.toBeInTheDocument();
      expect(screen.queryByText('Advertisements')).not.toBeInTheDocument();
      expect(screen.queryByText('Media Files')).not.toBeInTheDocument();
    });

    it('has a toggle button with aria-expanded="false" by default', () => {
      render(<CustomDashboard />);

      const toggle = screen.getByRole('button', { name: /Supporting Content/i });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('expands when toggle is clicked', () => {
      render(<CustomDashboard />);

      fireEvent.click(screen.getByRole('button', { name: /Supporting Content/i }));

      expect(screen.getByText('Records')).toBeInTheDocument();
      expect(screen.getByText('Artists')).toBeInTheDocument();
      const peopleElements = screen.getAllByText('People');
      expect(peopleElements.length).toBeGreaterThan(0);
      expect(screen.getByText('Venues')).toBeInTheDocument();
      expect(screen.getByText('Advertisements')).toBeInTheDocument();
      expect(screen.getByText('Media Files')).toBeInTheDocument();
    });

    it('collapses again when toggle is clicked a second time', () => {
      render(<CustomDashboard />);

      const toggle = screen.getByRole('button', { name: /Supporting Content/i });
      fireEvent.click(toggle);
      expect(screen.getByText('Records')).toBeInTheDocument();

      fireEvent.click(toggle);
      expect(screen.queryByText('Records')).not.toBeInTheDocument();
    });

    it('updates aria-expanded when toggled', () => {
      render(<CustomDashboard />);

      const toggle = screen.getByRole('button', { name: /Supporting Content/i });
      expect(toggle).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-expanded', 'true');

      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-expanded', 'false');
    });

    it('renders chevron with open class when expanded', () => {
      const { container } = render(<CustomDashboard />);

      const chevron = container.querySelector('.section-toggle-chevron');
      expect(chevron).not.toHaveClass('section-toggle-chevron--open');

      fireEvent.click(screen.getByRole('button', { name: /Supporting Content/i }));
      expect(chevron).toHaveClass('section-toggle-chevron--open');
    });

    it('renders correct secondary collection groups when expanded', () => {
      render(<CustomDashboard />);
      fireEvent.click(screen.getByRole('button', { name: /Supporting Content/i }));

      const musicGroups = screen.getAllByText('Music');
      expect(musicGroups.length).toBeGreaterThan(0);
      expect(screen.getByText('Events')).toBeInTheDocument();
      expect(screen.getByText('Marketing')).toBeInTheDocument();
      expect(screen.getByText('Content')).toBeInTheDocument();
    });

    it('generates correct links for secondary collections when expanded', () => {
      render(<CustomDashboard />);
      fireEvent.click(screen.getByRole('button', { name: /Supporting Content/i }));

      expect(screen.getByText('Records').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/records',
      );
      expect(screen.getByText('Artists').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/artists',
      );
      expect(screen.getByText('Venues').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/venues',
      );
      expect(screen.getByText('Advertisements').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/ads',
      );
      expect(screen.getByText('Media Files').closest('a')).toHaveAttribute(
        'href',
        '/admin/collections/media',
      );
    });

    it('applies correct CSS classes to secondary cards when expanded', () => {
      const { container } = render(<CustomDashboard />);
      fireEvent.click(screen.getByRole('button', { name: /Supporting Content/i }));

      const secondaryCards = container.querySelectorAll('.secondary-card');
      expect(secondaryCards).toHaveLength(6);
    });

    it('does not render Year End Polls (temporarily hidden)', () => {
      render(<CustomDashboard />);
      fireEvent.click(screen.getByRole('button', { name: /Supporting Content/i }));

      expect(screen.queryByText('Year End Polls')).not.toBeInTheDocument();
      expect(screen.queryByText('Polls & Contests')).not.toBeInTheDocument();
    });
  });

  describe('section headings', () => {
    it('renders the Daily Content heading', () => {
      render(<CustomDashboard />);
      expect(screen.getByText('Daily Content')).toBeInTheDocument();
    });

    it('renders the Supporting Content heading', () => {
      render(<CustomDashboard />);
      expect(screen.getByText('Supporting Content')).toBeInTheDocument();
    });
  });

  describe('layout', () => {
    it('applies dashboard container class', () => {
      const { container } = render(<CustomDashboard />);
      expect(container.querySelector('.dashboard-container')).toBeInTheDocument();
    });
  });

  describe('Special Events section', () => {
    it('does not render the Special Events section when no active tournaments', () => {
      render(<CustomDashboard />);
      expect(screen.queryByText('Special Events')).not.toBeInTheDocument();
    });

    it('does not render the Modern Rock Madness tile when no active tournaments', () => {
      render(<CustomDashboard />);
      expect(screen.queryByText('Modern Rock Madness')).not.toBeInTheDocument();
    });

    it('renders the Special Events section when a tournament is active', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          makePayloadResponse([
            {
              status: 'active',
              startDate: '2025-03-10T00:00:00.000Z',
              updatedAt: '2025-03-11T00:00:00.000Z',
            },
          ]),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.getByText('Special Events')).toBeInTheDocument();
      });
    });

    it('renders the Modern Rock Madness tile when a tournament is active', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          makePayloadResponse([
            {
              status: 'active',
              startDate: '2025-03-10T00:00:00.000Z',
              updatedAt: '2025-03-11T00:00:00.000Z',
            },
          ]),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.getByText('Modern Rock Madness')).toBeInTheDocument();
        expect(screen.getByText('🏆')).toBeInTheDocument();
        expect(
          screen.getByText('Annual tournament - manage brackets, matches, and results'),
        ).toBeInTheDocument();
      });
    });

    it('renders correct links for the Modern Rock Madness tile', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          makePayloadResponse([
            {
              status: 'active',
              startDate: '2025-03-10T00:00:00.000Z',
              updatedAt: '2025-03-11T00:00:00.000Z',
            },
          ]),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        const viewAllLinks = screen.getAllByText('View All');
        const mrmViewAll = viewAllLinks.find((link) => {
          const href = link.closest('a')?.getAttribute('href');
          return href?.includes('modern-rock-madness-tournaments');
        });
        expect(mrmViewAll?.closest('a')).toHaveAttribute(
          'href',
          '/admin/collections/modern-rock-madness-tournaments',
        );

        expect(screen.getByText('Matches').closest('a')).toHaveAttribute(
          'href',
          '/admin/collections/modern-rock-madness-matches',
        );
      });
    });

    it('shows Special Events for an upcoming tournament', async () => {
      const future = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          makePayloadResponse([
            {
              status: 'draft',
              startDate: future,
              updatedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
            },
          ]),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.getByText('Special Events')).toBeInTheDocument();
      });
    });

    it('shows Special Events for a tournament completed within 30 days', async () => {
      const recent = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          makePayloadResponse([
            {
              status: 'complete',
              startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
              updatedAt: recent,
            },
          ]),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.getByText('Special Events')).toBeInTheDocument();
      });
    });

    it('hides Special Events for a tournament completed more than 30 days ago', async () => {
      const old = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          makePayloadResponse([
            {
              status: 'complete',
              startDate: old,
              updatedAt: old,
            },
          ]),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.queryByText('Special Events')).not.toBeInTheDocument();
      });
    });

    it('hides Special Events when fetch fails', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.queryByText('Special Events')).not.toBeInTheDocument();
      });
    });

    it('hides Special Events when response has no docs property', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockReturnValue(
          Promise.resolve({
            ok: true,
            json: () => Promise.resolve({}),
          } as Response),
        ),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.queryByText('Special Events')).not.toBeInTheDocument();
      });
    });
  });

  describe('Top 11 current contest shortcut', () => {
    const stubFetchByUrl = (top11Response: Promise<Response>) => {
      vi.stubGlobal(
        'fetch',
        vi
          .fn()
          .mockImplementation((url: string) => (url.startsWith('/api/top11-contests') ? top11Response : makePayloadResponse([]))),
      );
    };

    it("links straight to the newest contest's controls", async () => {
      stubFetchByUrl(
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ docs: [{ id: 42 }] }),
        } as Response),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      await waitFor(() => {
        expect(screen.getByText('This Week').closest('a')).toHaveAttribute(
          'href',
          '/admin/collections/top11-contests/42/controls',
        );
      });
      expect(fetch).toHaveBeenCalledWith('/api/top11-contests?limit=1&sort=-weekOf&depth=0');
    });

    it('omits the shortcut when there are no contests', async () => {
      stubFetchByUrl(
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ docs: [] }),
        } as Response),
      );

      await act(async () => {
        render(<CustomDashboard />);
      });

      expect(screen.queryByText('This Week')).not.toBeInTheDocument();
    });

    it('omits the shortcut when the request fails', async () => {
      stubFetchByUrl(Promise.reject(new Error('Network error')));

      await act(async () => {
        render(<CustomDashboard />);
      });

      expect(screen.queryByText('This Week')).not.toBeInTheDocument();
    });
  });
});
