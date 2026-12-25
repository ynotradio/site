const nameOf = (link: Element) => link.querySelector('.mixcloud-player__name');

/** The show's real name has its date. The link's address only has digits, like 11626. */
const loadName = async (link: HTMLAnchorElement) => {
  const res = await fetch(link.dataset.nameUrl ?? '').catch(() => null);
  const show = res?.ok ? await res.json().catch(() => null) : null;
  const name = nameOf(link);
  if (name && typeof show?.name === 'string') name.textContent = show.name;
};

const play = (link: HTMLAnchorElement) => {
  const player = document.createElement('iframe');
  player.className = 'mixcloud-player';
  player.title = nameOf(link)?.textContent ?? '';
  player.allow = 'autoplay; encrypted-media; fullscreen';
  player.style.height = link.style.height;
  player.src = link.dataset.player ?? '';
  link.replaceWith(player);
  player.focus();
};

/** Clicking a player link starts the show in place. Ctrl-click and the like still open Mixcloud. */
export const startMixcloudPlayers = () => {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a.mixcloud-player');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    play(link);
  });

  const visible = new IntersectionObserver((entries) => {
    entries
      .filter(({ isIntersecting }) => isIntersecting)
      .forEach(({ target }) => {
        visible.unobserve(target);
        loadName(target as HTMLAnchorElement);
      });
  });
  document
    .querySelectorAll('a.mixcloud-player[data-name-url]')
    .forEach((link) => visible.observe(link));
};
