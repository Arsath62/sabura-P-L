import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const hash=createHash('sha256').update(readFileSync('dist/index.html')).update(readFileSync('public/sw.js')).digest('hex').slice(0,16);
const path='dist/sw.js';
writeFileSync(path,readFileSync(path,'utf8').replaceAll('__BUILD_ID__',hash));
