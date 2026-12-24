import type { ChartEntry } from '../../content/top11';
import type { YearEndPoll } from '../../content/yearEndPoll';

export const entries: ChartEntry[] = [
  { place: 'T-1', artist: 'Metric', title: 'Leave You On A High', noteHtml: '' },
  { place: 'T-1', artist: 'Kurt Vile', title: 'Holiday OKV', noteHtml: '<p>(new)</p>' },
  { place: '3', artist: 'Caroline Rose', title: 'Valery', noteHtml: '<p>(pinch hitter)</p>' },
];

export const poll: YearEndPoll = {
  name: 'Year End Poll 2026',
  banner: null,
  voting: 'open',
  opensOn: 'Monday, November 30',
  introHtml: '<p>Pick all of your favorite music, movies and TV from 2026!</p>',
  closedHtml: '<p>Voting is now closed. Tune in for the countdown!</p>',
};
