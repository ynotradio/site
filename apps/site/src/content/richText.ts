import type { SerializedLinkNode } from '@payloadcms/richtext-lexical';
import {
  convertLexicalToHTML,
  type HTMLConvertersFunction,
} from '@payloadcms/richtext-lexical/html';
import type { SerializedEditorState } from 'lexical';
import { cleanLegacyMarkup } from '../lib/legacyMarkup';

export type RichText = SerializedEditorState | null | undefined;

type Options = {
  /** Open every link in a new tab, whatever the editor chose. */
  linksInNewTab?: boolean;
};

const newTabLinks: HTMLConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  link: (args) => {
    const { link } = defaultConverters;
    if (typeof link !== 'function') return '';
    const node = args.node as SerializedLinkNode;
    return link({ ...args, node: { ...node, fields: { ...node.fields, newTab: true } } });
  },
});

/** Text is escaped and link URLs are sanitised, so the result is safe for set:html. */
export const richTextToHtml = (data: RichText, { linksInNewTab = false }: Options = {}): string =>
  data?.root?.children?.length
    ? cleanLegacyMarkup(
        convertLexicalToHTML({
          data,
          disableContainer: true,
          converters: linksInNewTab ? newTabLinks : undefined,
        }),
      )
    : '';
