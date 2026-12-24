import { describe, expect, it } from 'vitest';
import { richTextToHtml, type RichText } from './richText';

const state = (...children: unknown[]) =>
  ({ root: { type: 'root', children: [{ type: 'paragraph', children }] } }) as unknown as RichText;

describe('richTextToHtml', () => {
  it('formats and escapes text', () => {
    expect(
      richTextToHtml(
        state(
          { type: 'text', text: 'Mon & <b>', format: 3 },
          { type: 'linebreak' },
          { type: 'text', text: 'Tue' },
        ),
      ),
    ).toBe('<p><em><strong>Mon &amp; &lt;b&gt;</strong></em><br />Tue</p>');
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
