const COMMENT = /&lt;!--.*?--&gt;/gs;
const LINE_BREAK = /&lt;br\s*\/?&gt;/gi;
const FORMATTING = /&lt;(b|i|em|strong|u)&gt;((?:(?!<\/?p\b).)*?)&lt;\/\1&gt;/gis;
const LEFTOVER_TAG = /&lt;\/?(?:a|b|br|div|em|font|i|p|span|strong|u)\b(?:(?!&gt;).)*&gt;/gis;
const ENTITY = /&amp;(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi;
const NBSP = /\u00a0|&nbsp;|&#160;/g;

/**
 * Some rich text was imported with HTML in its text, so readers would see `<strong>` or
 * `&ldquo;`. Takes escaped HTML. Restores formatting that has both tags, and drops the rest.
 */
export const cleanLegacyMarkup = (html: string): string =>
  html
    .replace(COMMENT, '')
    .replace(LINE_BREAK, '<br />')
    .replace(FORMATTING, '<$1>$2</$1>')
    .replace(LEFTOVER_TAG, '')
    .replace(ENTITY, '&$1;')
    .replace(NBSP, ' ');
