const REFRESH_MS = 30_000;

/** Swaps each [data-live] element on the page for its fresh copy in the HTML given. */
export const swapLiveElements = (html: string) => {
  const fresh = new DOMParser().parseFromString(html, 'text/html');
  fresh.querySelectorAll<HTMLElement>('[data-live]').forEach((next) => {
    const current = document.querySelector(`[data-live="${next.dataset.live}"]`);
    // Replacing unchanged text would restart the marquee.
    if (current && current.outerHTML !== next.outerHTML) current.replaceWith(next);
  });
};

export const startNowPlayingRefresh = () => {
  setInterval(async () => {
    if (document.hidden) return;
    const res = await fetch('/partials/now-playing').catch(() => null);
    if (res?.status === 200) swapLiveElements(await res.text());
  }, REFRESH_MS);
};
