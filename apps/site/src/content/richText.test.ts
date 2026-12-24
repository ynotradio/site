import { describe, expect, it, vi } from 'vitest';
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

  it('renders embeds', () => {
    const fields = { blockType: 'embed', url: 'https://www.opendrive.com/player/1_a' };
    expect(richTextToHtml(state({ type: 'block', fields }))).toContain('embed--opendrive');
  });

  it('renders small text', () => {
    expect(richTextToHtml(state({ type: 'text', text: 'Hi', $: { fontSize: 'small' } }))).toBe(
      '<p><span class="lexical-text--small">Hi</span></p>',
    );
  });

  it('renders images with the editor’s layout and link', () => {
    vi.stubEnv('CLOUDINARY_CLOUD_NAME', 'demo');
    const image = {
      type: 'upload',
      value: { filename: 'beck.jpg', alt: 'Beck' },
      fields: { alignment: 'left', size: 'sm', linkUrl: 'https://beck.example' },
    };
    expect(richTextToHtml(state(image))).toBe(
      '<p><a href="https://beck.example" target="_blank" rel="noopener noreferrer">' +
        '<img class="lexical-image lexical-image--left lexical-image--sm" ' +
        'src="https://res.cloudinary.com/demo/image/upload/beck.jpg" alt="Beck" loading="lazy" />' +
        '</a></p>',
    );
    vi.unstubAllEnvs();
  });

  it('is empty without content', () => {
    expect(richTextToHtml(null)).toBe('');
    expect(richTextToHtml({ root: { children: [] } } as never)).toBe('');
  });
});
