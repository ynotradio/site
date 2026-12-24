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
