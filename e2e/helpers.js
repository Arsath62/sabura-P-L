import {expect} from '@playwright/test';
import {demo} from '../src/store.js';
export async function seed(page){await page.addInitScript(data=>{if(!localStorage.getItem('sabura-v1'))localStorage.setItem('sabura-v1',JSON.stringify(data))},demo())}
export const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')));
export async function pin(page,value='5555'){await expect(page.getByRole('heading',{name:'Enter your 4-digit PIN'})).toBeVisible();for(const n of value)await page.locator(`[data-pin="${n}"]`).click();await page.getByRole('button',{name:'Confirm & save',exact:true}).click()}
export async function offlineReady(page){await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}))})}
