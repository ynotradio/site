import { describe, expect, it } from 'vitest';
import { pageNumbers } from './pagination';

const shown = (page: number, last: number) =>
  pageNumbers(page, last)
    .map((number) => number ?? '…')
    .join(' ');

describe('pageNumbers', () => {
  it.each([
    [1, 1, '1'],
    [5, 12, '1 2 3 4 5 6 7 8 9 10 11 12'],
    [1, 106, '1 2 3 4 5 6 7 8 9 … 105 106'],
    [6, 106, '1 2 3 4 5 6 7 8 9 … 105 106'],
    [7, 106, '1 2 … 4 5 6 7 8 9 10 … 105 106'],
    [99, 106, '1 2 … 96 97 98 99 100 101 102 … 105 106'],
    [100, 106, '1 2 … 98 99 100 101 102 103 104 105 106'],
    [106, 106, '1 2 … 98 99 100 101 102 103 104 105 106'],
  ])('page %i of %i', (page, last, expected) => {
    expect(shown(page, last)).toBe(expected);
  });
});
