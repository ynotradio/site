import { detectEmbedType, type EmbedType } from '@repo/payload/src/features/embed/utils';
import { escapeHtml } from './escapeHtml';

/** Fields of Payload's embed block. */
export type EmbedFields = {
  url?: string | null;
  caption?: string | null;
  hideCoverImage?: boolean | null;
  miniPlayer?: boolean | null;
  layoutOverride?: string | null;
  heightOverride?: number | null;
};

const AUDIO_HEIGHT: Partial<Record<EmbedType, number>> = {
  mixcloud: 120,
  opendrive: 60,
  soundcloud: 120,
  live365: 156,
};

const audioHeight = (type: EmbedType, src: string): number =>
  type === 'mixcloud' && new URL(src).searchParams.get('mini') === '1'
    ? 60
    : (AUDIO_HEIGHT[type] ?? 152);

/** Mirrors renderLexicalEmbedBlock(). The sizes and classes are styled in src/style. */
export const embedHtml = (fields: EmbedFields): string => {
  const url = (fields.url ?? '').trim();
  if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) return '';

  const { type, embedUrl } = detectEmbedType(url, {
    hideCoverImage: fields.hideCoverImage !== false,
    miniPlayer: fields.miniPlayer === true,
  });
  const override = ['audio', 'video'].includes(fields.layoutOverride ?? '');
  const isVideo = override
    ? fields.layoutOverride === 'video'
    : type === 'youtube' || type === 'vimeo';

  const title = escapeHtml(fields.caption || (isVideo ? 'Video player' : 'Audio player'));
  const attributes = `src="${escapeHtml(embedUrl)}" title="${title}" loading="lazy" allowfullscreen allow="autoplay; encrypted-media; fullscreen; picture-in-picture"`;
  const player = isVideo
    ? `<div class="embed embed--video"><iframe ${attributes}></iframe></div>`
    : `<iframe class="embed embed--${type}" width="100%" height="${fields.heightOverride || audioHeight(type, embedUrl)}" ${attributes}></iframe>`;
  const caption = fields.caption
    ? `<p class="embed-caption">${escapeHtml(fields.caption)}</p>`
    : '';
  return player + caption;
};
