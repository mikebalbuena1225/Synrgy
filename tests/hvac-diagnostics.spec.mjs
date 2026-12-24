import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.goto('/building-intelligence.html');await expect(page.locator('[data-hvac-diagnostics]')).toBeVisible()});
test('withholds analysis until observation periods are verified',async({page})=>{
 await page.locator('[data-hvac-analyze]').click();
 await expect(page.locator('[data-hvac-status]')).toContainText('withheld');
 await expect(page.locator('[data-hvac-energy]')).toHaveText('—');
});
test('calculates energy and illustrative cost for comparable observations',async({page})=>{
 await page.locator('#hvac-coverage').selectOption('verified');
 await page.locator('[data-hvac-analyze]').click();
 await expect(page.locator('[data-hvac-energy]')).toHaveText('490 kWh / 7 days');
 await expect(page.locator('[data-hvac-extra]')).toHaveText('4.0 h/day');
 await expect(page.locator('[data-hvac-cost]')).toHaveText('$28.00 / 7 days');
 await expect(page.locator('[data-hvac-delta]')).toHaveText('+19.0 °F');
});
test('clears prior results when input changes',async({page})=>{
 await page.locator('#hvac-coverage').selectOption('verified');
 await page.locator('[data-hvac-analyze]').click();
 await page.locator('#hvac-runtime').fill('12');
 await expect(page.locator('[data-hvac-energy]')).toHaveText('—');
 await page.locator('[data-hvac-analyze]').click();
 await expect(page.locator('[data-hvac-extra]')).toHaveText('2.0 h/day');
});
test('rejects impossible hours and does not claim savings',async({page})=>{
 await page.locator('#hvac-coverage').selectOption('verified');
 await page.locator('#hvac-runtime').fill('25');
 await page.locator('[data-hvac-analyze]').click();
 await expect(page.locator('[data-hvac-status]')).toContainText('Check all inputs');
 await expect(page.locator('[data-hvac-cost]')).toHaveText('—');
});
