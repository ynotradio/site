/**
 * Compares ported pages with the PHP site: text, links, images and embeds in the main column.
 *
 *   yarn workspace @ynotradio/site parity /concerts [/more ...]
 *
 * Both sites must read the same data. SITE_URL defaults to `astro dev`'s address and
 * LEGACY_SITE_URL to www. Set PREVIEW_PASSWORD when SITE_URL is a deployed preview.
 */
import { chromium } from '@playwright/test';

const SITE_URL = process.env.SITE_URL ?? 'http://localhost:4321';
const LEGACY_SITE_URL = process.env.LEGACY_SITE_URL ?? 'https://www.ynotradio.net';

const readPage = async (browser, url) => {
  const page = await browser.newPage({
    httpCredentials: { username: 'parity', password: process.env.PREVIEW_PASSWORD ?? '' },
    viewport: { width: 1280, height: 900 },
  });
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
  if (!response.ok()) throw new Error(`${url} returned ${response.status()}`);

  const lines = await page.evaluate(() => {
    const tidy = (text) => text.replace(/\s+/g, ' ').trim();
    // Links between pages differ only by host and .php while the port is in progress.
    const tidyUrl = (value) => {
      const url = new URL(value, document.baseURI);
      const own = url.hostname === window.location.hostname || url.hostname === 'www.ynotradio.net';
      return own ? url.pathname.replace(/\.php$/, '') + url.search : url.href;
    };
    return [...document.querySelectorAll('.nine.columns, .twelve.columns')].flatMap((column) => [
      ...column.innerText.split('\n').map(tidy).filter(Boolean),
      ...Array.from(column.querySelectorAll('a[href]'), (a) => `link ${tidyUrl(a.href)}`),
      ...Array.from(column.querySelectorAll('img'), (img) => `image ${tidyUrl(img.src)}`),
      ...Array.from(column.querySelectorAll('iframe'), (frame) => `embed ${tidyUrl(frame.src)}`),
    ]);
  });
  await page.close();
  return lines;
};

const without = (lines, others) => {
  const left = [...others];
  return lines.filter((line) => {
    const at = left.indexOf(line);
    if (at >= 0) left.splice(at, 1);
    return at < 0;
  });
};

const browser = await chromium.launch();
const results = await Promise.all(
  process.argv.slice(2).map(async (path) => {
    const [site, php] = await Promise.all([
      readPage(browser, SITE_URL + path),
      readPage(browser, LEGACY_SITE_URL + path),
    ]);
    const onlyPhp = without(php, site);
    const onlySite = without(site, php);
    const sameOrder = site.join('\n') === php.join('\n');
    console.log(`${path}: ${php.length} lines on PHP, ${site.length} here`);
    onlyPhp.slice(0, 20).forEach((line) => console.log(`  - ${line}`));
    onlySite.slice(0, 20).forEach((line) => console.log(`  + ${line}`));
    if (!onlyPhp.length && !onlySite.length) {
      console.log(sameOrder ? '  identical' : '  same lines in a different order');
    }
    return sameOrder;
  }),
);
await browser.close();
process.exit(results.length > 0 && results.every(Boolean) ? 0 : 1);
