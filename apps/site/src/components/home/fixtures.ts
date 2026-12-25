import type { FrontPageStory } from '../../content/stories';

const imageUrl =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect width='100%25' height='100%25' fill='%23c33'/%3E%3C/svg%3E";

export const story: FrontPageStory = {
  headline: 'Support Y-Not Radio',
  imageUrl,
  linkUrl: '/donate',
  bodyHtml:
    '<p>If you love Y-Not Radio, please help the station reach its monthly fundraising goal of <strong>$1000</strong>.</p>',
};

export const stories: FrontPageStory[] = [
  story,
  { ...story, headline: 'Top 11 @ 11: Vote now' },
  { ...story, headline: 'Rodney Anonymous Tells You How To Live', linkUrl: '/rodney' },
  { ...story, headline: 'Words With Nerds', bodyHtml: '<p>Listen any time.</p>' },
  { ...story, headline: 'CD of The Week' },
];
