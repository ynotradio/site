import type { StaffPick } from '../../content/staffPicks';

export const banner = {
  alt: 'Year End Poll: Top 226 of 2026',
  url: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='175'%3E%3Crect width='100%25' height='100%25' fill='%23c33'/%3E%3C/svg%3E",
};

export const pick: StaffPick = {
  name: 'Joshua X',
  showName: 'Sounds Canadian',
  details: ['Host', 'Tuesdays, 8pm'],
  songs: [
    { artist: 'The Beths', title: 'Metal' },
    { artist: '', title: 'Untitled' },
  ],
  albums: [{ artist: 'Wednesday', title: 'Bleeds' }],
  playerUrls: ['songs', 'albums'].map(
    (show) =>
      `https://player-widget.mixcloud.com/widget/iframe/?mini=1&feed=%2Fynotradio%2F${show}%2F`,
  ),
};
