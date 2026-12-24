import { describe, expect, it } from 'vitest';
import { richTextToHtml, type RichText } from './richText';

const state = (...children: unknown[]) =>
  ({ root: { type: 'root', children: [{ type: 'paragraph', children }] } }) as unknown as RichText;

describe('richTextToHtml', () => {
  it('formats and escapes text', () => {
    expect(
      richTextToHtml(
        state(
          { type: 'text', text: 'Mon & <3', format: 3 },
          { type: 'linebreak' },
          { type: 'text', text: '&ldquo;Tue&rdquo;' },
        ),
      ),
    ).toBe('<p><em><strong>Mon &amp; &lt;3</strong></em><br />&ldquo;Tue&rdquo;</p>');
  });

  it('removes script links', () => {
    const link = { type: 'link', fields: { url: 'javascript:alert(1)' }, children: [] };
    expect(richTextToHtml(state(link))).not.toContain('javascript:');
  });

  it('is empty without content', () => {
    expect(richTextToHtml(null)).toBe('');
    expect(richTextToHtml({ root: { children: [] } } as never)).toBe('');
  });
});
