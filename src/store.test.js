import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demo,sell,total,money,active} from './store.js';
test('sale deducts exact recipe stock and records integer paise',()=>{const s=demo();sell(s,'biryani',2);assert.equal(s.items[0].stock,18.2);assert.equal(s.items[1].stock,7.7);assert.equal(s.entries.at(-1).amount,36000);assert.equal(s.entries.at(-1).cycle,active(s).id)});
test('insufficient stock rejects sale without partial deduction',()=>{const s=demo(),before=JSON.stringify(s);assert.throws(()=>sell(s,'biryani',1000),/Not enough/);assert.equal(JSON.stringify(s),before)});
test('wastage does not double count purchase expense',()=>{const s=demo(),before=total(s.entries,'expense');s.entries.push({type:'waste',amount:8500});assert.equal(total(s.entries,'expense'),before)});
test('currency uses paise',()=>{assert.match(money(12345),/123.45/)});
