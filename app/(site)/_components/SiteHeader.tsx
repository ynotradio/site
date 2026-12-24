'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { NowPlaying } from '../_lib/shell';

export type NavItem = { href: string; route: string; title: string };

export type SiteHeaderProps = {
  legacyUrl: string;
  nav: NavItem[];
  onAir: string;
  nowPlaying: NowPlaying;
  headerImage: string;
  logoImage: string;
};

const trackLabel = ({ artist, title }: { artist: string; title: string }): string => [artist, title].filter(Boolean).join(' – ');

export const SiteHeader = ({
  legacyUrl,
  nav,
  onAir,
  nowPlaying,
  headerImage,
  logoImage,
}: SiteHeaderProps) => {
  const pathname = usePathname();
  const [panelOpen, setPanelOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', drawerOpen);
    if (!drawerOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const { current } = nowPlaying;
  const marquee = nowPlaying.available && trackLabel(current)
    ? trackLabel(current)
    : "Y-Not Radio — Philadelphia's Real Alternative";
  const isActive = (item: NavItem) => item.route === pathname;

  return (
    <>
      <header>
        <div className="header-bitmap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={headerImage} alt="logo" useMap="#Map" />
          <iframe
            src={`${legacyUrl}/partials/_now_playing.php`}
            name="iradiophillyplaylist"
            title="Now playing"
            scrolling="no"
            frameBorder="0"
            marginWidth={0}
            marginHeight={0}
            width="445"
            height="125"
          />
          <map name="Map">
            <area
              shape="rect"
              coords="20,5,310,150"
              href="http://www.ynotradio.net"
              alt="Y-Not Radio"
            />
            <area
              shape="rect"
              coords="340,10,452,85"
              href="https://player.live365.com/ynotradio"
              alt="Listen Live"
              target="_blank"
            />
            <area
              shape="rect"
              coords="337,93,447,102"
              href="https://api.live365.com/play/a54553.m3u"
              target="_blank"
              alt="iTunes"
            />
            <area
              shape="rect"
              coords="328,115,372,149"
              href="https://www.facebook.com/ynotradio"
              alt="facebook"
              target="_blank"
            />
            <area
              shape="rect"
              coords="382,115,410,149"
              href="http://twitter.com/ynotradio"
              alt="twitter"
              target="_blank"
            />
            <area
              shape="rect"
              coords="414,115,447,149"
              href={`${legacyUrl}/mobile.php`}
              alt="mobile"
            />
          </map>
        </div>
        <div className={`header-mobile${drawerOpen ? ' is-marquee-paused' : ''}`}>
          <a className="header-mobile__brand" href={nav[0]?.href} aria-label="Y-Not Radio home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoImage} alt="Y-Not Radio" />
          </a>
          <div className="header-mobile__actions" role="group" aria-label="Player controls">
            <a
              className="action-btn action-btn--live"
              href="https://player.live365.com/ynotradio"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="action-btn__icon" aria-hidden="true">
                ▶
              </span>
              <span className="action-btn__label">Listen Live</span>
            </a>
            <button
              type="button"
              className="action-btn action-btn--onair"
              aria-expanded={panelOpen}
              aria-controls="np-panel"
              onClick={() => setPanelOpen((open) => !open)}
            >
              <span className="action-btn__row">
                <span className="onair-dot" aria-hidden="true" />
                <span className="action-btn__eyebrow">On Air</span>
              </span>
              <span className="action-btn__row">
                <span className="action-btn__label">{onAir || 'Y-Not Radio'}</span>
                <span className="action-btn__chevron" aria-hidden="true">
                  ▾
                </span>
              </span>
            </button>
            <button
              type="button"
              className="action-btn action-btn--menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-drawer"
              onClick={() => setDrawerOpen(true)}
            >
              <span className="hamburger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="action-btn__label">Menu</span>
            </button>
          </div>
          <div id="np-panel" className={`np-panel${panelOpen ? ' is-open' : ''}`}>
            <div className="np-panel__inner">
              <span className="np-panel__eyebrow">Recently Played</span>
              <ol className="np-panel__list" data-recent-list>
                {nowPlaying.recent.length === 0 ? (
                  <li className="np-panel__empty">Track history unavailable</li>
                ) : (
                  nowPlaying.recent.map((t, i) => (
                    // eslint-disable-next-line react/no-array-index-key
                    <li key={i}>
                      <strong>{t.artist}</strong>
                      {t.artist && t.title ? <span className="np-panel__sep"> – </span> : null}
                      <em>{t.title}</em>
                    </li>
                  ))
                )}
              </ol>
            </div>
          </div>
          <div className="np-marquee" aria-live="off">
            <span className="np-marquee__badge">Now Playing</span>
            <div className="np-marquee__viewport">
              <span className="np-marquee__text">{marquee}</span>
            </div>
          </div>
        </div>
        {onAir ? <div id="on-air">{onAir}</div> : null}
      </header>
      <nav>
        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          aria-expanded="false"
        >
          <span>Menu</span>
        </button>
        <ul>
          {nav.map((item, i) => (
            <li key={item.route} className={i === nav.length - 1 ? 'last' : undefined}>
              <a href={item.href} className={isActive(item) ? 'active' : undefined}>
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div
        className={`mobile-drawer-overlay${drawerOpen ? ' is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="mobile-drawer"
        className="mobile-drawer"
        aria-hidden={!drawerOpen}
        aria-label="Site menu"
      >
        <div className="mobile-drawer__logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoImage} alt="Y-Not Radio" />
          <button
            type="button"
            className="mobile-drawer__close"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          >
            &times;
          </button>
        </div>
        {onAir ? (
          <div className="mobile-drawer__onair">
            <span className="mobile-drawer__onair-dot" aria-hidden="true" />
            On Air: {onAir}
          </div>
        ) : null}
        <div className="mobile-drawer__np">
          <span className="mobile-drawer__np-label">Now Playing</span>
          <span className="mobile-drawer__np-track">
            <strong>{current.artist}</strong>
            {current.artist && current.title ? ' – ' : null}
            <em>{current.title}</em>
          </span>
        </div>
        <nav className="mobile-drawer__nav" aria-label="Primary">
          {nav.map((item) => (
            <a
              key={item.route}
              href={item.href}
              className={isActive(item) ? 'active' : undefined}
              aria-current={isActive(item) ? 'page' : undefined}
            >
              {item.title}
            </a>
          ))}
        </nav>
        <div className="mobile-drawer__social">
          <a
            href="https://www.facebook.com/ynotradio"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            f
          </a>
          <a
            href="http://twitter.com/ynotradio"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter"
          >
            t
          </a>
        </div>
      </aside>
    </>
  );
};
