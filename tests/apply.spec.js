const { test, expect } = require('@playwright/test');
// Live only (needs the API): BASE_URL=https://... DASH_PW=... npx playwright test apply
test.skip(!process.env.BASE_URL, 'needs deployed API');
test.use({ viewport: { width: 390, height: 844 } });

test('application form: required steps, submit, appears in dashboard', async ({ page, request }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const name = 'E2E Candidat ' + Date.now();
  await page.goto('./apply.html');
  await page.click('#start');
  const next = page.locator('.btn.p');
  await expect(next).toBeDisabled();                         // required: cannot skip
  await page.fill('#f-a1', name); await next.click();
  await page.fill('#f-a2', '123'); await expect(next).toBeDisabled();   // too short for a phone
  await page.fill('#f-a2', '0612345678'); await next.click();
  await page.fill('#f-a3', 'FEG Fès, Économie, L2'); await next.click();
  await page.locator('.pills label', { hasText: 'Instagram' }).click();  // radio auto-advances
  await expect(page.locator('h2')).toContainText('envie de rejoindre');
  await page.fill('#f-a5', 'Motivation test'); await next.click();
  await page.locator('.pills label', { hasText: 'Trésorerie' }).click();
  await page.fill('#f-a7', 'Atouts test'); await next.click();
  await expect(next).toHaveText('Envoyer ma candidature');
  await page.fill('#f-a8', 'Idée test'); await next.click();
  await expect(page.locator('h2')).toContainText('candidature envoyée');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const id = await page.evaluate(() => localStorage.getItem('lcs-apply-id-v1'));

  const bad = await request.post('./api/apply', { data: { id: 'test-incomplete-01', answers: { a1: 'x' } } });
  expect(bad.status()).toBe(400);                            // server enforces required fields

  const pw = process.env.DASH_PW;
  await page.goto('./dashboard.html');
  await page.fill('#pw', pw); await page.click('#login button');
  await expect(page.locator('#t-apps')).toHaveAttribute('aria-selected', 'true');
  const card = page.locator('.resp', { hasText: name });
  await expect(card).toHaveCount(1);
  await card.locator('summary').click();
  await expect(card.locator('dd', { hasText: 'Trésorerie' })).toBeVisible();
  await expect(card.locator('a', { hasText: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/212612345678');
  expect(errors).toEqual([]);
  await request.delete('./api/responses?type=applications&id=' + id, { headers: { Authorization: 'Bearer ' + pw } });
});
