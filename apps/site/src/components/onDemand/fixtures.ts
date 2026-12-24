import type { Episode } from '../../content/onDemand';

export const episode: Episode = {
  id: 530,
  headline: 'The Beths in the Y-Not Studio',
  date: '10/30/26',
  imageUrl:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Crect width='100%25' height='100%25' fill='%23c33'/%3E%3C/svg%3E",
  noteHtml: '<p>Recorded before their show at Union Transfer.</p>',
  songs: 'Metal / Expert In A Dying Field',
  playerUrl: 'about:blank',
};

export const oldEpisode: Episode = {
  ...episode,
  id: 2,
  headline: 'Free Energy',
  date: '02/14/11',
  imageUrl: '',
  songs: '',
  playerUrl: '',
};
