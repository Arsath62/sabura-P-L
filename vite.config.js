import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import pkg from './package.json' with {type:'json'};
import {defineConfig} from 'vite';
const version=pkg.version+'-'+createHash('sha256').update(readdirSync('src').filter(p=>!p.includes('.test.')).sort().map(p=>readFileSync('src/'+p,'utf8')).join('')+readFileSync('public/sw.js','utf8')).digest('hex').slice(0,8);
export default defineConfig({define:{__APP_VERSION__:JSON.stringify(version)},base:'./',server:{host:'0.0.0.0',allowedHosts:true},preview:{host:'0.0.0.0',allowedHosts:true}});
