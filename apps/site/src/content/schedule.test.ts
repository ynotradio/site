import { describe, expect, it, vi } from 'vitest';
import { payloadClient } from './client';
import { formatDay, formatTime, getUpcomingSchedule, groupByDay } from './schedule';

vi.mock('./client', () => ({ payloadClient: vi.fn() }));

const day = (date: string) => `2027-01-${date}T12:00:00.000Z`;
const note = (...paragraphs: string[]) =>
  ({
    root: {
      type: 'root',
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        children: [{ type: 'text', text, format: 0 }],
      })),
    },
  }) as never;

describe('formatTime', () => {
  it.each([
    ['00:00', '12AM'],
    ['09:00:00', '9AM'],
    ['12:00', '12PM'],
    ['13:05', '1:05PM'],
    ['23:30:00', '11:30PM'],
  ])('%s → %s', (time, expected) => {
    expect(formatTime(time)).toBe(expected);
  });
});

describe('formatDay', () => {
  it('matches PHP', () => {
    expect(formatDay(day('02'))).toBe('Saturday - 01/02/27');
  });
});

describe('groupByDay', () => {
  it('groups shows by day and stops after the given number of days', () => {
    const days = groupByDay(
      [
        { date: day('02'), startTime: '09:00', endTime: '12:00', host: { displayName: 'A & B' } },
        { date: day('02'), startTime: '12:00', endTime: '00:00', name: '<i>Shuffle</i>' },
        { date: day('03'), startTime: '00:00', endTime: '00:00:00', note: note('One', 'Two') },
        { date: day('04'), startTime: '00:00', endTime: '01:00' },
      ],
      2,
    );
    expect(days).toEqual([
      {
        label: 'Saturday - 01/02/27',
        shows: [
          { time: '9AM - 12PM', hostHtml: 'A &amp; B', noteHtml: '' },
          { time: '12PM - 12AM', hostHtml: '<i>Shuffle</i>', noteHtml: '' },
        ],
      },
      {
        label: 'Sunday - 01/03/27',
        shows: [{ time: 'All Day', hostHtml: '', noteHtml: 'One<br />Two' }],
      },
    ]);
  });
});

describe('getUpcomingSchedule', () => {
  it('starts from the station day, not the UTC day', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(payloadClient).mockResolvedValue({ find } as never);
    await getUpcomingSchedule(new Date('2027-01-03T02:00:00Z'));
    expect(find.mock.calls[0][0]).toMatchObject({
      where: { date: { greater_than_equal: day('02') } },
      sort: ['date', 'startTime', 'id'],
    });
  });
});
