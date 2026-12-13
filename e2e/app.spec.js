import {test,expect} from '@playwright/test';
import {demo} from '../src/store.js';
import {seed,saved,pin,offlineReady} from './helpers.js';

test('fresh app has purchase/sale/report tabs, no sample data, and creates an item with PIN',async({page})=>{
 await page.goto('/');await offlineReady(page);
 await expect(page.getByRole('tab',{name:'🛒 Purchases'})).toBeVisible();await expect(page.getByRole('tab',{name:'💰 Sales'})).toBeVisible();await expect(page.getByRole('tab',{name:'📊 Reports'})).toBeVisible();
 await expect(page.locator('.summary').first()).toContainText('₹0.00');
 await page.getByRole('button',{name:'My items',exact:false}).click();await page.getByRole('button',{name:'🛒 Add buying item',exact:true}).click();
 await page.locator('#item-form [name="name"]').fill('Rice');await page.locator('#item-form [name="price"]').fill('100');await page.locator('[data-icon="🍚"]').click();await page.getByRole('button',{name:'🔒 Save item',exact:true}).click();
 expect(await page.evaluate(()=>localStorage.getItem('sabura-v1'))).toBeNull();await pin(page,'1234');await expect(page.locator('#error')).toContainText('Wrong PIN');expect(await page.evaluate(()=>localStorage.getItem('sabura-v1'))).toBeNull();await pin(page);
 expect((await saved(page)).items[0].name).toBe('Rice');expect((await saved(page)).items[0].icon).toBe('🍚');
 await page.getByRole('button',{name:'I bought something',exact:false}).click();await page.locator('#quantity').fill('2.5');await page.getByRole('button',{name:'🔒 Save purchase',exact:true}).click();await pin(page);
 expect((await saved(page)).items[0].stock).toBe(2.5);expect((await saved(page)).entries[0].amount).toBe(25000);
});

test('report item, quantity and price edits are PIN protected and reversible',async({page})=>{
 await seed(page);await page.goto('/');await offlineReady(page);await page.getByRole('button',{name:'I bought something',exact:false}).click();await page.locator('#quantity').fill('2');await page.getByRole('button',{name:'🔒 Save purchase',exact:true}).click();await pin(page);const before=await saved(page);
 await page.getByRole('tab',{name:'📊 Reports'}).click();await page.getByRole('button',{name:'Edit Purchase Basmati rice',exact:true}).first().click();
 await page.locator('[data-pick="oil"]').click();await page.locator('#quantity').fill('2');await page.locator('#price').fill('150');await page.getByRole('button',{name:'🔒 Save changes',exact:true}).click();
 await pin(page,'0000');expect(await saved(page)).toEqual(before);await pin(page);
 let s=await saved(page);expect(s.entries.at(-1).name).toBe('Cooking oil');expect(s.entries.at(-1).amount).toBe(30000);expect(s.items.find(i=>i.id==='rice').stock).toBe(18.5);expect(s.items.find(i=>i.id==='oil').stock).toBe(8);
});

test('offline purchase, sale, PDF restore and PIN cancellation preserve data',async({page,context})=>{
 await seed(page);await page.goto('/');await offlineReady(page);await context.setOffline(true);await page.reload();
 await page.getByRole('button',{name:'I bought something',exact:false}).click();await page.locator('#quantity').fill('2');await page.getByRole('button',{name:'🔒 Save purchase',exact:true}).click();await pin(page);
 await page.getByRole('button',{name:'I sold something',exact:false}).click();await page.getByRole('button',{name:'🔒 Save sale',exact:true}).click();await pin(page);const data=await saved(page);
 await page.getByRole('button',{name:'Backup & restore',exact:false}).click();const waiting=page.waitForEvent('download');await page.getByRole('button',{name:'⇩ Download PDF backup',exact:true}).click();const download=await waiting,path=await download.path();await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Open menu',exact:true}).click();await page.getByRole('button',{name:'🗑 Clear data (temporary)',exact:true}).click();await page.getByRole('button',{name:'🔒 Continue to clear data',exact:true}).click();await pin(page);expect((await saved(page)).entries).toEqual([]);
 await page.getByRole('button',{name:'Backup & restore',exact:false}).click();await page.locator('#restore-file').setInputFiles(path);await page.getByRole('button',{name:'🔒 Restore with PIN',exact:true}).click();await page.getByRole('button',{name:'Cancel — do not change anything',exact:true}).click();expect((await saved(page)).entries).toEqual([]);await page.getByRole('button',{name:'🔒 Restore with PIN',exact:true}).click();await pin(page);expect(await saved(page)).toEqual(data);await page.reload();expect(await saved(page)).toEqual(data);
});

test('day/night automatic mode and manual override work without changing records',async({page})=>{
 await seed(page);await page.clock.install({time:new Date('2026-12-10T08:00:00Z')});await page.goto('/');await offlineReady(page);const before=await saved(page);
 expect(await page.locator('html').getAttribute('data-theme')).toBe('day');await page.clock.setSystemTime(new Date('2026-12-10T20:00:00Z'));await page.clock.runFor(60001);expect(await page.locator('html').getAttribute('data-theme')).toBe('night');
 await page.getByRole('button',{name:'Change appearance',exact:true}).click();await page.getByRole('button',{name:'☀ Day',exact:true}).click();await page.getByRole('button',{name:'Close',exact:true}).click();expect(await page.locator('html').getAttribute('data-theme')).toBe('day');expect(await saved(page)).toEqual(before);
});

test('clear data needs correct PIN and keeps recovery copy; bad backups do not replace records',async({page})=>{
 await seed(page);await page.goto('/');await offlineReady(page);const before=await saved(page);
 await page.getByRole('button',{name:'Backup & restore',exact:false}).click();await page.locator('#restore-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});await expect(page.locator('#error')).toContainText('Invalid backup');expect(await saved(page)).toEqual(before);await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Open menu',exact:true}).click();await page.getByRole('button',{name:'🗑 Clear data (temporary)',exact:true}).click();await page.locator('#clear-items').check();await page.getByRole('button',{name:'🔒 Continue to clear data',exact:true}).click();await pin(page,'1111');expect(await saved(page)).toEqual(before);await pin(page);const after=await saved(page);expect(after.entries).toEqual([]);expect(after.items).toEqual([]);expect(after.products).toEqual([]);expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-recovery-v1')).some(p=>p.reason==='Before clearing data'&&p.data.entries.length===5))).toBe(true);
});
