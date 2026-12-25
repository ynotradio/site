/**
 * The contact form contains the visitor's own browser details, and Madness counts down to live
 * matches, so neither can be shared between visitors.
 */
const NEVER_SHARED = /^\/(contact|madness|partials\/madness)$/;

/**
 * Lets Netlify answer most visits without running the site or querying the database. Editors see
 * changes within about two minutes. Browsers always check for a new copy.
 */
export const cacheHeaders = (pathname: string, status: number): Record<string, string> => {
  if (status !== 200 || NEVER_SHARED.test(pathname.replace(/\/$/, ''))) {
    return { 'Cache-Control': 'private, no-store' };
  }
  const seconds = pathname.startsWith('/partials/') ? 15 : 60;
  return {
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'Netlify-CDN-Cache-Control': `public, durable, max-age=${seconds}, stale-while-revalidate=${seconds}`,
  };
};
