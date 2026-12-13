import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SiteHeader, type SiteHeaderProps } from './SiteHeader';

vi.mock('next/navigation', () => ({ usePathname: () => '/concerts' }));

const props: SiteHeaderProps = {
  legacyUrl: 'https://www.ynotradio.net',
  nav: [
    { href: 'https://www.ynotradio.net/index.php', route: '/index', title: 'Home' },
    { href: '/concerts', route: '/concerts', title: 'Concerts' },
  ],
  onAir: 'Lunch w/ Josh',
  nowPlaying: {
    available: true,
    current: { artist: 'Band', title: 'Song' },
    recent: [{ artist: 'A', title: 'B' }],
  },
  headerImage: '/header.png',
  logoImage: '/logo.svg',
};

describe('SiteHeader', () => {
  it('marks the current route active in both navs', () => {
    render(<SiteHeader {...props} />);
    const links = screen.getAllByRole('link', { name: 'Concerts', hidden: true });
    expect(links).toHaveLength(2);
    links.forEach((link) => expect(link).toHaveClass('active'));
    expect(links[1]).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass('active');
  });

  it('shows on-air and the now-playing marquee', () => {
    render(<SiteHeader {...props} />);
    expect(document.querySelector('#on-air')).toHaveTextContent('Lunch w/ Josh');
    expect(document.querySelector('.np-marquee__text')).toHaveTextContent('Band – Song');
  });

  it('falls back to the station tagline when now playing is unavailable', () => {
    render(
      <SiteHeader
        {...props}
        onAir=""
        nowPlaying={{ available: false, current: { artist: '', title: 'Y-Not Radio' }, recent: [] }}
      />,
    );
    expect(document.querySelector('.np-marquee__text')).toHaveTextContent(
      "Y-Not Radio — Philadelphia's Real Alternative",
    );
    expect(document.querySelector('#on-air')).toBeNull();
    expect(screen.getByText('Track history unavailable')).toBeInTheDocument();
  });

  it('opens the drawer, locks the body, and closes on Escape', () => {
    render(<SiteHeader {...props} />);
    const drawer = document.querySelector('#mobile-drawer');
    fireEvent.click(screen.getByRole('button', { name: /Menu/ }));
    expect(drawer).toHaveAttribute('aria-hidden', 'false');
    expect(document.body).toHaveClass('drawer-open');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(drawer).toHaveAttribute('aria-hidden', 'true');
    expect(document.body).not.toHaveClass('drawer-open');
  });

  it('toggles the recently played panel', () => {
    render(<SiteHeader {...props} />);
    const onAirButton = screen.getByRole('button', { name: /On Air/ });
    fireEvent.click(onAirButton);
    expect(onAirButton).toHaveAttribute('aria-expanded', 'true');
    expect(document.querySelector('#np-panel')).toHaveClass('is-open');
  });
});
