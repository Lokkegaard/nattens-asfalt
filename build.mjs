// Samler spillet i én fil: node build.mjs
// Mærker også filerne i index.html med en version, så browseren ikke blander gamle og nye filer
import {readFileSync as r,writeFileSync as w} from 'node:fs';
import {createHash} from 'node:crypto';
const d=new URL('.',import.meta.url),f=p=>r(new URL(p,d),'utf8'),REF=/(href|src)="((?:js\/)?[\w-]+\.(?:css|js))(?:\?v=\w+)?"/g;
const ren=f('index.html').replace(REF,'$1="$2"'),filer=[...ren.matchAll(REF)].map(m=>m[2]);
const v=createHash('sha256').update(filer.map(f).join('\0')).digest('hex').slice(0,8);
w(new URL('index.html',d),ren.replace(REF,`$1="$2?v=${v}"`));
let h=ren.replace('<link rel="stylesheet" href="style.css">',()=>`<style>\n${f('style.css')}</style>`);
h=h.replace(/<script src="(.+?)"><\/script>/g,(_,s)=>`<script>\n${f(s)}</script>`);
w(new URL('nattens-asfalt.html',d),h);console.log('nattens-asfalt.html',h.length,'tegn, version',v);
