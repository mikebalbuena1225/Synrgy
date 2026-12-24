import {test,expect} from '@playwright/test';
test('homepage presents distinct homeowner and operator journeys',async({page})=>{
 await page.goto('/index.html');
 await expect(page.locator('.syn-pathway')).toHaveCount(2);
 await expect(page.getByRole('link',{name:'Explore home energy concerns'})).toHaveAttribute('href','problems.html');
 await expect(page.getByRole('link',{name:'Explore HVAC diagnostics'})).toHaveAttribute('href','building-intelligence.html#hvac-diagnostics');
});
test('mobile menu closes on Escape and returns keyboard focus',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/index.html');
 const menu=page.locator('[data-menu]');
 await expect(menu).toBeVisible();
 await menu.click();
 await expect(menu).toHaveAttribute('aria-expanded','true');
 await page.keyboard.press('Escape');
 await expect(menu).toHaveAttribute('aria-expanded','false');
 await expect(menu).toBeFocused();
});
