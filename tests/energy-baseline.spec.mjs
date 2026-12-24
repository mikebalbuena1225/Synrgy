import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/energy-costs.html');
  await expect(page.locator('[data-weather-rows] tr')).toHaveCount(12);
});

test('does not expose an unverified baseline', async ({ page }) => {
  await page.locator('[data-fill-weather-demo]').click();
  await expect(page.locator('[data-weather-status]')).toContainText('DEMONSTRATION DATA');
  await expect(page.locator('[data-weather-base]')).toHaveText('—');
  await expect(page.locator('[data-quality-state]')).toHaveAttribute('data-level', 'block');
});

test('fits verified demonstration data and clears results on disqualification', async ({ page }) => {
  await page.locator('#quality-period').selectOption('calendar');
  await page.locator('#quality-fuel').selectOption('consistent');
  await page.locator('[data-fill-weather-demo]').click();
  // The demo badge replaces the fit status; use model outputs to verify the fit.
  await expect(page.locator('[data-weather-base]')).not.toHaveText('—');
  await expect(page.locator('[data-weather-fit]')).toContainText('%');
  await page.locator('#quality-period').selectOption('billing');
  await expect(page.locator('[data-weather-base]')).toHaveText('—');
  await expect(page.locator('[data-weather-fit]')).toHaveText('—');
  await expect(page.locator('[data-weather-deviations]')).toBeEmpty();
});

test('missing or zero readings block the model', async ({ page }) => {
  await page.locator('#quality-period').selectOption('calendar');
  await page.locator('#quality-fuel').selectOption('consistent');
  await page.locator('[data-fill-weather-demo]').click();
  const january=page.locator('[data-weather-rows] tr').first().locator('input').first();
  await january.fill('');
  await expect(page.locator('[data-weather-base]')).toHaveText('—');
  await expect(page.locator('[data-quality-state]')).toHaveAttribute('data-level','block');
  await january.fill('0');
  await expect(page.locator('[data-weather-base]')).toHaveText('—');
});

test('CSV round-trip preserves 12 months of inputs', async ({ page }) => {
  await page.locator('[data-fill-weather-demo]').click();
  const original=await page.locator('[data-weather-rows] input').evaluateAll(nodes=>nodes.map(node=>node.value));
  const downloadPromise=page.waitForEvent('download');
  await page.locator('[data-export-weather]').click();
  const download=await downloadPromise;
  const fs=await import('node:fs/promises');
  const path=await download.path();
  const csv=await fs.readFile(path,'utf8');
  await page.locator('[data-clear-weather]').click();
  await page.locator('[data-import-weather]').setInputFiles({name:'roundtrip.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
  const restored=await page.locator('[data-weather-rows] input').evaluateAll(nodes=>nodes.map(node=>node.value));
  expect(restored).toEqual(original);
});

test('rejects malformed CSV without changing inputs', async ({ page }) => {
  await page.locator('[data-fill-weather-demo]').click();
  const before=await page.locator('[data-weather-rows] input').evaluateAll(nodes=>nodes.map(node=>node.value));
  await page.locator('[data-import-weather]').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('month,kwh,hdd,cdd\nJan,10,20,30')});
  await expect(page.locator('[data-weather-fetch-status]')).toContainText('CSV not imported');
  const after=await page.locator('[data-weather-rows] input').evaluateAll(nodes=>nodes.map(node=>node.value));
  expect(after).toEqual(before);
});

test('invalid ZIP is rejected without a network request', async ({ page }) => {
  await page.locator('#weather-zip').fill('123');
  await page.locator('[data-fetch-weather]').click();
  await expect(page.locator('[data-weather-fetch-status]')).toContainText('five-digit');
});

test('weather lookup populates degree days from deterministic mocked data', async ({ page }) => {
  await page.route('https://api.zippopotam.us/us/07424',route=>route.fulfill({json:{places:[{'place name':'Woodland Park','state abbreviation':'NJ',latitude:'40.89',longitude:'-74.19'}]}}));
  const dates=[],temps=[];
  for(let m=0;m<12;m++)for(let d=1;d<=new Date(2025,m+1,0).getDate();d++){
    dates.push('2025-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'));
    temps.push(m<3?35:75);
  }
  await page.route('https://archive-api.open-meteo.com/v1/archive**',route=>route.fulfill({json:{daily:{time:dates,temperature_2m_mean:temps}}}));
  await page.locator('#weather-zip').fill('07424');
  await page.locator('[data-fetch-weather]').click();
  await expect(page.locator('[data-weather-fetch-status]')).toContainText('2025 modeled weather loaded');
  const jan=page.locator('[data-weather-rows] tr').first().locator('input');
  await expect(jan.nth(1)).toHaveValue('930.0');
  await expect(jan.nth(2)).toHaveValue('0.0');
  await expect(jan.first()).toHaveValue('');
});
