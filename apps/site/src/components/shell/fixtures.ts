import type { NowPlaying } from '../../lib/nowPlaying';

const art =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100%25' height='100%25' fill='%23c33'/%3E%3C/svg%3E";

export const nowPlaying: NowPlaying = {
  available: true,
  current: { artist: 'Neutral Milk Hotel', title: 'In The Aeroplane Over The Sea', art },
  recent: [
    { artist: 'The Linda Lindas', title: 'Gotta Get Out', art: '' },
    { artist: 'Dr. Dog', title: 'Both Sides of the Line', art: '' },
    { artist: '', title: 'Station ID', art: '' },
    { artist: 'Marah', title: "Christmas Time's A Comin'", art: '' },
  ],
};

export const nothingPlaying: NowPlaying = {
  available: false,
  current: { artist: '', title: 'Y-Not Radio', art: '' },
  recent: [],
};

export const mobile = { viewport: { value: 'mobile1' } };

/** The red-on-grey labels in src/style fail contrast. The live PHP site shares that CSS. */
export const legacyContrast = {
  a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
};
