import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html';
import type { SerializedEditorState } from 'lexical';

export type RichText = SerializedEditorState | null | undefined;

/** Text is escaped and link URLs are sanitised, so the result is safe for set:html. */
export const richTextToHtml = (data: RichText): string =>
  data?.root?.children?.length ? convertLexicalToHTML({ data, disableContainer: true }) : '';
