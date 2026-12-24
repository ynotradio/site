import type { Album, CdReview, PastReview } from '../../content/cdOfTheWeek';

const cover = (color: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='100%25' height='100%25' fill='%23${color}'/%3E%3C/svg%3E`;

export const album: Album = {
  artist: 'Noun',
  title: 'Holy Hell',
  label: 'Don Giovanni',
  coverUrl: cover('c33'),
};

export const review: CdReview = {
  album,
  artistUrl: 'https://noun.example',
  reviewHtml:
    '<p>Marissa Paternoster’s <strong>solo project</strong> is as loud as her band.</p><p>“Holy Hell” opens the album at full speed.</p>',
  reviewer: 'Joey O.',
};

export const pastReviews: PastReview[] = ['c33', '36c', '393', '963', '639'].map((color, i) => ({
  id: 100 - i,
  date: '2027-01-04',
  album: { ...album, title: `Album ${i + 1}`, coverUrl: cover(color) },
}));
