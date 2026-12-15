import { expect, test, type Page } from '@playwright/test';

const tableRows = async (page: Page): Promise<string[][]> => page
  .locator('.concerts-table tr:has(td)')
  .evaluateAll((rows) => rows.map((tr) => Array.from(
    tr.querySelectorAll('td'),
    (td) => td.textContent?.replace(/\s+/g, ' ').trim() ?? '',
  )));

test.describe('next site: /concerts', () => {
  test('redirects signed-out visitors to the Payload login', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.goto(`${baseURL}/concerts`);
    await expect(page).toHaveURL(/\/admin\/login/);
    await context.close();
  });

  test('renders the shell and concerts table for signed-in users', async ({ page }) => {
    await page.goto('/concerts');
    await expect(page).toHaveTitle('Concerts | Y-Not Radio');
    await expect(page.locator('nav a.active')).toHaveText(['Concerts', 'Concerts']);
    await expect(page.locator('.concerts-table th')).toHaveText([
      'Date',
      'Artist',
      'Venue',
      'Ticket Info',
    ]);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  test('matches the PHP page row for row', async ({ page, browser }) => {
    const legacyUrl = process.env.PARITY_LEGACY_URL;
    test.skip(!legacyUrl, 'Set PARITY_LEGACY_URL to a PHP site reading the same database');

    await page.goto('/concerts');
    const nextRows = await tableRows(page);

    const legacy = await browser.newPage();
    await legacy.goto(`${legacyUrl}/concerts`);
    const legacyRows = await tableRows(legacy);

    expect(nextRows).toEqual(legacyRows);
  });
});
