import {today,active} from './store.js';
export const checkPin=pin=>/^\d{4}$/.test(String(pin))&&String(pin)==='5555';
export const automaticTheme=(date=new Date())=>date.getHours()>=7&&date.getHours()<19?'day':'night';
export function effectsFor(s,type,id,qty){
 if(type==='sale'){const p=s.products.find(p=>p.id===id);if(!p)throw Error('Choose a selling item.');return p.recipe.map(r=>({item:r.item,qty:Number((-r.qty*qty).toFixed(4))}));}
 if(!s.items.some(i=>i.id===id))throw Error('Choose an item.');return [{item:id,qty:type==='expense'?qty:-qty}];
}
export function oldEffects(e){return e.stockEffects||(e.type==='expense'?[{item:e.item,qty:e.qty}]:e.type==='waste'?[{item:e.item,qty:-e.qty}]:[])}
export function recordAmount(old,chosen,qty,price){const sameItem=old&&(old.item?old.item===chosen?.id:old.name===chosen?.name);return sameItem&&qty===old.qty&&price===(old.unitPrice??Math.round(old.amount/old.qty))?old.amount:Math.round(price*qty)}
export function changeRecord(s,input,oldId){
 const old=oldId?s.entries.find(e=>e.id===oldId):null;
 if(oldId&&!old)throw Error('Record not found.');
 const {type,item,qty,price,date}=input;
 if(!['expense','sale','waste'].includes(type)||!Number.isFinite(qty)||qty<=0||!Number.isSafeInteger(price)||price<0||!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date)))throw Error('Check the item, quantity, price and date.');
 const chosen=(type==='sale'?s.products:s.items).find(i=>i.id===item);if(!chosen)throw Error('Choose an item first.');
 const legacy=!!old?.legacyStockUnchanged||(old?.type==='sale'&&!old.stockEffects);
 const effects=legacy?[]:effectsFor(s,type,item,qty);
 const delta=new Map();for(const r of old?oldEffects(old):[])delta.set(r.item,(delta.get(r.item)||0)-r.qty);for(const r of effects)delta.set(r.item,(delta.get(r.item)||0)+r.qty);
 for(const [id,q]of delta){const i=s.items.find(i=>i.id===id);if(!i||i.stock+q<-.00001)throw Error(`Not enough ${i?.name||'stock'} to make this change. Check your stock first.`)}
 const amount=recordAmount(old,chosen,qty,price);if(!Number.isSafeInteger(amount))throw Error('Amount is too large.');
 for(const [id,q]of delta){const i=s.items.find(i=>i.id===id);i.stock=Number(Math.max(0,i.stock+q).toFixed(4))}
 const entry={...(old||{}),id:old?.id||crypto.randomUUID(),type,item,name:chosen.name,category:chosen.category||'Sales',qty,unit:chosen.unit||'portion',amount,unitPrice:price,date,cycle:old?.cycle||active(s).id,stockEffects:effects};
 if(legacy)entry.legacyStockUnchanged=true;
 if(old)s.entries[s.entries.findIndex(e=>e.id===oldId)]=entry;else s.entries.push(entry);
 return entry;
}
export function deleteRecord(s,id){const e=s.entries.find(e=>e.id===id);if(!e)throw Error('Record not found.');const effects=oldEffects(e);for(const r of effects){const i=s.items.find(i=>i.id===r.item);if(!i||i.stock-r.qty<-.00001)throw Error('This purchase stock is already used. Correct stock before removing this purchase.')}for(const r of effects){const i=s.items.find(i=>i.id===r.item);i.stock=Number(Math.max(0,i.stock-r.qty).toFixed(4))}s.entries=s.entries.filter(e=>e.id!==id)}
export function newRecordDefaults(type){return {type,qty:1,price:0,date:today()}}
