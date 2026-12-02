const { test, expect } = require('@playwright/test');
// Runs against the live site only (needs the serverless API): BASE_URL=https://... DASH_PW=... npx playwright test kit
test.skip(!process.env.BASE_URL, 'needs deployed API');
test.use({ viewport: { width: 390, height: 844 } });

test('kit form v2: new questions, confirm/other boxes, autosave, legacy answers, dashboard', async ({ page, request }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const pw = process.env.DASH_PW;
  const auth = { Authorization: 'Bearer ' + pw };
  const next = page.locator('.btn.p');
  const RUN = 'E2E ' + Date.now();
  const LEG = 'LEG' + Date.now();
  const legacyId = 'test-legacy-' + Date.now();
  let id = null;
  try {

  await page.goto('./kit-questions.html');
  await expect(page.locator('#count')).toHaveText('0 / 29 answered');
  await page.click('#start');
  await expect(page.locator('h2')).toHaveText('When does the caravan take place?');
  await page.fill('#f-c_date', RUN); await next.click();
  await expect(page.locator('h2')).toHaveText('Which school and village in Taounate?');
  await next.click();                                                   // skip
  // confirm: "No, it is…" reveals a text box and does NOT auto-advance
  await expect(page.locator('h2')).toHaveText('Confirm the numbers');
  await page.locator('.pills label', { hasText: 'No, it is…' }).click();
  await page.fill('#f-c_counts__fix', '80 children, 22 volunteers, 1 school');
  await expect(page.locator('h2')).toHaveText('Confirm the numbers');
  await next.click();
  await next.click();                                                   // skip c_need
  await page.locator('.pills label', { hasText: 'Not yet' }).click();   // radio auto-advances
  await expect(page.locator('h2')).toHaveText('Minibus and transport');
  await expect(page.locator('#count')).toHaveText('3 / 29 answered');
  await expect(page.locator('#status')).toContainText('sent to the LCS team', { timeout: 8000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  // Instagram handle: "Other" shows a text box
  await page.evaluate(() => localStorage.setItem('lcs-kit-step-v2', '17'));  // k_ig is the 18th question
  await page.reload();                                                  // resumes straight on that question
  await expect(page.locator('h2')).toHaveText('Official Instagram handle');
  await page.locator('.pills label', { hasText: 'Other' }).click();
  await page.fill('#f-k_ig__other', '@lcs.test');
  await expect(page.locator('h2')).toHaveText('Official Instagram handle');

  // photos question carries the "send separately" note
  await page.evaluate(() => localStorage.setItem('lcs-kit-step-v2', '27'));
  await page.reload();
  await expect(page.locator('.secnote', { hasText: 'cannot be uploaded here' })).toBeVisible();   // section helper
  await expect(page.locator('.secnote', { hasText: 'Send these separately' })).toBeVisible();      // question note

  // finish screen: exactly one button, MAD's number
  await page.evaluate(() => localStorage.setItem('lcs-kit-step-v2', '29'));
  await page.reload();
  await expect(page.locator('#notify')).toHaveAttribute('href', /^https:\/\/wa\.me\/212663338530\?text=.*MAD/);
  await expect(page.locator('.btn')).toHaveCount(1);
  id = await page.evaluate(() => localStorage.getItem('lcs-kit-id-v1'));

  // answers stored under OLD ids must survive new saves and stay readable
  expect((await request.post('./api/submit', { data: { id: legacyId, answers: { q1: 'Old destination', q15: 'Old Person ' + LEG } } })).ok()).toBe(true);
  await page.waitForTimeout(3000);                                       // saves are seconds apart in real use
  expect((await request.post('./api/submit', { data: { id: legacyId, answers: { c_date: 'New date ' + LEG } } })).ok()).toBe(true);
  await page.waitForTimeout(3000);
  // a weird unknown id must be ignored, not break anything
  expect((await request.post('./api/submit', { data: { id: legacyId, answers: { 'weird id!': 'x', c_date: 'New date ' + LEG } } })).ok()).toBe(true);

  await page.goto('./dashboard.html');
  await page.fill('#pw', pw); await page.click('#login button');
  await page.click('#t-kit');
  await expect(page.locator('.panel summary', { hasText: 'Missing across all responses' })).toBeVisible();
  const card = page.locator('.resp', { hasText: RUN });
  await expect(card).toHaveCount(1);
  await card.locator('summary').click();
  await expect(card.locator('dd', { hasText: '80 children, 22 volunteers, 1 school' })).toBeVisible();
  await expect(card.locator('dd', { hasText: 'Not yet' })).toBeVisible();
  await expect(card.locator('dd', { hasText: '@lcs.test' })).toBeVisible();

  const old = page.locator('.resp', { hasText: 'Old Person ' + LEG });
  await expect(old).toHaveCount(1);
  await old.locator('summary').first().click();
  await old.locator('.prev summary').click();
  await expect(old.locator('.prev dd', { hasText: 'Old destination' })).toBeVisible();
  expect(errors).toEqual([]);

  } finally {
    for (const rid of [id, legacyId]) if (rid) await request.delete('./api/responses?type=kit&id=' + rid, { headers: auth });
  }
});
