// Local SVG icons: no emoji font, network request or icon CDN is required.
const paths={
 cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M2 3h3l3 12h12l2-8H6M9 15l-1 3h13"/>',
 money:'<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="12" cy="12" r="3"/><path d="M5 9h1m12 6h1"/>',
 chart:'<path d="M4 3v18h18M8 16v-4m5 4V7m5 9v-6"/>',
 box:'<path d="M3 6l9-4 9 4v12l-9 4-9-4zm0 0l9 5 9-5M12 11v11M7 4l10 5"/>',
 bin:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 book:'<path d="M5 3h15v19H5a3 3 0 010-6h15M5 3a3 3 0 00-3 3v13M8 7h8m-8 4h5"/>',
 life:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="M5 5l4 4m6 6l4 4M5 19l4-4m6-6l4-4"/>',
 lock:'<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3m-5 5v3"/>',
 shop:'<path d="M3 10h18v11H3zm0 0l2-7h14l2 7M2 10a3 3 0 005 1 3 3 0 005 0 3 3 0 005 0 3 3 0 005-1M8 21v-6h8v6"/>',
 bowl:'<path d="M3 11h18a9 9 0 01-18 0zm5 9h8M7 7c3-2-2-3 1-5m4 5c3-2-2-3 1-5m4 5c3-2-2-3 1-5"/>',
 rice:'<path d="M3 12h18a9 9 0 01-18 0zm2-1a7 7 0 0114 0M7 20h10M8 8l1 1m3-3l1 1m3 1l1 1m-6 1l1 1"/>',
 chicken:'<path d="M16 3c-4-1-8 2-8 6l-3 5-2 1a2 2 0 001 4 2 2 0 004 1l1-3 5-3c7 0 9-9 2-11zM8 9l6 5"/>',
 milk:'<path d="M8 2h8v4l3 4v12H5V10l3-4zm0 4h8M5 10h14M9 14h6v4H9z"/>',
 onion:'<path d="M11 8C3 10 2 15 6 20c3 3 9 3 12 0 4-5 3-10-5-12M11 8L8 3m5 5l3-6m-4 6V1m0 8c-5 5-5 10 0 13m0-13c5 5 5 10 0 13"/>',
 tomato:'<path d="M11 7C1 3 0 21 11 22c12 1 15-19 2-15M7 4l5 4 5-5m-5 5V1m-1 8l-6 3m7-3l6 3"/>',
 oil:'<path d="M9 2h6v4l3 3v13H6V9l3-3zm0 4h6M7 12h10m-5 1c-5 6-4 7 0 7s5-1 0-7"/>',
 fire:'<path d="M13 2c4 7-1 7 4 10 1-2 1-3 1-5 8 11 0 16-6 16C2 23-1 13 8 7c-1 8 4 7 5-5z"/>',
 drink:'<path d="M5 7h14l-2 15H7zm7 0l2-5h5M5 12h14M4 7h16"/>',
 plate:'<circle cx="13" cy="12" r="7"/><circle cx="13" cy="12" r="4"/><path d="M2 2v7a2 2 0 004 0V2M4 2v20m18-20v20m0-20c-3 0-3 9 0 9"/>',
 bulb:'<path d="M8 17c0-3-3-4-3-8a7 7 0 0114 0c0 4-3 5-3 8zm0 3h8m-6 3h4M9 8l3 3 3-3m-3 3v6"/>',
 image:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="M2 18l6-6 4 4 4-5 6 6"/>'};
const map={'🛒':'cart','💰':'money','📊':'chart','📦':'box','🗑️':'bin','🗑':'bin','📒':'book','🛟':'life','🔒':'lock','🏪':'shop','🥣':'bowl','🍚':'rice','🍗':'chicken','🥘':'bowl','🥛':'milk','🧅':'onion','🍅':'tomato','🫙':'oil','🔥':'fire','🥤':'drink','🍽️':'plate','🍽':'plate','💡':'bulb','🖼️':'image'};
export function svgIcon(symbol){const path=paths[map[symbol]];return path?`<svg class="local-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`:symbol}
export function decorateIcons(root){if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);const keys=Object.keys(map).sort((a,b)=>b.length-a.length);for(const node of nodes){if(node.parentElement.closest('.screen-reader-only,svg,script,style,textarea,option'))continue;const text=node.textContent;let at=0,found=false;const frag=document.createDocumentFragment();while(at<text.length){let pos=text.length,key=null;for(const k of keys){const p=text.indexOf(k,at);if(p>=0&&p<pos){pos=p;key=k}}if(!key){frag.append(document.createTextNode(text.slice(at)));break}found=true;frag.append(document.createTextNode(text.slice(at,pos)));const span=document.createElement('span');span.className='drawn-icon';span.innerHTML=svgIcon(key);const sr=document.createElement('span');sr.className='screen-reader-only';sr.textContent=key;span.append(sr);frag.append(span);at=pos+key.length}if(found)node.replaceWith(frag)}}
