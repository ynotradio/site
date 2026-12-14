import { getUpcomingConcerts } from '../../../shared/concerts.mjs';

// Runs once per build. Same view-model the Astro prototype renders per request.
export default () => getUpcomingConcerts();
