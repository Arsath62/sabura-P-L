import {test,expect} from '@playwright/test';
import {demo} from '../src/store.js';
async function seed(page){await page.addInitScript(data=>{if(!localStorage.getItem('sabura-v1'))localStorage.setItem('sabura-v1',JSON.stringify(data))},demo())}
test('offline reload, fractional expense, PDF download and restore',async({page,context})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await seed(page);
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Your business, at a glance.'})).toBeVisible();
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}))});
  await page.getByRole('button',{name:'+ Add expense',exact:true}).click();
  await page.locator('#qty-step').selectOption('0.5');
  await page.getByRole('button',{name:'Save expense',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(6);
  await page.getByRole('button',{name:'Export backup'}).click();
  const pending=page.waitForEvent('download');
  await page.locator('#download-pdf').click();
  const pdf=await pending;const pdfPath=await pdf.path();
  await expect(page.locator('#download-pdf')).toBeEnabled();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading',{name:'Expense ledger'})).toBeVisible();
  await page.getByRole('button',{name:'+ Add expense',exact:true}).click();
  await page.getByRole('button',{name:'Save expense',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(7);
  await page.getByRole('button',{name:'Export backup'}).click();
  await page.locator('#restore').setInputFiles(pdfPath);
  await expect(page.getByRole('heading',{name:'Review your backup'})).toBeVisible();
  await expect(page.locator('.restore-preview')).toContainText('6 entries');
  await page.getByRole('button',{name:'Restore this workspace',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(6);
  await page.reload();
  await expect(page.getByRole('heading',{name:'Expense ledger'})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(6);
  await page.getByRole('button',{name:'Export backup'}).click();
  await expect(page.locator('.modal')).toContainText('Before restore');
  expect(errors).toEqual([]);
});
test('invalid uploads keep data intact and mobile tools are accessible',async({page,isMobile})=>{
  await seed(page);
  await page.goto('/');
  if(isMobile){await page.getByRole('button',{name:'⚙ Settings',exact:true}).click();await expect(page.getByRole('heading',{name:'Workspace settings'})).toBeVisible();await page.getByRole('button',{name:'Close',exact:true}).click();}
  await page.getByRole('button',{name:'Export backup'}).click();
  await page.locator('#restore').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{"version":1}')});
  await expect(page.locator('#backup-message')).toContainText('Invalid backup');
  await expect(page.getByRole('heading',{name:'Backup & restore',exact:true})).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(5);
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.getByRole('button',{name:'+ Add expense',exact:true}).click();
  await page.getByRole('button',{name:'Save expense',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(6);
});

test('first opening is empty and setup is accessible',async({page})=>{
  await page.goto('/');
  await expect(page.getByText('Your workspace is empty.',{exact:false})).toBeVisible();
  await expect(page.locator('.stat-value').first()).toHaveText('₹0.00');
  await expect(page.locator('tbody')).not.toContainText('Basmati rice');
  await page.getByRole('button',{name:'Set up my business →',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Workspace settings'})).toBeVisible();
});
test('existing sample data is cleared only after confirmation',async({page})=>{
  await seed(page);await page.goto('/');
  page.once('dialog',d=>d.dismiss());
  await page.getByRole('button',{name:'Start completely fresh →',exact:true}).click();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries.length)).toBe(5);
  page.once('dialog',d=>d.accept());
  await page.getByRole('button',{name:'Start completely fresh →',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Workspace settings'})).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')).entries)).toEqual([]);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-recovery-v1'))[0].reason)).toBe('Before fresh start');
});
