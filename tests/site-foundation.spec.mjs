import { test, expect } from '@playwright/test';
const pages=['index.html','services.html','problems.html','building-intelligence.html','energy-costs.html','process.html','resources.html','reports.html','about.html','contact.html','privacy.html','services/energy-checkup.html','services/performance-assessment.html','services/advanced-diagnostics.html','services/optimization-verification.html'];
const expected=['Services','Problems We Solve','Building Intelligence','Energy Insights','About','Get in Touch'];
for(const path of pages){
 test('navigation and branding: '+path,async({page})=>{
  await page.goto('/'+path);
  const nav=page.locator('nav[data-nav]');
  await expect(nav.locator('a')).toHaveCount(6);
  expect(await nav.locator('a').allTextContents()).toEqual(expected);
  await expect(page.locator('body')).not.toContainText('ENERGY TECHNOLOGIES');
  await expect(page.locator('body')).not.toContainText('Energy Technologies');
  const urls=await page.locator('a[href],link[rel="stylesheet"][href],script[src]').evaluateAll(nodes=>nodes.map(node=>node.href||node.src).filter(Boolean));
  for(const url of [...new Set(urls)]){
   const parsed=new URL(url);
   if(parsed.origin!==new URL(page.url()).origin)continue;
   if(!/\.(html|css|js)(?:$|\?)/.test(parsed.pathname))continue;
   const response=await page.request.get(url);
   expect(response.status(),path+' has broken resource: '+parsed.pathname).toBeLessThan(400);
  }
 });
}
test('privacy notice reflects the active inquiry workflow',async({page})=>{
 await page.goto('/privacy.html');
 await expect(page.locator('main')).toContainText('Supabase');
 await expect(page.locator('main')).toContainText('Open-Meteo');
 await expect(page.locator('main')).not.toContainText('does not transmit or store');
});
