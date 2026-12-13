import {test,expect} from '@playwright/test';
import {demo} from '../src/store.js';
async function setup(page){await page.addInitScript(data=>{if(!localStorage.getItem('sabura-v1'))localStorage.setItem('sabura-v1',JSON.stringify(data))},demo());await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}))})}
const data=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')));

test('buying items can be edited, removed safely and brought back offline',async({page,context,isMobile})=>{
 await setup(page);await context.setOffline(true);
 const before=await data(page);
 await page.getByRole('button',{name:'My buying items',exact:false}).click();
 const row=page.locator('.manage-card').filter({hasText:'Basmati rice'});
 await row.getByRole('button',{name:'✎ Change',exact:true}).click();
 const form=page.locator('#edit-item-form');
 await form.locator('[name="name"]').fill('Rice for kitchen');
 await form.locator('[name="category"]').selectOption('Other');
 await form.locator('[name="customCategory"]').fill('Dry stock');
 await form.locator('[name="price"]').fill('90');
 await form.getByRole('button',{name:'✓ Save changes',exact:true}).click();
 let s=await data(page);expect(s.items[0].name).toBe('Rice for kitchen');expect(s.items[0].category).toBe('Dry stock');expect(s.items[0].price).toBe(9000);expect(s.entries).toEqual(before.entries);expect(s.items[0].stock).toBe(before.items[0].stock);
 await page.locator('.manage-card').filter({hasText:'Rice for kitchen'}).getByRole('button',{name:'✕ Remove',exact:true}).click();
 await page.getByRole('button',{name:'No, keep it',exact:true}).click();
 expect((await data(page)).items[0].archived).toBeUndefined();
 await page.locator('.manage-card').filter({hasText:'Rice for kitchen'}).getByRole('button',{name:'✕ Remove',exact:true}).click();
 await page.getByRole('button',{name:'Yes, remove this item',exact:true}).click();
 s=await data(page);expect(s.items[0].archived).toBe(true);expect(s.entries).toEqual(before.entries);expect(s.products).toEqual(before.products);
 await page.getByRole('button',{name:'← Back to buying',exact:true}).click();
 await expect(page.locator('#entry-form [data-pick-item="rice"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'My buying items',exact:false}).click();
 await page.getByText('Removed items — bring back',{exact:true}).click();
 await page.getByRole('button',{name:'↶ Bring back',exact:true}).click();
 expect((await data(page)).items[0].archived).toBe(false);
 await page.reload();await expect(page.getByRole('heading',{name:'Expense ledger'})).toBeVisible();
 expect((await data(page)).items[0].category).toBe('Dry stock');
 if(isMobile)expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('purchase bill removal checks stock and category correction only changes the selected bill',async({page})=>{
 await setup(page);
 await page.getByRole('button',{name:'Change purchase Basmati rice',exact:true}).click();
 await page.locator('#entry-category-form select').selectOption('Other');
 await page.getByRole('button',{name:'Save category',exact:true}).click();
 expect((await data(page)).entries[0].category).toBe('Other');expect((await data(page)).items[0].category).toBe('Ingredients');
 await page.getByRole('button',{name:'Change purchase Basmati rice',exact:true}).click();
 const before=await data(page);page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Remove this purchase bill',exact:true}).click();
 await expect(page.locator('#manage-error')).toContainText('already been used');expect(await data(page)).toEqual(before);
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'I bought something',exact:false}).click();
 await page.getByRole('button',{name:'Save expense',exact:true}).click();
 const withPurchase=await data(page);
 await page.getByRole('button',{name:'Change purchase Basmati rice',exact:true}).first().click();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Remove this purchase bill',exact:true}).click();
 const after=await data(page);expect(after.entries.length).toBe(withPurchase.entries.length-1);expect(after.items[0].stock).toBe(withPurchase.items[0].stock-1);
});

test('selling defaults can change without rewriting sales and removed products can be restored',async({page})=>{
 await setup(page);const before=await data(page);
 await page.getByRole('button',{name:'My selling items',exact:false}).click();
 await page.locator('.manage-card').filter({hasText:'Chicken biryani'}).getByRole('button',{name:'✎ Change',exact:true}).click();
 await page.locator('#edit-product-form [name="price"]').fill('200');
 await page.getByRole('button',{name:'✓ Save changes',exact:true}).click();
 expect((await data(page)).products[0].price).toBe(20000);expect((await data(page)).entries).toEqual(before.entries);
 page.once('dialog',d=>d.accept());await page.locator('.manage-card').filter({hasText:'Chicken biryani'}).getByRole('button',{name:'✕ Remove',exact:true}).click();
 expect((await data(page)).products[0].archived).toBe(true);
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'I sold something',exact:false}).click();
 await expect(page.locator('[data-pick-item="biryani"]')).toHaveCount(0);
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'My selling items',exact:false}).click();
 await page.getByRole('button',{name:'↶ Bring back',exact:true}).click();expect((await data(page)).products[0].archived).toBe(false);
});
