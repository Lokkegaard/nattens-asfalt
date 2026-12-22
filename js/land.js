// Landskaberne langs landevejen. Hvert distrikt har sin egen vej, der skifter mellem nogle strækninger på 220 meter.
// Strækninger: 0 skov, 1 landsby, 2 lyng og klipper, 3 marker, 4 containerhavn, 5 strand og lystbåde, 6 industri, 7 kridtklinter, 8 storby, 9 hængebro
// lift løfter hele vejen over havet. day og nat retter himlen og lyset fra SUN og NITE i world.js
const LAND=[
  {z:[4,4,1,4,0],day:{haze:[.80,.40,.16]},nat:{city:.5,hor:[.040,.036,.064]}},
  {z:[5,5,3,5,1],day:{zen:[.16,.40,.62],hor:[1.0,.80,.58],fog:[.62,.58,.52]},nat:{hor:[.020,.044,.086],amb:[.044,.062,.116]}},
  {z:[6,6,0,6,3],day:{zen:[.30,.33,.30],hor:[1.0,.74,.34],haze:[.80,.46,.08],fog:[.62,.50,.26],fogD:.0030},nat:{zen:[.012,.012,.018],hor:[.070,.052,.022],haze:[.055,.034,.010],fog:[.034,.027,.015],fogD:.0034}},
  {z:[7,7,2,7,0],lift:9,day:{zen:[.14,.34,.60],hor:[.96,.74,.60],fog:[.60,.56,.56]},nat:{hor:[.018,.036,.092],key:[.14,.20,.34]}},
  {z:[8,8,0,8,1],day:{zen:[.22,.30,.46],hor:[1.0,.62,.42],haze:[.80,.32,.14]},nat:{city:1.3,hor:[.085,.048,.070],haze:[.070,.030,.022],fog:[.026,.018,.034],zen:[.010,.010,.034]}},
  {z:[8,9,7,9],lift:8,day:{hor:[1.0,.60,.50],haze:[.82,.26,.20],zen:[.20,.24,.50]},nat:{city:1,zen:[.006,.010,.044],hor:[.040,.036,.105],haze:[.030,.022,.060],key:[.12,.17,.32]}},
];
const zoneAt=(S,i)=>{if(S.rail&&i>S.finish-16)return 3;const z=LAND[S.d||0].z;return z[Math.floor((i+30)/44)%z.length];};
// vejlygter: gamle lanterner i det fri og i byen, høje master i havn, industri, storby og på broen
const lampsAt=(S,i)=>{const z=zoneAt(S,i),L=lampZ(z);return L.tall&&S.gv?.some(g=>i*5>g.a-60&&i*5<g.b+65)?{...L,z:L.z.filter(q=>q<0)}:L;}; // høje master til højre fjernes ved genveje
const lampZ=z=>{return z===1?{z:[-6.6,6.6],h:4.7}:z===8||z===9?{z:[-4.8,4.8],h:7.1,tall:1}:z===4||z===6?{z:[-4.8],h:7.1,tall:1}:{z:[-6.6],h:4.7};};
Object.assign(Props,{
  // jernbanen på tværs af vejen i politijagten: skinner, dæmning ud over vandet og krydsmærker
  bane(m,X,y){m.mat('#4c331f',.9,-8);for(let z=-118;z<=118;z+=1.5)if(Math.abs(z)>5.6)m.box(X,y+.04,z,2.6,.12,.28);m.mat('#8f8272',.95,-10);m.box(X,y-.02,62,3.6,.1,112);m.box(X,y-.02,-22,3.6,.1,33);m.mat('#9aa3a6',.3,.6);for(const s of[-1,1])m.box(X+s*.72,y+.10,0,.09,.14,236);m.mat('#5a4636',.9,-8);m.box(X,y-.5,-80,3.2,.8,80);for(let z=-44;z>-118;z-=9)for(const s of[-1,1])m.box(X+s*1.1,y/2-3.4,z,.45,y+5,.45);
    for(const s of[-1,1]){const z=s*6.5,x=X-4.6;m.mat('#e8e4d8',.7);m.box(x,y+1.7,z,.14,3.4,.14);m.mat('#22262c',.7);m.box(x-.06,y+2.35,z,.12,.5,1.1);const o=m.x;for(const a of[-1,1]){m.x=M4.trs([x-.1,y+3.2,z],0,0,a*.6);m.mat('#f2efe4',.6);m.box(0,0,0,.05,.2,1.7);m.mat('#c8322b',.6);for(const q of[-1,1])m.box(-.02,0,q*.72,.05,.2,.26);}m.x=o;m.mat('#3a3f44',.7);m.box(x+.5,y+.6,z,.5,1.2,.5);}},
  // let container til stabler: kun ribber på de sider, man ser
  stak(m,x,y,z,col){m.mat(col,.6,.25);m.box(x,y+1.3,z,6.06,2.56,2.4);m.mat(V3.mul(lin(col),.6),.7,.15);for(let i=-3;i<=3;i++)m.box(x+i*.86,y+1.3,z,.14,2.3,2.48);m.box(x-3.0,y+1.3,z,.1,2.5,.12);for(const s of[-1,1])m.box(x-3.02,y+1.3,z+s*.5,.08,2.2,.05);},
  // containerskib på havet
  skib(m,x,z,r){m.mat('#23313c',.6,.1);m.box(x,-3.2,z,52,5.2,9);m.tri([x+26,-.6,z-4.5],[x+26,-.6,z+4.5],[x+33,-.2,z]);m.quad([x+26,-5.8,z+4.5],[x+33,-.2,z],[x+26,-.6,z+4.5],[x+26,-.6,z+4.4]);m.mat('#8c3a26',.7);m.box(x,-5,z,52.2,1.2,9.1);m.mat('#e8e2d2',.7);m.box(x-20,4.5,z,7,10,8);m.box(x-20,10,z,5,1.6,10);for(let f=0;f<4;f++)for(let k=0;k<4;k++){m.mat([1,.72,.38],.4,0,2);m.box(x-23.55,1.6+f*2.2,z-3+k*2,.1,.8,.9);m.box(x-22.6+k*1.7,1.6+f*2.2,z+4.05,.8,.8,.1);}
    for(let i=0;i<5;i++)for(let k=0;k<3;k++)for(let h=0,n=1+Math.floor(r()*3);h<n;h++){m.mat(pickR(CONT,r),.6,.2);m.box(x-11+i*7,.7+h*2.6,z-3+k*3,6.3,2.5,2.8);}},
  // badehus med stribet gavl
  badehus(m,x,y,z,c){m.mat('#f2ead6',.8,-8);m.box(x,y+1.25,z,2.2,2.1,2.2);m.mat(c,.8);for(let i=0;i<4;i++)m.box(x-.83+i*.55,y+1.25,z+1.12,.27,2.1,.04);for(let i=0;i<4;i++)m.box(x-1.12,y+1.25,z-.83+i*.55,.04,2.1,.27);m.mat('#f2ead6',.8);for(const s of[-1,1])m.tri([x-1.1,y+2.3,z+s*1.1],[x+1.1,y+2.3,z+s*1.1],[x,y+3.3,z+s*1.1]);m.mat(c,.8,-7);for(const s of[-1,1])m.quad([x+s*1.35,y+2.12,z+1.35],[x+s*1.35,y+2.12,z-1.35],[x,y+3.42,z-1.35],[x,y+3.42,z+1.35]);m.mat('#34597d',.7);m.box(x,y+1.05,z+1.16,.75,1.6,.05);m.mat([1,.72,.36],.5,0,3);m.box(x,y+2.45,z+1.18,.18,.18,.1);m.mat('#7d5a3a',.8,-8);m.box(x,y+.12,z+.3,2.5,.24,3);},
  sejler(m,x,z,c,h=11){m.mat(c,.4,.3);m.box(x-.4,-4.7,z,7,1.1,2.1);m.tri([x+3.1,-4.15,z-1.05],[x+3.1,-4.15,z+1.05],[x+5,-4.0,z]);m.quad([x+3.1,-5.2,z+1.05],[x+5,-4,z],[x+3.1,-4.15,z+1.05],[x+3.1,-4.2,z+1.05]);m.mat('#e9e2d0',.6);m.box(x-.6,-3.8,z,3.2,.8,1.4);m.mat('#d8d4c8',.5);m.box(x+.5,-4+h/2,z,.11,h,.11);m.box(x-1.4,-2.6,z,3.8,.16,.16);m.mat(c,.8);m.box(x-1.4,-2.42,z,3.5,.26,.26);m.mat([1,.95,.8],.5,0,5);m.box(x+.5,-4+h,z,.16,.16,.16);m.mat([1,.72,.4],.5,0,2);m.box(x-.6,-3.75,z+.72,2.2,.28,.04);},
  flag(m,x,y,z,h=8){m.mat('#f0ece0',.6);m.box(x,y+h/2,z,.11,h,.11);m.mat('#c8202c',.8);m.box(x+1.15,y+h-.8,z,2.2,1.5,.05);m.mat('#f6f2e8',.8);m.box(x+.85,y+h-.8,z,.24,1.52,.07);m.box(x+1.15,y+h-.8,z,2.22,.24,.07);},
  parasol(m,x,y,z,c){m.mat('#e9e2d0',.7);m.box(x,y+1,z,.07,2,.07);for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4;m.mat(k%2?'#f6f0de':c,.8);m.tri([x+Math.cos(a)*1.3,y+1.75,z+Math.sin(a)*1.3],[x+Math.cos(b)*1.3,y+1.75,z+Math.sin(b)*1.3],[x,y+2.3,z]);}},
  skorsten(m,x,y,z,h){m.mat('#8a5240',.9,-6);m.cyl([x,y-1,z],[0,1,0],2.1,h*.72+1,12,1.55);for(let i=0;i<4;i++){m.mat(i%2?'#e9dfca':'#b5382a',.8);m.cyl([x,y+h*(.72+i*.07),z],[0,1,0],1.55-i*.06,h*.07,12,1.49-i*.06);}},
  tank(m,x,y,z,w,h){m.mat('#a9aca4',.5,.3);m.cyl([x,y-.5,z],[0,1,0],w,h+.5,16);m.mat('#c6a23a',.6);m.cyl([x,y+h*.72,z],[0,1,0],w+.04,.5,16);m.mat('#7f837e',.6,.2);m.lathe([x,y+h,z],[0,1,0],[[0,w],[w*.22,0]],16);for(let i=0;i<7;i++)m.box(x-w-.06,y+.6+i*h/7,z,.1,.08,.7);},
  fabrik(m,x,y,z,w,h,r){const d=12,Z=z+d/2;m.mat(pickR(['#6d4436','#5d5a52','#70604a'],r),.9,-6);m.box(x,y+h/2-.5,z,w,h+1,d);for(let i=0,n=Math.round(w/4);i<n;i++){const a=x-w/2+i*w/n,b=a+w/n,T=y+h;m.mat('#4c4a48',.8,-10);m.quad([a,T+2,Z],[b,T,Z],[b,T,z-d/2],[a,T+2,z-d/2]);m.mat('#6d4436',.9);m.tri([a,T,Z],[b,T,Z],[a,T+2,Z]);m.mat([1,.78,.34],.4,0,1.4);m.quad([a-.02,T+.3,Z-.4],[a-.02,T+1.8,Z-.4],[a-.02,T+1.8,z-d/2+.4],[a-.02,T+.3,z-d/2+.4]);const on=r()<.7;m.mat(on?[1,.66,.24]:[.06,.08,.09],.3,0,on?1.6:.3);for(const f of[.36,.72])m.box(a+w/n/2,y+h*f,Z+.05,w/n*.62,1.2,.06);}},
  // højhus: tændte vinduer mod vejen og mod bilen
  hus(m,x,y,z,w,h,d,r){const col=pickR(['#3c4450','#5a5048','#4a3f46','#34414a','#6a5d50'],r),Z=z+d/2,fl=Math.floor((h-3)/3),warm=r()<.6;m.mat(col,.85,-11);m.box(x,y+h/2-1,z,w,h+2,d);m.mat(V3.mul(lin(col),1.6),.8);m.box(x,y+h+.15,z,w+.4,.4,d+.4);m.mat('#2c3036',.8);m.box(x-w*.15,y+h+1.2,z,w*.3,2,d*.3);
    const win=(a,b)=>{const on=r()<.46;m.mat(on?(warm||r()<.25?[1,.68,.32]:[.62,.82,1]):[.05,.07,.11],.3,0,on?1.1+r()*.8:.35);m.quad(...a(b));};
    for(let f=0;f<fl;f++){const h0=y+3.6+f*3,h1=h0+1.55;for(let i=0,n=Math.floor(w/2.6);i<n;i++){const a=x-w/2+(i+.22)*w/n,b=a+w/n*.58;win(()=>[[a,h0,Z+.05],[b,h0,Z+.05],[b,h1,Z+.05],[a,h1,Z+.05]]);}for(let i=0,n=Math.floor(d/2.6);i<n;i++){const a=z-d/2+(i+.22)*d/n,b=a+d/n*.58,X=x-w/2-.05;win(()=>[[X,h0,a],[X,h0,b],[X,h1,b],[X,h1,a]]);}}
    m.mat([1,.66,.32],.4,0,.85);m.box(x,y+1.7,Z+.06,w*.82,1.9,.06);m.box(x-w/2-.06,y+1.7,z,.06,1.9,d*.8);
    m.mat('#22262c',.7);for(let i=0;i<=5;i++)m.box(x-w*.41+i*w*.164,y+1.5,Z+.12,.16,2.4,.1);m.box(x,y+.6,Z+.14,w*.84,.3,.14);for(const i of[0,1,3,4])for(let k=0;k<2;k++){m.mat(pickR(['#8c2f3a','#2f5f7a','#7a5a2c','#3f6a4c','#54406e'],r),.8);const g=.5+(k*.31+i*.17)%.5;m.box(x-w*.41+(i+.3+k*.4)*w*.164,y+.75+g/2,Z+.11,w*.045,g,.05);}m.mat('#5a3a2a',.7);m.box(x,y+1.4,Z+.11,w*.1,2.2,.05);const c=pickR([[1,.16,.30],[.15,.75,1],[1,.55,.10],[.45,1,.45],[.85,.30,1]],r);m.mat(c,.5,0,2.6);m.box(x,y+3.05,Z+.4,w*.5,.45,.12);if(r()<.45)m.box(x-w/2-.35,y+h*.55,Z-.6,.14,h*.36,.8);},
  skilt(m,x,y,z,r){m.mat('#8b9094',.5,.2);for(const s of[-1,1])m.box(x,y+1.6,z+s*1.2,.12,3.2,.12);m.mat('#f2f2ee',.6);m.box(x-.06,y+3.5,z,.06,1.7,3.7);m.mat('#1c4fa8',.6);m.box(x-.10,y+3.5,z,.05,1.54,3.54);m.mat([.8,.85,.95],.6,0,.5);for(let i=0;i<2;i++)m.box(x-.14,y+3.85-i*.66,z-.3+r()*.3,.03,.24,1.7+r()*.8);m.tri([x-.14,y+3.2,z+1.25],[x-.14,y+3.2,z+1.55],[x-.14,y+3.9,z+1.4]);},
  fyr(m,x,y,z){m.mat('#8f8272',.95,-10);m.lathe([x,y-3,z],[0,1,0],[[0,3.4],[3,2.8],[3.4,0]],10);for(let i=0;i<4;i++){m.mat(i%2?'#b5382a':'#efe6d0',.8);m.cyl([x,y+i*2.7,z],[0,1,0],1.9-i*.15,2.7,12,1.75-i*.15);}m.mat('#2b2a2e',.6);m.cyl([x,y+10.8,z],[0,1,0],1.7,.25,12);m.cyl([x,y+12.5,z],[0,1,0],1.3,1.1,10,0);m.mat([1,.86,.55],.4,0,7);m.cyl([x,y+11,z],[0,1,0],.95,1.5,10);},
});
// Bygger ét segment af en strækning. c: {m, r tilfældig, i, X, y vejens højde, q nr. i strækningen 0-43, h(x,z) terræn, flip, fx}
const ZONE={
  // containerhavn: stabler, kraner, haller og et skib ved kajen
  4({m,r,X,y,q,h,flip,fx}){ if(q%2===0)for(const s of[-1,1])if(r()<(s<0?.8:.9))for(let k=0,n=s<0?2:3;k<n;k++)for(let a=0,t=Math.floor(.7+r()*3);a<t;a++)Props.stak(m,X+2.5+r()*.3,y-.15+a*2.6,s*(12.2+k*2.75),pickR(CONT,r));
    if(q===9||q===31){Props.crane(m,X,-31,y-.5);fx.push({x:X,z:-34,y:y+46.5,t:'red'});}
    if(q%9===5)flip(X,t=>{t.x=M4.trs([0,y-.6,0]);Props.hall(t,X,-34,24,8+r()*3,12,r,pickR(['#41565c','#6b4a38','#4d5a48'],r));t.x=null;});
    if(q===20)Props.skib(m,X,-66,r);if(q%3===0){m.mat('#e0b020',.6);m.box(X,y+.5,7.6,.3,1,.3);m.mat('#20242a',.7);m.box(X,y+.62,7.6,.32,.22,.32);}
    if(r()<.3){const s=r()<.5?-1:1;r()<.5?Props.barrel(m,X+r()*4,y,s*8.7):Props.crate(m,X+r()*4,y,s*8.9,1);} },
  // strand: badehuse, bådebro, sejlbåde og flag
  5({m,r,X,y,q,h,flip,fx}){ if(q%2===1&&q%12<8)Props.badehus(m,X+2.5,h(X+2.5,-10.6)-.1,-10.6,pickR(['#c8443a','#2f7390','#dfa63a','#3f8a6a','#d97a9a'],r));
    if(q%5===2)Props.sejler(m,X,-34-r()*8,pickR(['#f2ead6','#23466e','#a33c2a','#2d6a63'],r),9+r()*5);if(q%7===3)Props.sejler(m,X,-52-r()*26,pickR(['#f2ead6','#23466e'],r),11+r()*4);
    if(q%11===8){m.mat('#7d5a3a',.85,-8);m.box(X,-4.1,-33,1.8,.18,24);for(let k=0;k<6;k++)for(const s of[-1,1])m.box(X+s*.95,-4.4,-23-k*4,.22,2.2,.22);m.mat([1,.72,.36],.5,0,5);for(let k=0;k<3;k++)m.box(X+.95,-3,-24-k*9,.2,.3,.2);}
    if(q%11===10)Props.flag(m,X,h(X,-9),-9);if(r()<.35){const z=-15-r()*5;Props.parasol(m,X+r()*4,h(X+2,z)-.1,z,pickR(['#c8443a','#2f7390','#dfa63a'],r));}
    if(q%4===0&&r()<.75)flip(X+2,t=>Props.house(t,X+2,h(X+2,16)-.4,-17-r()*3,6+r()*2,r,r()<.6)); },
  // industri: rørgade, skorstene med røg, tanke, fabrikker og svovlbunker
  6({m,r,X,y,y1,q,h,flip,fx}){ const c=['#b98a2f','#8d9390','#a33c2a'];for(let k=0;k<3;k++){m.mat(c[k],.5,.3);const H=1.5+k*.62,z=-9.4;m.quad([X,y+H,z+.24],[X+5,y1+H,z+.24],[X+5,y1+H+.42,z+.16],[X,y+H+.42,z+.16]);m.quad([X,y+H+.42,z+.16],[X+5,y1+H+.42,z+.16],[X+5,y1+H+.42,z-.2],[X,y+H+.42,z-.2]);}if(q%2===0){m.mat('#3c4144',.6,.2);for(const z of[-9.15,-9.75])m.box(X,y+1.5,z,.16,3.2,.16);}
    if(q%14===6){const H=30+r()*14,z=-25-r()*4;Props.skorsten(m,X,y,z,H);fx.push({x:X,z,y:y+H,t:'smoke'},{x:X-1.6,z,y:y+H-1,t:'red'});}if(q%14===12){const H=26+r()*10;Props.skorsten(m,X,y,36,H);fx.push({x:X,z:36,y:y+H,t:'smoke'});}
    if(q%6===2)flip(X+3,t=>Props.fabrik(t,X+3,y,-21,20,7+r()*3,r));if(q%7===4)Props.tank(m,X,y,-18,4+r()*1.4,6+r()*4);if(q%11===9){Props.tank(m,X+1,y,13.5,2.4,5);}
    if(q%9===0){const z=r()<.5?-16:14,w=2.4+r()*1.6;m.mat('#e0c62c',.95,-4);m.lathe([X+2,y-.4,z],[0,1,0],[[0,w],[w*.35,w*.62],[w*.72,0]],9);}
    if(q===24){m.mat('#5a6064',.5,.2);m.cyl([X,y,-20],[0,1,0],.4,22,8,.25);fx.push({x:X,z:-20,y:y+22.3,t:'flare'});}
    if(r()<.22)Props.barrel(m,X+r()*4,y,8.6+r()); },
  // kridtklinter: hvid væg mod land, afgrund mod havet og et fyr på kanten
  7({m,r,X,y,q,h,fx,T}){ if(r()<.35){const z=9+r()*2,w=.8+r()*1.3;m.mat('#ece8da',.95,-11);m.box(X+r()*4,y+.25,z,w,.7+r()*.6,w);}
    for(let k=0;k<3;k++)T(pickR(['tree0','tree2','birk','tree1'],r),26+r()*34,1+r()*.5);if(r()<.6)T(pickR(['lyng','tot','siv'],r),-8.6-r()*3,.7+r()*.4);
    if(q===20){const z=-12.5;Props.fyr(m,X,h(X,z),z);fx.push({x:X,z,y:h(X,z)+11.8,t:'fyr'});} },
  // storby: højhuse i to rækker, neon og vejskilte
  8({m,r,X,y,q,h,flip}){ if(q%3===0&&q<42){const f=(t,far)=>{const w=11.5+r()*2,H=far?26+r()*26:9+Math.floor(r()*6)*3;Props.hus(t,X+7,y,far?-48-r()*8:-20-r()*3,w,H,far?14:12,r);};f(m);flip(X+7,t=>f(t));if(q%6===0)flip(X+7,t=>f(t,1));else if(q%6===3)f(m,1);}
    if(q%2===0)for(const s of[-1,1])if(r()<.55)m.spr(pickR(['tree0','tree2'],r),X,y-.05,s*10.4,.62,1,.05);if(q===12||q===34)Props.skilt(m,X,y,9,r);if(r()<.5)m.spr('folk'+Math.floor(r()*12),X+r()*5,y,(r()<.5?-1:1)*(8+r()*1.4),1.03); },
  // hængebro: tårne, bærekabler med lys og frit hav på begge sider
  9({m,r,i,X,y,y1,q,Y,fx}){ const P=[4,22,40],k=P.filter(p=>p<=q).pop(),n=P.find(p=>p>q);m.mat('#4b555c',.6,.2);for(const s of[-1,1])m.quad([X,y,s*7.5],[X+5,y1,s*7.5],[X+5,y1-1.5,s*7.3],[X,y-1.5,s*7.3]);
    if(P.includes(q)){m.mat('#b9c0c0',.8,-11);for(const s of[-1,1]){m.box(X,y+12-9,s*8.1,1.7,42,1.2);m.mat('#b9c0c0',.8,-11);}for(const H of[16,23]){m.box(X,y+H,0,1.2,1.5,16.6);}for(const s of[-1,1])fx.push({x:X,z:s*8.1,y:y+24.6,t:'red'});}
    if(k!=null&&n!=null){const c=(j,yy)=>{const u=(j-k)/(n-k)*2-1;return yy+2.6+21*u*u;};for(const s of[-1,1]){const a=c(q,y),b=c(q+1,y1);m.mat('#8f989b',.5,.3);m.quad([X,a,s*7.8],[X+5,b,s*7.8],[X+5,b+.26,s*7.8],[X,a+.26,s*7.8]);m.quad([X,a+.1,s*7.7],[X+5,b+.1,s*7.7],[X+5,b+.1,s*7.95],[X,a+.1,s*7.95]);m.box(X,(a+y)/2,s*7.8,.07,a-y,.07);m.box(X+2.5,(a+b+y+y1)/4,s*7.8,.07,(a+b-y-y1)/2,.07);m.mat([1,.80,.50],.5,0,4);m.box(X,a+.35,s*7.8,.22,.22,.22);m.box(X+2.5,(a+b)/2+.35,s*7.8,.18,.18,.18);}} },
};
/* Dragbanerne, set fra siden. Hver bane er tre stykker på 78 meter, der gentages. Havnen (0) bygges i quay() i world.js
   el: kameraets hældning, lav viser mere himmel  cols: jorden bag og foran vejen  sea: havets højde  eve: retter aftenlyset DUSK
   back og front bygger et stykke: m byggesæt, r tilfældig, v nr. 0-2, fx røg og lys */
const GRAES=[.085,.17,.050];
const STRIP=[null,
  {el:.23,back:['#a07c50',-8],front:['#dcc48e',-11],kaede:1,eve:{zen:[.030,.085,.20],hor:[.50,.30,.26],haze:[.60,.26,.16],city:.3},
    build(m,r,v){ for(let x=3;x<76;){const k=r();if(k<.48){for(let n=2+Math.floor(r()*3);n--&&x<75;x+=2.9)Props.badehus(m,x,0,-10.4,pickR(['#c8443a','#2f7390','#dfa63a','#3f8a6a','#d97a9a'],r));x+=1.2;}else if(k<.68){const w=6+r()*1.4;Props.house(m,x+w/2-1,0,-12.6,w,r,r()<.6);x+=w+.8;}else{Props.flag(m,x,0,-9.6,7);Props.parasol(m,x+2.6,0,-8.6,pickR(['#c8443a','#2f7390','#dfa63a'],r));m.mat('#7d5a3a',.85,-8);m.box(x+3.4,-.35,-20,1.8,.18,18);for(let i=0;i<4;i++)for(const s of[-1,1])m.box(x+3.4+s*.95,-.5,-13-i*4.4,.2,1.8,.2);m.mat([1,.72,.36],.5,0,5);for(let i=0;i<3;i++)m.box(x+4.35,.65,-13-i*4.4,.2,.28,.2);x+=7.5;}}
      const o=m.x;for(let i=0;i<9;i++){m.x=M4.trs([0,4.25,0]);Props.sejler(m,4+i*8.5+r()*3,-17-(i%3)*6-r()*2,pickR(['#f2ead6','#23466e','#a33c2a','#2d6a63'],r),8+r()*4);}m.x=o;
      for(let i=0;i<10;i++)m.spr(pickR(['siv','hvid','rose','tot'],r),3+i*7.6+r()*3,0,-8.3,.8+r()*.3); },
    near(m,x,z,r){const k=r();if(k<.08)Props.parasol(m,x,-.9,z+1.5,pickR(['#c8443a','#2f7390'],r));else m.spr(pickR(['siv','siv','tot','hvid','lyng'],r),x,-.05,z,.7+r()*.3);}},
  {el:.24,back:['#716858',-11],front:['#716858',-11],mast:1,eve:{zen:[.060,.055,.050],hor:[.52,.34,.12],haze:[.66,.32,.05],fog:[.20,.15,.08],fogD:.0055,key:[.64,.52,.50]},
    build(m,r,v,fx){ for(let x=1;x<70;){const k=r();if(k<.5){const w=17+r()*3;Props.fabrik(m,x+w/2,0,-19,w,5.4+r()*1.6,r);x+=w+1.5;}else if(k<.8){const w=2.8+r()*1.2;Props.tank(m,x+w,0,-16,w,4.5+r()*2);x+=w*2+1;}else{const w=2+r();m.mat('#e0c62c',.95,-4);m.lathe([x+w,-.3,-13.5],[0,1,0],[[0,w],[w*.4,w*.62],[w*.85,0]],10);x+=w*2+1;}}
      const c=['#b98a2f','#8d9390','#a33c2a'];c.forEach((q,k)=>{m.mat(q,.5,.3);m.box(39,2.3+k*.5,-10.2,78,.36,.36);});m.mat('#3c4144',.6,.2);for(let x=3;x<78;x+=6.5)for(const z of[-9.95,-10.45])m.box(x,1.8,z,.16,3.7,.16);
      for(const x of[12+v*9,52+v*6]){Props.skorsten(m,x,0,-34,24);fx.push({x:x+3,z:-31,y:5,t:'smoke'});}for(let i=0;i<8;i++){const x=4+i*9.4+r()*3;r()<.6?Props.barrel(m,x,0,-8.6):Props.crate(m,x,0,-8.7,.8);}
      const x=26+v*13;Props.barrel(m,x,0,-7.9,.9);fx.push({x,z:-7.9,y:.95,t:'baal'}); },
    near(m,x,z,r){const k=r();if(k<.25)Props.barrel(m,x,0,z+1,.85);else if(k<.34){m.mat('#e0c62c',.95,-4);m.lathe([x,-.2,z+2],[0,1,0],[[0,1],[.55,0]],8);}else if(k<.75)m.spr('tot',x,0,z,.8);}},
  {el:.23,back:['#cfc8b2',-11],front:[GRAES,-4],eve:{zen:[.028,.075,.20],hor:[.46,.28,.30],haze:[.56,.22,.14],city:0},
    build(m,r,v,fx){ const N=26,H=[],Z=[];for(let i=0;i<=N;i++){const gap=v===1?Math.min(1,Math.abs(i-13)/6)**2:v===2&&i>15&&i<24?Math.min(1,Math.abs(i-19.5)/5)**2:1;H.push(i===0||i===N?7:.1+(5.6+r()*3)*gap);Z.push(i===0||i===N?-12:-11.4-r()*1.6);}
      for(let i=0;i<N;i++){const a=i*3,b=a+3,p=(x,k,j)=>[[x,-.4,Z[k]],[x,H[k]*.55,Z[k]-.7-(k%2)*.5],[x,H[k],Z[k]-1.3],[x,H[k]>1?H[k]+.5:-.2,Z[k]-6],[x,H[k]>1?H[k]+1.5:-1.6,-40]][j];for(let j=0;j<4;j++){if(j>2&&H[i]<=1&&H[i+1]<=1)continue;j<2?m.mat(j?'#f4f0e4':'#e6e1d2',.95,-11):m.mat(GRAES,.9,-4);m.quad(p(a,i,j),p(b,i+1,j),p(b,i+1,j+1),p(a,i,j+1));}
        if(H[i]>4&&r()<.65)m.spr(pickR(['tree0','tree2','birk','lyng','busk1'],r),a+1.5,Math.min(H[i],H[i+1])-.1,Z[i]-2.4,.7+r()*.3,1,.05);if(r()<.6){m.mat('#ece8da',.95,-11);const w=.4+r()*.9;m.box(a+r()*2,w*.3,-9.6-r()*1.2,w,w*.8,w);}if(r()<.6)m.spr(pickR(['lyng','tot','margerit','hvid'],r),a+r()*3,0,-8.4-r(),.7+r()*.3);}
      if(v===1){Props.fyr(m,39,1.4,-19);fx.push({x:39,z:-19,y:13.2,t:'fyr'});} },
    near(m,x,z,r){m.spr(pickR(['lyng','tot','margerit','blandet','busk1','valmue'],r),x,0,z,.7+r()*.3);}},
  {el:.24,back:['#8d8b88',-5],front:['#8d8b88',-5],mast:1,eve:{zen:[.050,.045,.14],hor:[.46,.22,.30],haze:[.60,.20,.18],fog:[.17,.11,.17],city:1.2},
    build(m,r,v){ for(let x=.5;x<72;){const w=Math.min(78-x-.4,10+r()*4);Props.hus(m,x+w/2,0,-18.5,w,9+Math.floor(r()*5)*3,12,r);x+=w+.7;}
      for(let i=0;i<8;i++){const x=4+i*9.6+r()*2;m.mat('#4a4d50',.7,-10);m.box(x,.22,-8.6,1.3,.44,1.3);m.spr(pickR(['tree0','tree2'],r),x,.35,-8.6,.5,1,.04);m.mat([1,.80,.50],.5,0,3);m.box(x+.5,.5,-7.9,.12,.12,.12);if(r()<.5){m.mat('#6b4428',.8,-8);m.box(x+3.2,.5,-9.4,2,.1,.5);m.box(x+3.2,.85,-9.65,2,.5,.08);m.mat('#3a3d40',.6);for(const s of[-1,1])m.box(x+3.2+s*.8,.25,-9.4,.1,.5,.5);}}
      const x=20+v*17;m.mat('#2d3236',.5,.2);for(const s of[-1,1])m.box(x+s*2,1.3,-9.2,.12,2.6,.12);m.box(x,2.65,-8.9,4.5,.14,1.5);m.mat([.62,.82,1],.4,0,1.4);m.box(x-1.2,1.4,-9.5,1.3,1.9,.1);m.mat([1,.2,.3],.4,0,1.6);m.box(x-1.2,1.0,-9.44,1.1,.5,.04); },
    near(m,x,z,r){const k=r();if(k<.22){m.mat('#4a4d50',.7,-10);m.box(x,.25,z+1,1.4,.5,.8);m.spr(pickR(['rose','gul','hvid'],r),x,.45,z+1,.6);}else if(k<.34){m.mat('#c23b2c',.5);m.cyl([x,0,z+.6],[0,1,0],.17,.62,8,.14);m.box(x,.5,z+.6,.46,.14,.14);}}},
  {el:.17,back:['#80868a',-11],front:['#80868a',-11],edge:[-8.2,8.2],sea:-9,mast:1,eve:{zen:[.018,.024,.10],hor:[.26,.15,.32],haze:[.34,.12,.22],fog:[.10,.08,.16],key:[.46,.44,.74],moon:[.10,.10,-1],city:1.1},
    build(m,r,v,fx){ m.mat('#4b555c',.6,.2);for(const s of[-1,1])m.box(39,-.8,s*8.3,78,1.6,.3);m.mat('#9aa3a6',.5,.3);for(const h of[.5,1.1])m.box(39,h,-8.1,78,.1,.1);m.mat('#6c7275',.6,.2);for(let x=0;x<78;x+=2)m.box(x,.55,-8.1,.09,1.1,.09);m.mat('#9aa3a6',.5,.3);m.box(39,.16,8.1,78,.32,.2);
      const y=x=>1.9+19*((x-39)/39)**2;for(let i=0;i<39;i++){const a=i*2,b=a+2;m.mat('#aab3b6',.5,.3);m.quad([a,y(a),-8.5],[b,y(b),-8.5],[b,y(b)+.3,-8.5],[a,y(a)+.3,-8.5]);m.box(a,y(a)/2,-8.5,.07,y(a),.07);m.mat([1,.80,.50],.5,0,4.5);m.box(a,y(a)+.4,-8.5,.2,.2,.2);}
      m.mat('#b9c0c0',.8,-11);m.box(0,6,-9.3,2,32,1.4);m.mat('#8f989b',.8,-11);m.box(0,1,-9.3,2.6,2.4,1.9);fx.push({x:0,z:-8.5,y:3,t:'red'});
      // byen på den anden side af vandet
      for(let x=3;x<78;x+=7.8)if(r()<.8){const o=m.x;m.x=M4.trs([0,-9,0]);Props.hus(m,x,0,-92-r()*16,6.5,9+r()*17,8,r);m.x=o;}m.mat('#23262c',.9,-11);m.box(39,-9,-95,78,2.4,26);if(v===1){const o=m.x;m.x=M4.trs([0,-3.6,0]);Props.skib(m,40,-52,r);m.x=o;} },
    near(){}},
];
