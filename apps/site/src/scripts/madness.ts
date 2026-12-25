import { formatCountdown } from '../lib/countdown';
import { swapLiveElements } from './refreshNowPlaying';

const REFRESH_MS = 10_000;
/** Gives the last votes time to be counted. */
const RELOAD_DELAY_MS = 4000;

export const startCountdown = (timer: HTMLElement) => {
  const end = new Date(timer.dataset.endsAt ?? '').getTime();
  const tick = () => {
    const left = end - Date.now();
    if (left > 0) {
      timer.textContent = formatCountdown(left);
      setTimeout(tick, 1000);
    } else {
      timer.textContent = 'Match Over';
      setTimeout(() => window.location.reload(), RELOAD_DELAY_MS);
    }
  };
  tick();
};

/** Keeps the scores current while a match is being played. */
export const startScoreRefresh = () => {
  setInterval(async () => {
    if (document.hidden) return;
    const res = await fetch('/partials/madness').catch(() => null);
    if (res?.status === 200) swapLiveElements(await res.text());
  }, REFRESH_MS);
};
