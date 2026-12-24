const ALLOWED_TAG = /&lt;(\/?(?:b|i|em|strong)|br\s*\/?)&gt;/gi;
const ENTITY = /&amp;(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi;

/**
 * For plain text fields where editors type a little HTML, which PHP prints as-is.
 * Keeps line breaks, bold, italics and entities. Everything else is escaped.
 */
export const inlineHtml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(ENTITY, '&$1;')
    .replace(ALLOWED_TAG, '<$1>');
