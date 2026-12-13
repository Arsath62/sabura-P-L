import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demo,fresh,sell,total,money,active} from './store.js';
test('sale deducts exact recipe stock and records integer paise',()=>{const s=demo();sell(s,'biryani',2);assert.equal(s.items[0].stock,18.2);assert.equal(s.items[1].stock,7.7);assert.equal(s.entries.at(-1).amount,36000);assert.equal(s.entries.at(-1).cycle,active(s).id)});
test('insufficient stock rejects sale without partial deduction',()=>{const s=demo(),before=JSON.stringify(s);assert.throws(()=>sell(s,'biryani',1000),/Not enough/);assert.equal(JSON.stringify(s),before)});
test('wastage does not double count purchase expense',()=>{const s=demo(),before=total(s.entries,'expense');s.entries.push({type:'waste',amount:8500});assert.equal(total(s.entries,'expense'),before)});
test('currency uses paise',()=>{assert.match(money(12345),/123.45/)});

test('new workspaces contain no sample logs, items or products',()=>{const s=fresh();assert.equal(s.demo,false);assert.equal(s.name,'My business');assert.deepEqual(s.entries,[]);assert.deepEqual(s.items,[]);assert.deepEqual(s.products,[]);assert.equal(s.cycles.length,1);assert.equal(active(s).name,'Batch 01');assert.equal(total(s.entries,'sale'),0);assert.equal(total(s.entries,'expense'),0)});

test('changing buying item updates future defaults without changing past bills or stock',async()=>{const {editBuyingItem}=await import('./store.js');const s=demo(),before=JSON.stringify(s.entries);editBuyingItem(s,'rice',{name:'Rice new',category:'Other',price:9900});assert.equal(s.items[0].category,'Other');assert.equal(s.items[0].price,9900);assert.equal(s.items[0].stock,18.5);assert.equal(JSON.stringify(s.entries),before)});
test('used buying items are hidden, not destroyed, and recipe deductions still work',async()=>{const {removeBuyingItem}=await import('./store.js');const s=demo(),count=s.entries.length;assert.equal(removeBuyingItem(s,'rice'),'hidden');assert.equal(s.items[0].archived,true);sell(s,'biryani',1);assert.equal(s.items[0].stock,18.35);assert.equal(s.entries.length,count+1)});
test('unused buying items can be deleted completely',async()=>{const {removeBuyingItem}=await import('./store.js');const s=fresh();s.items.push({id:'unused',name:'Unused',stock:0,price:100,category:'Other',unit:'piece'});assert.equal(removeBuyingItem(s,'unused'),'deleted');assert.equal(s.items.length,0)});
test('removing purchase reverses stock and money together',async()=>{const {removePurchase}=await import('./store.js');const s=demo();s.items.find(i=>i.id==='pack').stock=100;const before=total(s.entries,'expense');removePurchase(s,'e3');assert.equal(s.items.find(i=>i.id==='pack').stock,0);assert.equal(total(s.entries,'expense'),before-80000)});

test('used purchase and closed periods cannot be removed and remain unchanged',async()=>{const {removePurchase}=await import('./store.js');const s=demo(),before=JSON.stringify(s);assert.throws(()=>removePurchase(s,'e1'),/already been used/);assert.equal(JSON.stringify(s),before);s.entries[0].cycle='opening';const closed=JSON.stringify(s);assert.throws(()=>removePurchase(s,'e1'),/complete/);assert.equal(JSON.stringify(s),closed)});
