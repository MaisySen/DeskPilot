const { test, expect } = require('@playwright/test');

test('demo viewers use sample data and reject live codes without contacting an agent', async ({ page }) => {
  const requests = [];
  await page.route('**/agent/api/viewers/**', route => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.goto('/panel/');
  await expect(page.locator('body')).toContainText('DESK-PC');
  await page.evaluate(() => window.openOverview());
  await page.locator('#viewerOpen').click();
  await expect(page.locator('#viewerCode')).toBeHidden();
  for (const scope of ['desktop', 'vscode', 'github']) {
    await page.locator('#viewerScope').selectOption(scope);
    await page.locator('#viewerForm button').click();
    if (scope === 'github') {
      await expect(page.locator('#viewerAccounts')).toContainText('octocat');
    } else {
      await expect.poll(() => page.locator('#viewerImage').evaluate(img => img.naturalWidth)).toBe(960);
    }
  }
  const status = await page.evaluate(async () => (await fetch('/agent/api/viewers/github/claim', {
    method: 'POST', headers: { 'X-DeskPilot-Viewer': '12345678' },
  })).status);
  expect(status).toBe(403);
  expect(requests).toEqual([]);
});
