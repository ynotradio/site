import type { ScheduleDay } from '../../content/schedule';

export const days: ScheduleDay[] = [
  {
    label: 'Saturday - 01/02/27',
    shows: [
      { time: '9AM - 12PM', hostHtml: 'Joey O.', noteHtml: '' },
      {
        time: '12PM - 1:30PM',
        hostHtml: '<i>Sounds Canadian</i> w/ Joshua X',
        noteHtml: '<em>Holiday special</em>',
      },
    ],
  },
  {
    label: 'Sunday - 01/03/27',
    shows: [{ time: 'All Day', hostHtml: 'Y-Not on Shuffle', noteHtml: '' }],
  },
];
