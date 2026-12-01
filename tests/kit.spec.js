const { test, expect } = require('@playwright/test');
// Runs against the live site only (needs the serverless API): BASE_URL=https://... npx playwright test kit
test.skip(!process.env.BASE_URL, 'needs deployed API');
test.use({ viewport: { width: 390, height: 844 } });
test('kit form: partial answers autosave, reach dashboard, WhatsApp link', async ({ page, request }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('./kit-questions.html');
  await expect(page.locator('#count')).toHaveText('0 / 31 answered');
  await page.click('#start');
  await expect(page.locator('h2')).toHaveText('Where is the caravan going?');
  await expect(page.locator('.btn.p')).toHaveText('Skip');
  await page.fill('#f-q1', 'E2E test destination');
  await expect(page.locator('.btn.p')).toHaveText('Next');
  await page.click('.btn.p');                       // -> q2
  await page.click('.btn.p');                       // skip q2 -> q3
  await expect(page.locator('h2')).toHaveText('How many?');
  await page.fill('#f-q3a', '120');
  await page.click('.btn.p');                       // -> q4
  await page.click('.btn.p');                       // skip q4 -> q5
  await page.locator('.pills label', { hasText: 'Yes, first edition' }).click();
  await expect(page.locator('h2')).toHaveText('If it ran before: any results to show?'); // radio auto-advances
  await expect(page.locator('#count')).toHaveText('3 / 31 answered');
  await expect(page.locator('#status')).toContainText('sent to the LCS team', { timeout: 8000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.reload();                              // resumes via the intro's Continue
  await expect(page.locator('#count')).toHaveText('3 / 31 answered');
  await expect(page.locator('h2')).toHaveText('If it ran before: any results to show?');
  await page.evaluate(() => { localStorage.setItem('lcs-kit-step-v1', '29'); });
  await page.reload();
  await expect(page.locator('#notify')).toHaveAttribute('href', /^https:\/\/wa\.me\/212663338530\?text=.*MAD/);
  await expect(page.locator('.btn')).toHaveCount(1);
  const id = await page.evaluate(() => localStorage.getItem('lcs-kit-id-v1'));

  const pw = process.env.DASH_PW;
  await page.goto('./dashboard.html');
  await page.fill('#pw', 'wrong'); await page.click('#login button');
  await expect(page.locator('#err')).toHaveText('Wrong password.');
  await page.fill('#pw', pw); await page.click('#login button');
  await expect(page.locator('#dash')).toBeVisible();
  await page.click('#t-kit');
  await expect(page.locator('.resp', { hasText: 'E2E test destination' })).toHaveCount(1);
  await page.locator('.resp summary', { hasText: 'E2E test destination' }).click();
  await expect(page.locator('.resp[open] dd', { hasText: 'Yes, first edition' })).toBeVisible();
  expect(errors).toEqual([]);
  for (const rid of [id, 'test-partial-0001']) await request.delete('./api/responses?type=kit&id=' + rid, { headers: { Authorization: 'Bearer ' + pw } });
});
