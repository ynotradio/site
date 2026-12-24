import type { Dj } from '../../content/djs';

const photo = (color: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100%25' height='100%25' fill='%23${color}'/%3E%3C/svg%3E`;

export const dj: Dj = {
  name: 'Josh T. Landow',
  photoUrl: photo('c33'),
  showsHtml: '<p>Weekdays 10am-2pm<br />Sundays 5pm</p>',
  email: 'josh@example.com',
  link: { text: 'Follow Josh', url: 'https://social.example/josh' },
};

export const djs: Dj[] = [
  dj,
  { ...dj, name: 'Joey O.', photoUrl: photo('36c'), link: null },
  { ...dj, name: 'Robert Drake', photoUrl: photo('393'), showsHtml: '' },
];
