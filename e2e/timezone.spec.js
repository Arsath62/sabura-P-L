import {test,expect} from '@playwright/test';
test('automatic night mode follows Asia/Kolkata rather than UTC',async({browser})=>{
 const context=await browser.newContext({timezoneId:'Asia/Kolkata'}),page=await context.newPage();
 try{await page.clock.install({time:new Date('2026-12-10T14:00:00Z')});await page.goto('http://127.0.0.1:4173/');await expect(page.locator('html')).toHaveAttribute('data-theme','night');await page.clock.setSystemTime(new Date('2026-12-10T01:30:00Z'));await page.clock.runFor(60001);await expect(page.locator('html')).toHaveAttribute('data-theme','day')}finally{await context.close()}
});
