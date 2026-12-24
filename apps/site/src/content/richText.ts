import type { SerializedLinkNode } from '@payloadcms/richtext-lexical';
import {
  convertLexicalToHTML,
  type HTMLConvertersFunction,
} from '@payloadcms/richtext-lexical/html';
import type { SerializedEditorState } from 'lexical';
import { cloudinaryUrl } from '../lib/cloudinary';
import { embedHtml, type EmbedFields } from '../lib/embed';
import { escapeHtml } from '../lib/escapeHtml';
import { cleanLegacyMarkup } from '../lib/legacyMarkup';
import { contentUrl } from '../lib/site';

export type RichText = SerializedEditorState | null | undefined;

type Options = {
  /** Open every link in a new tab, whatever the editor chose. */
  linksInNewTab?: boolean;
};

type ImageNode = {
  value?: { filename?: string | null; alt?: string | null } | number | string | null;
  fields?: { alignment?: string; size?: string; linkUrl?: string | null } | null;
};

/** Mirrors renderLexicalUploadNode(). The classes are styled in src/style. */
const imageHtml = ({ value, fields }: ImageNode): string => {
  const src = cloudinaryUrl(value);
  if (!src) return '';
  const classes = [
    'lexical-image',
    ...[fields?.alignment, fields?.size]
      .filter((option) => ['left', 'right', 'center', 'sm', 'md'].includes(option ?? ''))
      .map((option) => `lexical-image--${option}`),
  ];
  const alt = typeof value === 'object' ? (value?.alt ?? '') : '';
  const image = `<img class="${classes.join(' ')}" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
  const linkUrl = contentUrl(fields?.linkUrl?.trim());
  return linkUrl
    ? `<a href="${escapeHtml(linkUrl)}" target="_blank" rel="noopener noreferrer">${image}</a>`
    : image;
};

const converters =
  ({ linksInNewTab }: Options): HTMLConvertersFunction =>
  ({ defaultConverters }) => ({
    ...defaultConverters,
    blocks: { embed: ({ node }: { node: { fields: EmbedFields } }) => embedHtml(node.fields) },
    upload: ({ node }) => imageHtml(node as ImageNode),
    text: (args) => {
      const { text } = defaultConverters;
      const html = typeof text === 'function' ? text(args) : '';
      const { $: state } = args.node as { $?: { fontSize?: string } };
      return state?.fontSize === 'small'
        ? `<span class="lexical-text--small">${html}</span>`
        : html;
    },
    link: (args) => {
      const { link } = defaultConverters;
      if (typeof link !== 'function') return '';
      const node = args.node as SerializedLinkNode;
      const newTab = linksInNewTab || node.fields.newTab;
      return link({ ...args, node: { ...node, fields: { ...node.fields, newTab } } });
    },
  });

/** Text is escaped and link URLs are sanitised, so the result is safe for set:html. */
export const richTextToHtml = (data: RichText, options: Options = {}): string =>
  data?.root?.children?.length
    ? cleanLegacyMarkup(
        convertLexicalToHTML({ data, disableContainer: true, converters: converters(options) }),
      )
    : '';
