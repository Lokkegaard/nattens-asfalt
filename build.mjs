// Samler spillet i én fil: node build.mjs
// Skriver også versionen og fillisten i sw.js, så appen kan køre uden net
// Mærker også filerne i index.html med en version, så browseren ikke blander gamle og nye filer
import {readFileSync as r,writeFileSync as w} from 'node:fs';
import {createHash} from 'node:crypto';
const d=new URL('.',import.meta.url),f=p=>r(new URL(p,d),'utf8'),REF=/(href|src)="((?:js\/)?[\w-]+\.(?:css|js))(?:\?v=\w+)?"/g;
const ren=f('index.html').replace(REF,'$1="$2"'),filer=[...ren.matchAll(REF)].map(m=>m[2]);
const net=['manifest.webmanifest','ikoner/ikon-32.png','ikoner/ikon-180.png','ikoner/ikon-192.png','ikoner/ikon-512.png'];
const v=createHash('sha256').update(filer.map(f).join('\0')).update(net.map(p=>r(new URL(p,d),'base64')).join()).digest('hex').slice(0,8);
w(new URL('index.html',d),ren.replace(REF,`$1="$2?v=${v}"`));
w(new URL('sw.js',d),f('sw.js').replace(/^const V=.*$/m,`const V='${v}';`).replace(/^const FILER=.*$/m,`const FILER=${JSON.stringify([...filer.map(q=>`${q}?v=${v}`),...net])};`));
let h=ren.replace(/<!-- kun på nettet -->[^]*?<!-- \/kun på nettet -->\n/,'').replace('<link rel="stylesheet" href="style.css">',()=>`<style>\n${f('style.css')}</style>`);
h=h.replace(/<script src="(.+?)"><\/script>/g,(_,s)=>`<script>\n${f(s)}</script>`);
w(new URL('nattens-asfalt.html',d),h);console.log('nattens-asfalt.html',h.length,'tegn, version',v);
