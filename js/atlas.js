// Pixel-sprites tegnet i kode: folk, træer, buske og blomster. 16 pixels pr. meter.
const ATLAS={r:{},make(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d',{willReadFrequently:true});let X=1,Y=1,RH=0;const r=rng(4242);
  const put=(n,w,h,f)=>{if(X+w+1>512){X=1;Y+=RH+1;RH=0;}const ox=X,oy=Y;f((x,y,col,ww=1,hh=1)=>{g.fillStyle=col;g.fillRect(ox+Math.round(x),oy+Math.round(y),ww,hh);},w,h);this.r[n]=[ox/512,oy/512,(ox+w)/512,(oy+h)/512,w/16,h/16];X+=w+1;RH=Math.max(RH,h);};
  // løv: klumper af blade med lys fra øverste venstre side
  const leaf=(p,cx,cy,rx,ry,pal,n)=>{const L=[];for(let i=0;i<n;i++){const a=r()*6.28,q=Math.sqrt(r());L.push([cx+Math.cos(a)*q*rx,cy+Math.sin(a)*q*ry]);}L.sort((a,b)=>b[1]-a[1]);
    for(const[x,y]of L){const s=1.5+r()*2.2,t=.5-(x-cx)/rx*.28-(y-cy)/ry*.42+(r()-.5)*.25;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<=s*s){const k=clamp(Math.floor((t-(i+j)*.055+(r()-.5)*.14)*pal.length),0,pal.length-1);p(x+i,y+j,pal[k]);}}};
  const G1=['#16301f','#21482a','#2f6234','#467f3d','#6c9c48','#98b95a'],G2=['#1c2f16','#30491d','#4a6627','#6b8533','#93a545','#c0c264'],G3=['#0f2622','#17392f','#22503c','#33694a','#4c8457','#6f9f67'],AU=['#4a2412','#74371a','#a04f20','#c8722c','#e09a44','#f0c270'];
  [['tree0',G1],['tree1',G2],['tree2',AU]].forEach(([n,P],k)=>put(n,60,76,p=>{for(let y=44;y<76;y++){const w=y>71?4:2;for(let x=-w;x<=w;x++)p(30+x+Math.sin(y*.3)*.8,y,x<0?'#7a5638':x<2?'#573a26':'#38251a');}leaf(p,30,38,22,12,P,90);leaf(p,20,27,15,12,P,70);leaf(p,40,25,15,12,P,70);leaf(p,30,15,16,11,P,80);}));
  put('gran',44,84,p=>{for(let y=70;y<84;y++)for(let x=-2;x<=2;x++)p(22+x,y,x<0?'#6b4a32':'#3d2a1d');for(let t=0;t<7;t++){const y0=3+t*10,w=5+t*2.5;for(let y=0;y<16;y++){const hw=w*(y/15)+r()*1.5;for(let x=-hw;x<=hw;x++)if(y<13||r()<.6)p(22+x,y0+y,G3[clamp(Math.floor(3.2-x/w*1.5-y*.09+r()*1.6),0,5)]);}}});
  put('birk',44,78,p=>{for(let y=14;y<78;y++)for(let x=-2;x<=1;x++)p(22+x+Math.sin(y*.12)*1.5,y,r()<.16?'#3a3630':x<0?'#e9e2cf':'#b5ac98');leaf(p,15,26,10,12,G2,50);leaf(p,30,30,11,12,G2,55);leaf(p,23,13,13,10,G2,60);leaf(p,22,42,15,7,G2,36);});
  const bush=(n,P,fl)=>put(n,36,24,p=>{leaf(p,18,14,14,8,P,60);if(fl)for(let i=0;i<46;i++){const a=r()*6.28,q=Math.sqrt(r()),x=18+Math.cos(a)*q*15,y=12+Math.sin(a)*q*9,k=pickR(fl,r);p(x,y,k,2,2);p(x,y,fl[0]);}});
  bush('busk0',G1);bush('busk1',G2);bush('rose',G1,['#ffd0d8','#e8577c','#c22f58','#f58aa4']);bush('hvid',G3,['#ffffff','#f3ead2','#ddd0ae']);bush('lyng',G2,['#e3b5f0','#a45fc4','#7a3f9e']);bush('gul',G1,['#fff2a0','#f2c230','#d8951c']);
  const fl=(n,cols)=>put(n,30,18,p=>{for(let i=0;i<34;i++){const x=r()*28,h=4+r()*9;for(let y=0;y<h;y++)p(x+Math.sin(y*.4+i)*.6,17-y,pickR(['#2f6234','#4b8040','#7a9c46'],r));if(i%2===0){const k=pickR(cols,r);p(x-1,17-h,k,3,1);p(x,16-h,k,1,3);p(x,17-h,'#ffe9a0');}}});
  fl('valmue',['#e2402f','#ff6a4a','#c22a22']);fl('margerit',['#fffaf0','#f2ead6']);fl('kornblomst',['#5a7de0','#8ba6f5','#c8d4ff']);fl('blandet',['#f2c230','#e8577c','#fffaf0','#8ba6f5']);
  put('siv',18,34,p=>{for(let i=0;i<16;i++){const x=1+r()*15,h=14+r()*18;for(let y=0;y<h;y++)p(x+y*y*.004*(i%2?1:-1),33-y,y>h-6&&i%3===0?'#5b3a20':pickR(['#8b8a45','#a7a356','#6d7439'],r));}});
  put('stokrose',16,44,p=>{for(const x of[4,8,12]){const h=26+r()*16;for(let y=0;y<h;y++)p(x,43-y,'#4b7a3c');for(let y=8;y<h;y+=4){const k=pickR(['#e8577c','#f5a3b8','#b0345e','#ffe0c8'],r);p(x-2,43-y,k,4,3);p(x-1,42-y,'#fff0d0');}for(let i=0;i<5;i++)p(x-3+r()*5,40-r()*9,'#2f6234',2,2);}});
  put('tot',20,12,p=>{for(let i=0;i<22;i++){const x=r()*19,h=3+r()*8;for(let y=0;y<h;y++)p(x+(i%2?1:-1)*y*.12,11-y,pickR(['#2f6234','#4b8040','#6c9c48','#98b95a'],r));}});
  // tilskuere: store hoveder og tydelige silhuetter
  const J=[['#c4452f','#8c2c22'],['#2f7390','#1f4c66'],['#dfb458','#a87a2c'],['#e6dfcb','#aaa18c'],['#4d7a45','#2f5232'],['#6b4f8a','#46325f'],['#d9772c','#9a4c1a'],['#34424f','#202a34']],HA=['#2a1a12','#6b3c1c','#d8a84c','#a33f1e','#e2ddd0','#1c2030'];
  for(let k=0;k<12;k++){const j=J[k%8],h=HA[(k*5+1)%6],sk=k%4===3?['#9a6543','#74472c']:['#f0c199','#cf9468'],cap=k%3===1,skirt=k%4===1,arm=k%3===0;for(let f=0;f<2;f++)put('folk'+k+(f?'b':''),18,30,p=>{const u=f?1:0;
    p(6,25,'#26303c',3,4);p(10,25,'#26303c',3,4);p(5,28,'#14181d',4,2);p(10,28,'#14181d',4,2);if(skirt){p(5,21,j[1],9,5);p(5,21,j[0],4,5);}else{p(6,21,'#38485a',7,4);}
    p(5,13+u,j[0],8,9);p(11,13+u,j[1],3,9);p(5,21+u,j[1],9,1);p(9,14+u,'#fff3d6',1,2);if(arm&&f){p(2,6,j[0],3,9);p(2,4,sk[0],3,3);}else{p(3,14+u,j[0],2,7);p(3,20+u,sk[0],2,2);}p(14,14+u,j[1],2,7);p(14,20+u,sk[1],2,2);
    p(4,3+u,sk[0],10,10);p(12,4+u,sk[1],2,8);p(5,12+u,sk[1],8,1);p(6,7+u,'#1b1512',1,3);p(10,7+u,'#1b1512',1,3);p(4,1+u,h,10,4);p(3,3+u,h,2,k%2?9:5);p(13,3+u,h,2,k%2?8:4);p(6,1+u,shade(h,.35),4,1);if(cap){p(3,0+u,j[0],12,4);p(3,4+u,j[1],7,1);}});}
  put('maage',14,8,p=>{p(0,2,'#d8dcdc',5,1);p(9,2,'#d8dcdc',5,1);p(4,3,'#ffffff',6,2);p(10,4,'#e8a030',2,1);});
  // mørk kant om alle figurer, som gør dem tydelige mod baggrunden
  const im=g.getImageData(0,0,512,512),d=im.data,o=d.slice();for(let y=1;y<511;y++)for(let x=1;x<511;x++){const i=(y*512+x)*4;if(!o[i+3])continue;if(!o[i+3-4]||!o[i+3+4]||!o[i+3-2048]||!o[i+3+2048])for(let k=0;k<3;k++)d[i+k]=o[i+k]*.62;}g.putImageData(im,0,0);return c;}};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(c=>Math.round(c+(255-c)*f)).join(',')+')';};
// Sætter en sprite i en statisk model. Fødderne står i (x,y,z)
MB.prototype.spr=function(n,x,y,z,s=1,tint=1,sway=0){const a=ATLAS.r[n],w=a[4]*s/2,h=a[5]*s,V=(dx,dy,u,v,k)=>this.v.push(x+dx,y+dy,z,0,.55,.83,u,v,tint,1+k,-9,0),f=x*7.3%1>.5?[a[2],a[0]]:[a[0],a[2]];V(-w,0,f[0],a[3],0);V(w,0,f[1],a[3],0);V(w,h,f[1],a[1],sway);V(-w,0,f[0],a[3],0);V(w,h,f[1],a[1],sway);V(-w,h,f[0],a[1],sway);};
