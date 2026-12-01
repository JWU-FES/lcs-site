const { test, expect } = require('@playwright/test');
// Runs against the live site only (needs the serverless API): BASE_URL=https://... npx playwright test kit
test.skip(!process.env.BASE_URL, 'needs deployed API');
test.use({ viewport: { width: 390, height: 844 } });
test('kit form: partial answers autosave, reach dashboard, WhatsApp link', async ({ page, request }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('./kit-questions.html');
  await expect(page.locator('#count')).toHaveText('0 / 31 answered');
  await page.fill('#f-q1', 'E2E test destination');
  await page.locator('.pills label', { hasText: 'Both' }).click();
  await page.locator('.pills label', { hasText: 'Speaking slot' }).click();
  await page.fill('#f-q3a', '120');
  await expect(page.locator('#count')).toHaveText('4 / 31 answered');
  await expect(page.locator('#status')).toContainText('sent to the LCS team', { timeout: 8000 });
  expect(await page.getAttribute('#wa', 'href')).toContain('https://wa.me/?text=' + encodeURIComponent('LCS sponsorship kit: my answers'));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.reload();
  await expect(page.locator('#count')).toHaveText('4 / 31 answered');
  const id = await page.evaluate(() => localStorage.getItem('lcs-kit-id-v1'));

  const pw = process.env.DASH_PW;
  await page.goto('./dashboard.html');
  await page.fill('#pw', 'wrong'); await page.click('#login button');
  await expect(page.locator('#err')).toHaveText('Wrong password.');
  await page.fill('#pw', pw); await page.click('#login button');
  await expect(page.locator('#dash')).toBeVisible();
  await expect(page.locator('.resp', { hasText: 'E2E test destination' })).toHaveCount(1);
  await page.locator('.resp summary', { hasText: 'E2E test destination' }).click();
  await expect(page.locator('.resp[open] dd', { hasText: 'Both' })).toBeVisible();
  expect(errors).toEqual([]);
  for (const rid of [id, 'test-partial-0001']) await request.delete('./api/responses?id=' + rid, { headers: { Authorization: 'Bearer ' + pw } });
});
