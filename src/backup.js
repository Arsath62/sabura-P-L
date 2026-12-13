import { PDFDocument, PDFName, PDFHexString, StandardFonts, rgb } from 'pdf-lib';
import { total } from './store.js';

export const DATA_KEY = 'sabura-v1';
const SNAPSHOTS_KEY = 'sabura-recovery-v1';
const text = v => typeof v === 'string' && v.length > 0 && v.length <= 300;
const validDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const amount = v => Number.isSafeInteger(v) && v >= 0;
export function validate(s) {
  const fail = () => { throw new Error('This is not a valid Sabura backup. Choose a PDF or JSON exported by this app.'); };
  if (!s || s.version !== 1 || !text(s.name) || !['items','products','entries','cycles'].every(k => Array.isArray(s[k]))) fail();
  for (const key of ['items','products','entries','cycles']) {
    if (s[key].length > 100000 || s[key].some(v => !v || !text(v.id)) || new Set(s[key].map(v=>v.id)).size !== s[key].length) fail();
  }
  if (s.cycles.filter(c => c.closed === false).length !== 1) fail();
  for (const c of s.cycles) if (!text(c.name) || !validDate(c.start) || typeof c.closed !== 'boolean' || (c.closed && !validDate(c.end))) fail();
  for (const i of s.items) if ((i.archived!==undefined && typeof i.archived!=='boolean') || !text(i.name) || !text(i.unit) || !text(i.category) || !amount(i.price) || !Number.isFinite(i.stock) || i.stock < 0) fail();
  for (const p of s.products) if ((p.archived!==undefined && typeof p.archived!=='boolean') || !text(p.name) || !amount(p.price) || !Array.isArray(p.recipe) || p.recipe.some(r => !r || !s.items.some(i=>i.id===r.item) || !Number.isFinite(r.qty) || r.qty <= 0) || new Set(p.recipe.map(r=>r.item)).size !== p.recipe.length) fail();
  for (const e of s.entries) if (!['sale','expense','waste'].includes(e.type) || !amount(e.amount) || !Number.isFinite(e.qty) || e.qty <= 0 || !text(e.name) || !text(e.unit) || !validDate(e.date) || !s.cycles.some(c=>c.id===e.cycle) || (e.category !== undefined && !text(e.category))) fail();
  for(const i of [...s.items,...s.products]) {
    if(i.icon!==undefined && (typeof i.icon!=='string'||i.icon.length>30))fail();
    if(i.photo!==undefined && (typeof i.photo!=='string'||i.photo.length>200000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(i.photo)))fail();
  }
  for(const e of s.entries)if(e.stockEffects!==undefined && (!Array.isArray(e.stockEffects)||e.stockEffects.some(r=>!r||!s.items.some(i=>i.id===r.item)||!Number.isFinite(r.qty))||new Set(e.stockEffects.map(r=>r.item)).size!==e.stockEffects.length))fail();
  for(const e of s.entries)if((e.unitPrice!==undefined&&!amount(e.unitPrice))||(e.legacyStockUnchanged!==undefined&&typeof e.legacyStockUnchanged!=='boolean'))fail();
  return s;
}
export function snapshots(storage = localStorage) {
  try { const data=JSON.parse(storage.getItem(SNAPSHOTS_KEY)||'[]');return Array.isArray(data)?data.filter(v=>{try{return validDate(v.created?.slice(0,10)) && !!validate(v.data)}catch{return false}}):[]; } catch { return []; }
}
export function snapshot(data, reason = 'Daily recovery', storage = localStorage) {
  validate(data);
  const list = snapshots(storage), day = new Date().toISOString().slice(0,10);
  if (reason === 'Daily recovery' && list.some(v=>v.created.slice(0,10)===day && v.reason===reason)) return;
  list.unshift({created:new Date().toISOString(),reason,data:structuredClone(data)});
  storage.setItem(SNAPSHOTS_KEY,JSON.stringify(list.slice(0,10)));
}
export function persist(data, storage = localStorage) {
  validate(data);
  let recoverySaved=true;
  try { const old=storage.getItem(DATA_KEY);snapshot(old?validate(JSON.parse(old)):data,'Daily recovery',storage); } catch { recoverySaved=false; }
  storage.setItem(DATA_KEY,JSON.stringify(data));
  return recoverySaved;
}
export const envelope = state => ({format:'sabura-backup',version:1,exportedAt:new Date().toISOString(),data:validate(state)});
export function parseJSON(raw) { const parsed=JSON.parse(raw); return validate(parsed?.format==='sabura-backup'?parsed.data:parsed); }
export async function makePDF(state) {
  const data=envelope(state), doc=await PDFDocument.create();
  doc.setTitle('Sabura P/L - report and restorable backup');
  doc.setSubject('Keep the original PDF to restore the full workspace in Sabura.');
  const raw=JSON.stringify(data);
  doc.catalog.set(PDFName.of('SaburaBackup'),PDFHexString.fromText(raw));
  await doc.attach(new TextEncoder().encode(raw),'sabura-backup.json',{mimeType:'application/json',description:'Full Sabura workspace backup'});
  const font=await doc.embedFont(StandardFonts.Helvetica), bold=await doc.embedFont(StandardFonts.HelveticaBold);
  // Built-in PDF fonts cover Latin text. Keep the embedded backup lossless for all scripts.
  const safe=s=>String(s).replace(/[^\x20-\x7e]/g,'?');
  let page,y;
  const line=(text,size=11,strong=false)=>{if(!page||y<55){page=doc.addPage([595,842]);y=790;}page.drawText(safe(text).slice(0,100),{x:45,y,size,font:strong?bold:font,color:rgb(.15,.3,.23)});y-=size+12;};
  const rupees=n=>`INR ${(n/100).toFixed(2)}`;
  line('SABURA / PROFIT & LOSS',22,true);line(state.name,16,true);line(`Backup created: ${new Date().toISOString()}`);line('');
  line('A readable report. A complete, restorable backup.',13,true);
  line('To restore: open Sabura > Backup & restore > Upload backup.');
  line('Select this original PDF. Review the details and confirm restore.');
  line('Do not print-to-PDF or edit this file: that can remove its backup data.');
  line('This file contains business data. Store it privately on another device or drive.');line('');
  const sales=total(state.entries,'sale'),expenses=total(state.entries,'expense');
  line(`Total sales: ${rupees(sales)}`,13,true);line(`Total expenses: ${rupees(expenses)}`,13,true);line(`Money left (sales minus purchases): ${rupees(sales-expenses)}`,13,true);
  line('Sales minus purchases. This is not an inventory-valued profit report.');
  line(`Inventory items: ${state.items.length} | Products: ${state.products.length} | Entries: ${state.entries.length}`);
  line('');line('ENTRY HISTORY',14,true);
  for(const e of state.entries){line(`${e.date} | ${e.type.toUpperCase()} | ${e.name}`,11,true);line(`Quantity: ${e.qty} ${e.unit} | ${rupees(e.amount)}`);}
  return doc.save();
}
export async function readBackup(file) {
  if (!file || file.size > 25*1024*1024) throw new Error('Choose a backup smaller than 25 MB.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(new TextDecoder().decode(bytes.slice(0,5))==='%PDF-') {
    let doc;try { doc=await PDFDocument.load(bytes); } catch { throw new Error('This PDF cannot be read. Choose the original Sabura backup PDF or JSON.'); }
    const payload=doc.catalog.get(PDFName.of('SaburaBackup'));
    if(!(payload instanceof PDFHexString))throw new Error('This PDF has no Sabura backup data. Upload the original backup, not a scan or a printed copy.');
    return parseJSON(payload.decodeText());
  }
  try { return parseJSON(new TextDecoder().decode(bytes)); } catch { throw new Error('Invalid backup. Upload a PDF or JSON exported by Sabura.'); }
}
