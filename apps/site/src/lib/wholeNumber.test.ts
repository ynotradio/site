import { describe, expect, it } from 'vitest';
import { wholeNumber } from './wholeNumber';

describe('wholeNumber', () => {
  it('reads an id', () => {
    expect(wholeNumber('427')).toBe(427);
  });

  it.each([null, '', '-1', '1.5', 'abc', '2147483648'])('is 0 for %s', (value) => {
    expect(wholeNumber(value)).toBe(0);
  });
});
