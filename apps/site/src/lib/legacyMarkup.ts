const COMMENT = /&lt;!--.*?--&gt;/gs;
const LINE_BREAK = /&lt;br\s*\/?&gt;/gi;
const FORMATTING = /&lt;(b|i|em|strong|u)&gt;((?:(?!<\/?p\b).)*?)&lt;\/\1&gt;/gis;
/** `<strong>Text</font></strong>`, where the font tag was opened before the bold text. */
const EARLY_FONT_END = /(<(strong|em)>(?:(?!&lt;font|<).)*)&lt;\/font&gt;<\/\2>/gis;
const FONT_SIZE =
  /&lt;font size=(?:&quot;|&#39;)?([1245])(?:&quot;|&#39;)?&gt;((?:(?!<\/?p\b).)*?)&lt;\/font&gt;/gis;
const LEFTOVER_TAG = /&lt;\/?(?:a|b|br|div|em|font|i|p|span|strong|u)\b(?:(?!&gt;).)*&gt;/gis;
const ENTITY = /&amp;(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi;
const NBSP = /\u00a0|&nbsp;|&#160;/g;

const SIZE_CLASS: Record<string, string> = {
  1: 'lexical-text--tiny',
  2: 'lexical-text--small',
  4: 'lexical-text--large',
  5: 'lexical-text--xlarge',
};

/**
 * Some rich text was imported with HTML in its text, and editors still type font sizes, so
 * readers would see `<strong>` or `&ldquo;`. Takes escaped HTML. Restores formatting that has
 * both tags, and drops the rest.
 */
export const cleanLegacyMarkup = (html: string): string =>
  html
    .replace(COMMENT, '')
    .replace(LINE_BREAK, '<br />')
    .replace(FORMATTING, '<$1>$2</$1>')
    .replace(EARLY_FONT_END, '$1</$2>&lt;/font&gt;')
    .replace(
      FONT_SIZE,
      (_, size: string, text: string) => `<span class="${SIZE_CLASS[size]}">${text}</span>`,
    )
    .replace(LEFTOVER_TAG, '')
    .replace(ENTITY, '&$1;')
    .replace(NBSP, ' ');
