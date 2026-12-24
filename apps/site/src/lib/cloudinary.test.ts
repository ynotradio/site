import { describe, expect, it } from 'vitest';
import { cloudinaryUrl } from './cloudinary';

describe('cloudinaryUrl', () => {
  it('builds a transformed image URL', () => {
    expect(cloudinaryUrl({ filename: 'a.jpg' }, 'w_100', 'cloud')).toBe(
      'https://res.cloudinary.com/cloud/image/upload/w_100/a.jpg',
    );
  });

  it.each([null, undefined, 12, 'id', { filename: null }])('is empty for %s', (media) => {
    expect(cloudinaryUrl(media, 'w_100', 'cloud')).toBe('');
  });

  it('is empty without a cloud name', () => {
    expect(cloudinaryUrl({ filename: 'a.jpg' }, 'w_100', '')).toBe('');
  });
});
