import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {demo} from '../src/store.js';

test('update button activates a new build at same address and preserves saved data',async({page,context,isMobile})=>{
  let revision=1;
  const root=resolve('dist');
  const server=createServer(async(req,res)=>{try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const path=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!path.startsWith(root+'/')){res.writeHead(403);res.end();return}
    let body=await readFile(path);
    if(pathname==='/sw.js')body=Buffer.from(body.toString().replace('const CACHE = `sabura-${ROOT}-',`const CACHE = \`sabura-\${ROOT}-test-${revision}-`));
    res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html'}[extname(path)]||'application/octet-stream','Cache-Control':'no-store'});res.end(body);
  }catch{res.writeHead(404);res.end()}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url=`http://127.0.0.1:${server.address().port}/`;
  try{
    await page.goto(url);
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}))});
    const saved=demo();saved.demo=false;saved.name='Real saved business';
    await page.evaluate(data=>localStorage.setItem('sabura-v1',JSON.stringify(data)),saved);
    await page.reload();
    const open=()=>isMobile?page.getByRole('button',{name:'↻ Updates',exact:true}).click():page.locator('.sidebar [data-action=updates]').click();
    await open();
    await page.locator('#check-update').click();
    await expect(page.locator('#update-status')).toContainText('latest published version');
    await context.setOffline(true);
    await page.locator('#check-update').click();
    await expect(page.locator('#update-status')).toContainText('You are offline');
    await context.setOffline(false);
    revision=2;
    await page.locator('#check-update').click();
    await expect.poll(()=>page.evaluate(()=>navigator.serviceWorker.controller?.scriptURL)).toContain('/sw.js');
    await expect(page.locator('.modal')).toHaveCount(0);
    expect(page.url()).toBe(url);
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')))).toEqual(saved);
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-recovery-v1'))[0].reason)).toBe('Before app update');
    await context.setOffline(true);await page.reload();
    await expect(page.getByRole('heading',{name:'Expense ledger'})).toBeVisible();
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('sabura-v1')))).toEqual(saved);
  }finally{server.closeAllConnections();await new Promise(r=>server.close(r))}
});
