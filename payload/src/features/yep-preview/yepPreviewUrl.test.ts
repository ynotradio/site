import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PayloadRequest } from 'payload';
import { signYepPreview, yepPreviewUrl } from './yepPreviewUrl';

const editor = {
  req: { user: { role: 'editor' } } as unknown as PayloadRequest,
  locale: undefined,
  token: '',
};

describe('yepPreviewUrl', () => {
  beforeEach(() => {
    vi.stubEnv('YEP_PREVIEW_SECRET', 'shared-secret');
    vi.useFakeTimers();
    vi.setSystemTime(1800000000 * 1000);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it('signs the same link the PHP site checks', () => {
    // Same inputs as src/tests/Lib/YearEndPollPreviewTest.php
    expect(signYepPreview(1800003600, 'shared-secret')).toBe(
      '1800003600.92fa90ab6ec07ba6bf7da909eee7064991dba43ffb53e08fcfb6f0260125b323',
    );
  });

  it('links an editor to the page with a two-hour signed preview', () => {
    const url = new URL(
      yepPreviewUrl((doc) => `/yearendpoll.php?poll=${doc.slug}`)(
        { slug: 'songs' },
        editor,
      ) as string,
    );
    expect(url.origin).toBe('https://www.ynotradio.net');
    expect(url.pathname).toBe('/yearendpoll.php');
    expect(url.searchParams.get('poll')).toBe('songs');
    expect(url.searchParams.get('preview')).toBe(
      signYepPreview(1800000000 + 7200, 'shared-secret'),
    );
  });

  it('shows no button without the secret or to non-editors', () => {
    const url = yepPreviewUrl(() => '/yearendpoll.php');
    expect(
      url({}, { ...editor, req: { user: { role: 'dj' } } as unknown as PayloadRequest }),
    ).toBeNull();
    vi.stubEnv('YEP_PREVIEW_SECRET', '');
    expect(url({}, editor)).toBeNull();
  });
});
