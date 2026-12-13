export const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(n/100);
export const today=()=>new Date().toLocaleDateString('en-CA');
export function fresh(name='My business'){return {version:1,name,demo:false,items:[],products:[],entries:[],cycles:[{id:crypto.randomUUID(),name:'Batch 01',start:today(),closed:false}]};}
export function demo(){const day=today();return {version:1,name:'Sabura Kitchen',demo:true,items:[{id:'rice',name:'Basmati rice',category:'Ingredients',unit:'kg',price:8500,stock:18.5},{id:'chicken',name:'Fresh chicken',category:'Ingredients',unit:'kg',price:24000,stock:8},{id:'oil',name:'Cooking oil',category:'Ingredients',unit:'litre',price:14500,stock:6},{id:'pack',name:'Takeaway boxes',category:'Packaging',unit:'piece',price:800,stock:85},{id:'gas',name:'Cooking gas',category:'Utilities',unit:'cylinder',price:180000,stock:1}],products:[{id:'biryani',name:'Chicken biryani',price:18000,recipe:[{item:'rice',qty:.15},{item:'chicken',qty:.15},{item:'oil',qty:.02},{item:'pack',qty:1}]},{id:'ricebowl',name:'Rice bowl',price:10000,recipe:[{item:'rice',qty:.2},{item:'oil',qty:.02},{item:'pack',qty:1}]}],cycles:[{id:'opening',name:'Batch 01',start:day,end:day,closed:true},{id:'current',name:'Batch 02',start:day,closed:false}],entries:[{id:'e1',type:'expense',item:'rice',name:'Basmati rice',category:'Ingredients',qty:25,unit:'kg',amount:212500,date:day,cycle:'current'},{id:'e2',type:'expense',item:'chicken',name:'Fresh chicken',category:'Ingredients',qty:15,unit:'kg',amount:360000,date:day,cycle:'current'},{id:'e3',type:'expense',item:'pack',name:'Takeaway boxes',category:'Packaging',qty:100,unit:'piece',amount:80000,date:day,cycle:'current'},{id:'s1',type:'sale',name:'Chicken biryani',qty:42,unit:'portions',amount:756000,date:day,cycle:'current'},{id:'s2',type:'sale',name:'Rice bowl',qty:18,unit:'portions',amount:180000,date:day,cycle:'current'}]};}
export const active=s=>s.cycles.find(c=>!c.closed);
export const total=(entries,type)=>entries.filter(e=>e.type===type).reduce((a,e)=>a+e.amount,0);
export function sell(s,id,qty){const p=s.products.find(p=>p.id===id);if(!p||p.archived||!(qty>0))throw Error('Choose a product and valid quantity.');for(const r of p.recipe){const item=s.items.find(i=>i.id===r.item);if(!item||item.stock+1e-8<r.qty*qty)throw Error(`Not enough ${item?.name||'stock'}. Add stock first.`);}for(const r of p.recipe){const item=s.items.find(i=>i.id===r.item);item.stock=Number((item.stock-r.qty*qty).toFixed(4));}s.entries.push({id:crypto.randomUUID(),type:'sale',name:p.name,qty,unit:'portions',amount:Math.round(p.price*qty),date:today(),cycle:active(s).id});}

// Item setup changes must never rewrite historical amounts or recipe ratios.
export function editBuyingItem(s,id,changes){
 const item=s.items.find(i=>i.id===id);if(!item)throw Error('Item not found.');
 const name=changes.name.trim(),category=changes.category.trim();
 if(!name||!category||!Number.isSafeInteger(changes.price)||changes.price<1)throw Error('Enter a name, category and price above zero.');
 if(s.items.some(i=>i.id!==id&&i.name.toLowerCase()===name.toLowerCase()))throw Error('Another item already has this name.');
 Object.assign(item,{name,category,price:changes.price});
}
export function removeBuyingItem(s,id){
 const item=s.items.find(i=>i.id===id);if(!item)throw Error('Item not found.');
 const used=item.stock>0||s.entries.some(e=>e.item===id)||s.products.some(p=>p.recipe.some(r=>r.item===id));
 if(used)item.archived=true;else s.items=s.items.filter(i=>i.id!==id);
 return used?'hidden':'deleted';
}
export function removePurchase(s,id){
 const e=s.entries.find(e=>e.id===id);if(!e||e.type!=='expense')throw Error('Choose a purchase entry.');
 if(s.cycles.find(c=>c.id===e.cycle)?.closed)throw Error('This stock period is complete. Its old records are kept unchanged.');
 const item=s.items.find(i=>i.id===e.item);
 if(!item||item.stock+1e-8<e.qty)throw Error('This stock has already been used. Removing the purchase would make stock incorrect. Keep the purchase and log any actual waste instead.');
 item.stock=Number((item.stock-e.qty).toFixed(4));s.entries=s.entries.filter(v=>v.id!==id);
}
