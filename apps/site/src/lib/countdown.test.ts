import { describe, expect, it } from 'vitest';
import { formatCountdown } from './countdown';

describe('formatCountdown', () => {
  it.each([
    [330_000, '05:30'],
    [3_930_999, '01:05:30'],
    [999, '00:00'],
    [-5000, '00:00'],
  ])('%i ms is %s', (ms, expected) => {
    expect(formatCountdown(ms)).toBe(expected);
  });
});
