import { STATION_TIME_ZONE } from '@repo/payload/src/utils/stationDate';
import { cloudinaryUrl } from '../lib/cloudinary';
import { payloadClient } from './client';

export type YearEndPoll = {
  name: string;
  banner: { url: string; alt: string } | null;
  voting: 'upcoming' | 'open' | 'closed';
  /** "Monday, November 30" */
  opensOn: string;
  introHtml: string;
  closedHtml: string;
};

type PollDoc = {
  name: string;
  status: string;
  votingOpensAt?: string | null;
  votingClosesAt?: string | null;
  bannerImage?: { filename?: string | null; alt?: string | null } | number | null;
  introHtml?: string | null;
  closedHtml?: string | null;
};

const votingState = (poll: PollDoc, now: Date): YearEndPoll['voting'] => {
  if (poll.status !== 'open') return 'closed';
  if (poll.votingOpensAt && now < new Date(poll.votingOpensAt)) return 'upcoming';
  if (poll.votingClosesAt && now > new Date(poll.votingClosesAt)) return 'closed';
  return 'open';
};

const formatDay = (iso: string): string =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: STATION_TIME_ZONE,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(iso));

/** The intro and closing text are HTML from trusted editors, printed as written. */
export const toYearEndPoll = (doc: PollDoc, now = new Date()): YearEndPoll => {
  const url = cloudinaryUrl(doc.bannerImage);
  const alt = typeof doc.bannerImage === 'object' ? doc.bannerImage?.alt : '';
  return {
    name: doc.name,
    banner: url ? { url, alt: alt || doc.name } : null,
    voting: votingState(doc, now),
    opensOn: doc.votingOpensAt ? formatDay(doc.votingOpensAt) : '',
    introHtml: doc.introHtml ?? '',
    closedHtml: doc.closedHtml ?? '',
  };
};

/** Mirrors PostgresYearEndPoll::poll(): the open poll, or else the newest closed one. */
export const getYearEndPoll = async (): Promise<YearEndPoll | null> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'year-end-polls',
    where: { status: { in: ['open', 'closed'] } },
    sort: '-year',
    pagination: false,
    depth: 1,
    select: {
      name: true,
      status: true,
      votingOpensAt: true,
      votingClosesAt: true,
      bannerImage: true,
      introHtml: true,
      closedHtml: true,
    },
    populate: { media: { filename: true, alt: true } },
  });
  const polls = docs as unknown as PollDoc[];
  const poll = polls.find(({ status }) => status === 'open') ?? polls[0];
  return poll ? toYearEndPoll(poll) : null;
};
