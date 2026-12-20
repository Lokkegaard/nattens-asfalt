// Samler spillet i én fil: node build.mjs
import {readFileSync as r,writeFileSync as w} from 'node:fs';
const d=new URL('.',import.meta.url),f=p=>r(new URL(p,d),'utf8');
let h=f('index.html').replace('<link rel="stylesheet" href="style.css">',()=>`<style>\n${f('style.css')}</style>`);
h=h.replace(/<script src="(.+?)"><\/script>/g,(_,s)=>`<script>\n${f(s)}</script>`);
w(new URL('nattens-asfalt.html',d),h);console.log('nattens-asfalt.html',h.length,'tegn');
