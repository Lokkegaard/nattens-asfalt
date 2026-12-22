// Scenerne: garage, havnekaj og kystvej, plus kamera og lys.
// Skumring på havnen, lav aftensol på landet og tungt regnlys
const DUSK={zen:[.035,.07,.17],hor:[.42,.24,.24],haze:[.62,.25,.10],fog:[.20,.15,.19],fogD:.0040,key:[.62,.50,.66],keyD:[-.50,.66,.56],amb:[.17,.17,.26],moon:[.30,.115,-1],city:.8,exp:1.12,cel:1};
const DUSKW={...DUSK,zen:[.04,.06,.10],hor:[.16,.15,.19],haze:[.26,.13,.08],fog:[.11,.11,.14],fogD:.0060,key:[.30,.30,.40],amb:[.13,.14,.20],exp:1.2};
const SUN={zen:[.20,.36,.52],hor:[1.0,.72,.46],haze:[.75,.36,.12],fog:[.62,.50,.40],fogD:.0018,key:[2.7,1.85,1.05],keyD:[-.72,.50,.40],amb:[.16,.21,.30],moon:[0,1,0],city:0,exp:.80};
const SUNW={...SUN,zen:[.16,.20,.24],hor:[.36,.36,.36],haze:[.12,.09,.06],fog:[.30,.31,.33],fogD:.0055,key:[.62,.60,.58],amb:[.25,.28,.33],exp:1.0};
// måneskin på landevejen: mørkt nok til lygterne, lyst nok til at vejen og kanterne kan ses
const NITE={zen:[.005,.011,.036],hor:[.022,.034,.078],haze:[.020,.026,.046],fog:[.012,.018,.040],fogD:.0024,key:[.105,.150,.270],keyD:[-.35,.72,-.50],amb:[.042,.056,.110],moon:[1,.16,-.22],city:0,exp:1.25,cel:1};
const NITEW={...NITE,zen:[.009,.013,.028],hor:[.022,.029,.050],fog:[.016,.021,.036],fogD:.0040,key:[.07,.09,.15],amb:[.048,.060,.098],exp:1.3};
const STUDIO={zen:[0,0,0],hor:[.02,.02,.02],haze:[0,0,0],fog:[.02,.016,.014],fogD:.0,key:[.80,.66,.52],keyD:[-.35,.9,.62],amb:[.12,.12,.16],studio:1,city:0,exp:.92};
const ID=M4.trs([0,0,0]),SOD=[1.0,.60,.24],HL=[1,.88,.68];
const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
const Props={
  container(m,x,y,z,col,yaw=0){const o=m.x;m.x=M4.trs([x,y,z],yaw);m.mat(col,.6,.25);m.box(0,1.3,0,6.06,2.59,2.36);m.mat(V3.mul(lin(col),.55),.7,.15);for(let i=-9;i<=9;i++)m.box(i*.31,1.3,0,.11,2.3,2.46);for(const s of[-1,1]){m.box(s*2.98,1.3,0,.14,2.62,2.48);m.box(0,1.3+s*1.25,0,6.1,.14,2.48);}m.x=o;},
  lamp(m,x,y,z,yaw,h=7.2,arm=2.2){const o=m.x;m.x=M4.trs([x,y,z],yaw);m.mat('#2a3234',.5,.4);m.cyl([0,0,0],[0,1,0],.09,h,8,.055);m.box(0,.25,0,.3,.5,.3);m.box(arm/2,h,0,arm,.07,.07);m.box(arm,h-.02,0,.55,.10,.24);m.mat(SOD,.5,0,9);m.box(arm,h-.09,0,.42,.04,.17);m.x=o;},
  crane(m,x,z,y=0){const o=m.x;m.x=M4.trs([x,y,z]);m.mat('#3a4a4e',.7,.1);for(const a of[-7,7])for(const b of[-5,5])m.box(a,14,b,.9,28,.9);for(const b of[-5,5]){m.box(0,28,b,15,1.1,.9);m.box(0,13,b,15,.8,.7);}m.box(0,29,0,2.4,1.4,52);m.box(0,38,-3,.8,17,.8);for(const s of[-1,1]){const a=[0,46,-3],b=[0,29.6,s*24];m.tri([a[0]-.12,a[1],a[2]],[a[0]+.12,a[1],a[2]],b);}m.box(0,27,8,2.6,2.4,3);m.mat([1,.06,.03],.5,0,9);m.box(0,46.8,-3,.5,.5,.5);m.box(0,30,25.5,.5,.5,.5);m.box(0,30,-25.5,.5,.5,.5);m.x=o;},
  hall(m,x,z,w,h,d,r,col='#2c3a3d'){m.mat(col,.85);m.box(x,h/2,z,w,h,d);m.mat(V3.mul(lin(col),.6),.8);for(let i=0;i<w/2;i++)m.box(x-w/2+i*2+1,h/2,z+d/2+.04,.12,h,.08);m.box(x,h+.15,z,w+.4,.3,d+.4);for(let i=0;i<Math.floor(w/4.5);i++){const on=r()<.45,px=x-w/2+3+i*4.5;m.mat(on?[1,.66,.32]:[.02,.03,.035],.3,.5,on?1.1+r()*1.1:0);m.box(px,h*.66,z+d/2+.07,2.2,.8,.06);if(r()<.3){m.mat('#18262a',.6,.2);m.box(px,1.7,z+d/2+.08,3.2,3.4,.08);}}},
  person(m,x,z,yaw,r){const o=m.x;m.x=M4.trs([x,0,z],yaw,0,0,.94+r()*.12);const j=pickR(['#7d2a22','#234a5e','#c9b88e','#2b2f31','#4a5b36','#b06f1c'],r);m.mat('#1a2026',.9);for(const s of[-1,1])m.cyl([0,0,s*.09],[0,1,0],.07,.85,6,.085);m.mat(j,.9);m.lathe([0,.82,0],[0,1,0],[[0,.15],[.3,.19],[.55,.21],[.64,.12],[.66,0]],8);const up=r()<.35;for(const s of[-1,1])m.cyl([0,1.38,s*.21],up&&s>0?[.2,1,.2]:[.25,-1,s*.12],.055,.58,6,.045);m.mat('#b98c6e',.8);m.lathe([0,1.50,0],[0,1,0],[[0,.06],[.06,.09],[.16,.105],[.25,.06],[.28,0]],8);m.mat(pickR(['#16110d','#3b2616','#7d6237'],r),.9);m.lathe([-.015,1.60,0],[0,1,0],[[.02,.11],[.12,.115],[.19,.06],[.2,0]],8);m.x=o;},
  tyres(m,x,z,n){m.mat('#0c0d0e',.9,.1);for(let i=0;i<n;i++)m.lathe([x,i*.2,z],[0,1,0],[[.02,.18],[0,.28],[.04,.33],[.16,.33],[.2,.28],[.18,.18]],18);},
  tree(m,x,y,z,h,r){const c=.75+r()*.5;m.mat('#2b2119',.95);m.cyl([x,y-.5,z],[0,1,0],.14,h*.3+.5,5);for(let i=0;i<4;i++){m.mat([.018*c,.050*c*(1+i*.1),.036*c],.95);const b=y+h*(.16+i*.2);m.lathe([x,b,z],[0,1,0],[[0,0],[.0,h*(.25-i*.05)],[h*.32,0]],7);}},
};
const pickR=(a,r)=>a[Math.floor(r()*a.length)%a.length];
Object.assign(Props,{
  lantern(m,x,y,z,h=4.4){m.mat('#2b2a2e',.6);m.box(x,y+.2,z,.36,.4,.36);m.box(x,y+h/2,z,.13,h,.13);m.box(x,y+h*.8,z,.5,.08,.08);m.box(x,y+h+.02,z,.46,.08,.46);m.box(x,y+h+.62,z,.52,.10,.52);m.box(x,y+h+.74,z,.26,.16,.26);m.mat([1,.66,.28],.5,0,5);m.box(x,y+h+.32,z,.32,.50,.32);},
  barrel(m,x,y,z,s=1){m.mat('#7b4f2c',.8,-8);m.lathe([x,y,z],[0,1,0],[[0,0],[0,.30*s],[.45*s,.38*s],[.9*s,.30*s],[.9*s,0]],10);m.mat('#3a3a3d',.5);for(const h of[.2,.66])m.lathe([x,y+h*s,z],[0,1,0],[[0,.355*s],[.07*s,.36*s]],10);},
  crate(m,x,y,z,s=.8,c='#a1753f'){m.mat(c,.8,-8);m.box(x,y+s/2,z,s,s,s);m.mat(V3.mul(lin(c),.55),.8);for(const a of[-1,1]){m.box(x+a*s*.46,y+s/2,z+s*.5,.08,s,.05);m.box(x,y+s/2+a*s*.46,z+s*.5,s,.08,.05);}},
  // bindingsværkshus med tegltag. side=1: gavlen vender frem
  house(m,x,y,z,w,r,side){const wall=pickR(['#e3b866','#d98c5a','#e9dcc0','#c9604a','#b9c4ae'],r),t=2.7+r()*.5,d=side?w*1.15:5,rh=side?w*.62:2.6,beam=()=>m.mat('#4a2f20',.8,-8),Z=z+d/2;
    m.mat('#8b8680',.9,-10);m.box(x,y-.6,z,w+.2,1.6,d+.2);m.mat(wall,.9,-11);m.box(x,y+t/2+.1,z,w,t,d);beam();const n=Math.max(3,Math.round(w/1.15));for(let i=0;i<=n;i++)m.box(x-w/2+w*i/n,y+t/2+.1,Z+.03,.16,t,.1);for(const h of[.28,t*.52,t+.02])m.box(x,y+h+.05,Z+.035,w+.12,.15,.1);for(const s of[-1,1])m.box(x+s*(w/2+.02),y+t/2+.1,Z-.2,.1,t,.16);
    const T=y+t+.1,ro=()=>m.mat(pickR(['#b5482e','#a33c2a','#c05a34'],()=>.1+((x*7)%1+1)%1*.89),.85,-7);
    if(side){m.mat(wall,.9,-11);m.tri([x-w/2,T,Z],[x+w/2,T,Z],[x,T+rh,Z]);beam();m.box(x,T+rh*.4,Z+.03,.15,rh*.8,.1);m.box(x,T+rh*.36,Z+.04,w*.62,.14,.1);ro();for(const s of[-1,1])m.quad([x+s*(w/2+.4),T-.28,Z+.4],[x+s*(w/2+.4),T-.28,z-d/2],[x,T+rh+.1,z-d/2],[x,T+rh+.1,Z+.4]);beam();for(const s of[-1,1]){const a=x+s*(w/2+.4),b=T-.28,c=T+rh+.1;m.quad([a,b-.22,Z+.43],[x,c-.26,Z+.43],[x,c+.04,Z+.43],[a,b+.08,Z+.43]);}m.mat([1,.68,.32],.4,0,1.5);m.box(x,T+rh*.18,Z+.09,.6,.62,.04);}
    else{ro();for(const s of[-1,1])m.quad([x-w/2-.35,T-.2,z+s*(d/2+.5)],[x+w/2+.35,T-.2,z+s*(d/2+.5)],[x+w/2+.35,T+rh,z],[x-w/2-.35,T+rh,z]);m.mat(wall,.9,-11);for(const s of[-1,1])m.tri([x+s*w/2,T,z-d/2],[x+s*w/2,T,z+d/2],[x+s*w/2,T+rh-.15,z]);m.mat('#8f3826',.8);m.box(x,T+rh+.02,z,w+.75,.16,.26);
      if(w>6){const k=x+w*.12;m.mat(wall,.9,-11);m.box(k,T+.85,z+1.5,1.5,1.5,1.6);m.mat([1,.68,.32],.4,0,1.5);m.box(k,T+.95,z+2.32,.7,.7,.05);ro();for(const s of[-1,1])m.quad([k+s*1.05,T+1.35,z+2.6],[k+s*1.05,T+1.35,z],[k,T+2.15,z],[k,T+2.15,z+2.6]);}}
    m.mat('#9a4a36',.9,-6);m.box(x-w*.3,T+rh*.8+.35,z-.3,.7,1.7,.7);m.mat('#3a3434',.9);m.box(x-w*.3,T+rh*.8+1.22,z-.3,.84,.14,.84);
    const wi=px=>{m.mat('#e8e0cc',.7);m.box(px,y+t*.60,Z+.07,1.0,1.06,.06);m.mat(r()<.75?[1,.66,.30]:[.10,.15,.20],.3,0,r()<.8?1.35:.3);for(const a of[-1,1])for(const b of[-1,1])m.box(px+a*.21,y+t*.60+b*.22,Z+.11,.36,.38,.03);m.mat(pickR(['#2d6a63','#34597d','#7a3030'],()=>((x*3)%1+1)%1*.99),.8,-8);for(const a of[-1,1])m.box(px+a*.70,y+t*.60,Z+.08,.34,1.08,.06);m.mat('#6b4428',.8,-8);m.box(px,y+t*.60-.66,Z+.22,1.1,.2,.28);m.spr(pickR(['rose','gul','hvid'],r),px,y+t*.60-.66,Z+.40,.52);};
    const dx=x+(side?0:w*.14);for(let i=0;i<Math.floor(w/2);i++){const px=x-w/2+1.15+i*(w-2.3)/Math.max(1,Math.floor(w/2)-1);if(Math.abs(px-dx)>1.35)wi(px);}m.mat('#8b8680',.9,-10);m.box(dx,y+.06,Z+.4,1.5,.2,.8);m.mat(pickR(['#31574f','#6d2e2a','#324d70'],r),.7,-8);m.box(dx,y+1.1,Z+.08,.95,1.95,.1);m.mat('#d8a84c',.4);m.box(dx+.32,y+1.1,Z+.15,.08,.08,.05);m.mat([1,.66,.28],.5,0,4);m.box(dx+.78,y+1.95,Z+.16,.16,.24,.16);
    for(const s of[-1,1])if(r()<.8)m.spr(pickR(['stokrose','rose','hvid','busk0'],r),x+s*(w/2-.4),y-.05,Z+.5,.8+r()*.3);},
  // muret pakhus med lemme og hejsebjælke
  pakhus(m,x,z,w,h,r){const d=7,Z=z+d/2;m.mat(pickR(['#9c4632','#86392b','#a85a3a'],r),.9,-6);m.box(x,h/2,z,w,h,d);m.mat('#7d7872',.9,-10);m.box(x,.4,z,w+.25,.8,d+.25);m.mat('#cfc3a6',.8);m.box(x,h+.05,z,w+.35,.22,d+.35);for(let k=0;k<5;k++){m.mat('#86392b',.9,-6);m.box(x,h+.45+k*.62,z,w*(1-k*.2),.64,d*.9);m.mat('#cfc3a6',.8);m.box(x,h+.78+k*.62,z+.05,w*(1-k*.2)+.12,.09,d*.9+.1);}
    const fl=Math.floor((h-.8)/2.5),n=Math.floor(w/2.1);for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const px=x-w/2+(i+.5)*w/n,py=1.9+f*2.5;if(n%2&&i===(n>>1)){m.mat('#2f5b53',.8,-8);m.box(px,py+.05,Z+.06,1.25,1.8,.1);m.mat('#241b16',.8);m.box(px,py+.05,Z+.12,.07,1.8,.04);continue;}m.mat('#e0d5bb',.8);m.box(px,py,Z+.05,1.0,1.25,.08);const on=r()<.62;m.mat(on?[1,.62,.26]:[.08,.11,.17],.3,0,on?1.7:.4);for(const a of[-1,1])for(const b of[-1,0,1])m.box(px+a*.21,py+b*.37,Z+.10,.34,.30,.03);}
    m.mat('#3a2a20',.8,-8);m.box(x,h+1.1,Z+.6,.2,.22,2);m.mat('#2a2a2c',.6);m.box(x,h+.4,Z+1.4,.05,1.3,.05);},
  // lyskæde mellem to punkter
  lights(m,a,b,n=13,sag=.9){for(let i=0;i<=n;i++){const q=i/n,p=V3.mix(a,b,q);p[1]-=Math.sin(q*Math.PI)*sag;if(i<n){const k=(i+1)/n,o=V3.mix(a,b,k);o[1]-=Math.sin(k*Math.PI)*sag;m.mat('#1c1a1e',.8);m.quad([p[0],p[1]+.085,p[2]],[o[0],o[1]+.085,o[2]],[o[0],o[1]+.115,o[2]],[p[0],p[1]+.115,p[2]]);}m.mat(i%3===0?[1,.42,.22]:i%3===1?[1,.76,.36]:[.55,.85,.75],.5,0,3.6);m.box(p[0],p[1],p[2],.13,.15,.13);}},
  // pølsevogn
  vogn(m,x,z){m.mat('#c23b2c',.5);m.box(x,1.35,z,2.8,1.5,1.5);m.mat('#f0e6cf',.6);m.box(x,.75,z,2.84,.26,1.54);m.mat([1,.74,.38],.4,0,1.6);m.box(x,1.62,z+.76,2.1,.62,.04);m.mat('#8d9699',.4);m.box(x,1.22,z+.95,2.4,.07,.45);for(let i=0;i<7;i++){m.mat(i%2?'#f0e6cf':'#c23b2c',.8);m.quad([x-1.5+i*.43,2.12,z+1.5],[x-1.5+(i+1)*.43,2.12,z+1.5],[x-1.5+(i+1)*.43,2.5,z+.7],[x-1.5+i*.43,2.5,z+.7]);}m.mat('#e7dcc2',.7);m.box(x,2.5,z,3,.1,1.6);m.mat('#1c1c1e',.8);for(const s of[-1,1])m.cyl([x+s*.8,.38,z+.7],[0,0,1],.38,.14,12);},
  mill(m,x,y,z,a){m.mat('#e9e0ca',.9,-11);m.lathe([x,y-.5,z],[0,1,0],[[0,2.3],[2.4,2.0]],8);m.mat('#6b4a33',.85,-8);m.lathe([x,y+1.9,z],[0,1,0],[[0,2.2],[5.2,1.35]],8);m.mat('#3b3030',.8,-7);m.lathe([x,y+7.1,z],[0,1,0],[[0,1.55],[.9,1.2],[1.6,0]],8);for(let k=0;k<4;k++){const q=a+k*Math.PI/2,c=Math.cos(q),s=Math.sin(q),Z=z+1.9;m.mat('#4a3324',.8);const P=(l,w)=>[x+c*l-s*w,y+7.2+s*l+c*w,Z];m.quad(P(0,-.1),P(5.2,-.1),P(5.2,.1),P(0,.1));m.mat('#d8c9a4',.9);for(let i=0;i<7;i++)m.quad(P(1+i*.6,.14),P(1.48+i*.6,.14),P(1.48+i*.6,1.0),P(1+i*.6,1.0));}},
  rocks(m,x,y,z,w,h,r){const n=3+Math.floor(h*1.3);for(let i=0;i<n;i++){const q=1-i/n*.65;m.mat(pickR(['#a3917a','#8f8272','#b3a084'],r),.95,-10);m.box(x+(r()-.5)*w*.25,y+h*(i+.5)/n-.2,z-(i/n)*w*.3,w*q*(.8+r()*.3),h/n+.12,w*.8*q);}m.spr(pickR(['tot','lyng','busk1'],r),x,y+h-.25,z+w*.1,.8);},
  kutter(m,x,z,c){m.mat(c,.6,-8);m.quad([x-4,-1,z+1.6],[x+3.6,-1,z+1.6],[x+4.8,.9,z+1.5],[x-4.2,.5,z+1.8]);m.box(x-.2,-.5,z,8,1.2,3);m.tri([x+3.8,.9,z+1.5],[x+3.8,.9,z-1.5],[x+5.6,1.3,z]);m.tri([x+3.6,-1,z+1.6],[x+5.6,1.3,z],[x+3.8,.9,z+1.5]);m.mat('#eadfc6',.7,-8);m.box(x-1.8,1.3,z,2.2,2.1,1.9);m.mat([1,.7,.34],.4,0,1.8);m.box(x-1.8,1.7,z+.97,1.5,.6,.04);m.mat('#6d4a2e',.8);m.box(x+.9,3.4,z,.16,6.6,.16);m.box(x-.6,4.2,z,3.1,.1,.1);m.mat([1,.4,.2],.5,0,5);m.box(x+.9,6.8,z,.2,.2,.2);},
});
const CONT=['#8c3a26','#2c5f74','#b98a2f','#5b6b63','#8d9390','#37503f','#6b2f35','#c0b9a5'];
const World={
  spr:new Sprites(),t0:0,orbit:0,
  init(cv){return R.init(cv);},
  thumbs:{},
  // fast isometrisk kamera: a = kompasretning fra målet til kameraet, h = halv billedhøjde i meter
  iso(t,h,a=Math.PI*.75,el=.56){const c=Math.cos(el)*130;return{e:[t[0]+Math.cos(a)*c,t[1]+Math.sin(el)*130,t[2]+Math.sin(a)*c],t,h};},

  size(W,H){const d=Math.min(devicePixelRatio||1,2),px=W*H*d*d,k=Math.min(1,Math.sqrt(3.1e6/px))*R.scale;return[Math.max(2,Math.round(W*d*k)),Math.max(2,Math.round(H*d*k))];},
  // ---- garage
  // kamera fra siden: lang linse giver dybde mellem lagene, uden at bilerne fortegnes
  side(t,d,el=.17,fov=.56){return{e:[t[0],t[1]+Math.sin(el)*d,t[2]+Math.cos(el)*d],t,fov,d};},
  garageMesh(){ if(this.gm)return this.gm;const w=new MB(),r=rng(5),Z=-4.2;
    w.mat('#8d857a',.9,-5);w.quad([-12,0,14],[14,0,14],[14,0,Z],[-12,0,Z]);w.mat('#a0523a',.9,-6);w.box(1,3.5,Z-.15,26,7,.3);w.mat('#7d7468',.9,-10);w.box(1,.4,Z+.05,26,.8,.2);
    w.mat('#5a3b26',.8,-8);for(const x of[-8.5,-4.3,3.6,9.5]){w.box(x,3.5,Z+.14,.36,7,.3);}w.box(1,3.95,Z+.16,26,.32,.34);
    // port af brædder
    w.mat('#31574f',.8,-8);w.box(-6.4,1.65,Z+.12,3.4,3.3,.14);w.mat('#23403a',.8);for(const y of[.4,1.7,3])w.box(-6.4,y,Z+.21,3.4,.2,.06);w.mat('#2a2a2c',.5);w.box(-6.4,1.65,Z+.24,.08,3.3,.04);
    // vindue
    w.mat('#e8dcc0',.8);w.box(6.4,2.4,Z+.08,2.5,1.9,.12);w.mat([.30,.42,.62],.3,0,1.1);for(let i=0;i<4;i++)for(let k=0;k<2;k++)w.box(5.5+i*.6,1.98+k*.84,Z+.16,.5,.74,.04);w.mat('#6b4428',.8,-8);w.box(6.4,1.38,Z+.28,2.6,.14,.4);w.spr('rose',5.8,1.45,Z+.42,.5);w.spr('gul',6.9,1.45,Z+.42,.5);
    // bænk, værktøj, hylder
    w.mat('#8a5f38',.8,-8);w.box(-.4,.95,-3.5,4.2,.14,1);for(const x of[-2.3,1.5])w.box(x,.46,-3.5,.16,.92,.8);w.box(-.4,2.95,Z+.42,4.2,.1,.6);w.mat('#6b4a2e',.8,-8);w.box(-.4,2.1,Z+.10,4,1.3,.08);w.mat('#c4c8ca',.4,.3);for(let i=0;i<12;i++){const x=-2.2+i*.33,h=.4+(i*7%5)*.1;w.box(x,2.5-h/2,Z+.17,.07,h,.05);w.box(x,2.5-h,Z+.17,.18,.12,.05);}
    for(let i=0;i<9;i++){w.mat(pickR(['#b5482e','#2f7390','#dfb458','#6f7f5a','#d9d0b8'],r),.7);const h=.22+r()*.25;w.box(-2.2+i*.45,3+h/2,Z+.42,.28,h,.28);}w.mat('#34597d',.6);w.box(-1.7,1.2,-3.55,.6,.36,.42);w.mat('#a33c2a',.6);w.box(.9,1.25,-3.5,.5,.45,.4);w.mat('#2b2b2e',.6);w.box(0,1.12,-3.4,.34,.18,.3);
    Props.barrel(w,2.6,0,-3.5);Props.barrel(w,3.4,0,-3.2,.85);Props.crate(w,4.6,0,-3.4,1);Props.crate(w,4.5,1,-3.45,.7,'#8a6a45');Props.crate(w,5.7,0,-3.3,.8);Props.tyres(w,7.8,-3.3,4);Props.tyres(w,-3.6,-3.5,5);Props.tyres(w,-3.0,-2.9,2);w.spr('busk1',8.8,0,-3.1,.8);
    for(const x of[-4.3,3.6]){w.mat('#2b2a2e',.6);w.box(x,3.35,Z+.5,.1,.1,.6);w.box(x,3.2,Z+.78,.36,.08,.36);w.mat([1,.66,.28],.5,0,6);w.box(x,2.92,Z+.78,.26,.44,.26);}Props.lights(w,[-8.5,4.7,Z+.5],[-.3,4.7,Z+.5],16,.5);Props.lights(w,[-.3,4.7,Z+.5],[9.5,4.7,Z+.5],18,.5);
    return this.gm=[w.build()]; },
  // tegnede biler vises i garagen kun, som de er tegnet: fra siden, bagfra eller fra den anden side. Skifter visningen, vendes bilen som et kort
  vis(car){const o=this.orbit;if(!car||!TEGN.klar[car.model])return{yaw:o};const P=Math.PI,n=((o%(2*P))+2*P)%(2*P),v=n<P*.25?0:n<P*.75&&TEGN.klar[car.model].f?P*.5:n<P*1.25?P:n<P*1.75?P*1.5:0;
   if(v!==this.v0){this.v0=v;this.vT=performance.now();}const k=clamp((performance.now()-this.vT)/170,0,1),s=.08+.92*(1-(1-k)**3);return{yaw:v,sk:v===P*1.5||v===P*.5?[1,s]:[s,1]};},
  drej(){if(this.maal!=null){let d=this.maal-this.orbit;d-=Math.round(d/6.2832)*6.2832;this.orbit+=d*.09;}},
  garage(car,t,W,H,side){this.drej(); const[w,h]=this.size(W,H),narrow=W<=860&&!(H<=520&&W>H),items=[{mesh:this.garageMesh()[0],m:ID,cast:true}],s=this.spr;s.n=0;
    const hh=narrow?Math.max(2.75*H/W,5):Math.max(2.6,3.15*H/(W-side)),D=hh/Math.tan(.2),cam=this.side([0,1.0,0],D,.27,.4);cam.ox=side/W;cam.oy=narrow?-.46:.10;s.cam(cam.e,cam.t);
    if(car){const V=this.vis(car),{M,mesh}=CAR.push(items,car,[0,0,.2],V.yaw,{head:.12,tail:.10,steer:.0,sk:V.sk});this.shadowBlob(s,M,mesh);}for(const x of[-4.3,3.6]){s.glow([x,2.95,-3.3],1.5,[.55,.30,.10]);s.glow([x,2.95,-3.3],.4,[1.4,.8,.3]);}
    const r=rng(8);for(let i=0;i<26;i++){const p=[r()*13-6.5+Math.sin(t*.2+i)*.5,.3+((r()*4+t*.06*(1+i%3))%4),r()*5-2];s.glow(p,.035,[.5,.34,.16]);}
    R.render('main',w,h,{cam,items,E:STUDIO,lights:[{p:[-4.3,2.9,-2.9],c:[2.7,1.6,.75],r:9},{p:[3.6,2.9,-2.9],c:[2.7,1.6,.75],r:9},{p:[0,3.6,4],c:[.8,.68,.55],r:12}],sprites:s,focus:[0,1,0],shR:9,dof:[D,3.4,9,.010]}); },
  thumb(car,ctx){ const k=car.model+car.color+JSON.stringify(car.up)+(car.bodyc<70);let c=this.thumbs[k];if(!c){const items=[],s=this.spr,w=640,h=270;s.n=0;const m=this.tf||(this.tf=(()=>{const b=new MB(),r=rng(3);b.mat('#8d857a',.9,-5);b.quad([-9,0,8],[9,0,8],[9,0,-1.6],[-9,0,-1.6]);b.mat('#4d7d3d',.9,-4);b.quad([-9,0,-1.6],[9,0,-1.6],[9,0,-9],[-9,0,-9]);b.mat('#8f8272',.95,-10);b.box(0,.35,-2.1,18,.7,.5);for(let i=0;i<14;i++)b.spr(pickR(['rose','busk0','hvid','busk1','gul','lyng'],r),-5.5+i*.85,.0,-2.7-r()*.6,1.1+r()*.4);return b.build();})());items.push({mesh:m,m:ID,cast:true});
      const cam=this.iso([0,.62,0],1.20,Math.PI*.5,.24);s.cam(cam.e,cam.t);const{M,mesh}=CAR.push(items,car,[0,0,0],0,{head:.15,tail:.12});this.shadowBlob(s,M,mesh);
      if(R.cv.width<w||R.cv.height<h){R.cv.width=Math.max(w,R.cv.width);R.cv.height=Math.max(h,R.cv.height);}
      R.render('thumb',w*1.5|0,h*1.5|0,{cam,items,E:SUN,sprites:s,focus:[0,0,0],shR:7,out:[w,h]});
      c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(R.cv,0,R.cv.height-h,w,h,0,0,w,h);this.thumbs[k]=c;}
    ctx.canvas.width=640;ctx.canvas.height=270;ctx.drawImage(c,0,0); },
  // ---- havnekajen
  quay(d=0){ this.qs=this.qs||{};if(this.qs[d])return this.qs[d];for(const k in this.qs)if(+k){const q=this.qs[k];[...q.ch.flat(),q.ex,q.ln,q.b,q.se,...q.p].forEach(n=>R.free(n));delete this.qs[k];}
    const T=STRIP[d],fxs=[[],[],[]],out=[];for(let v=0;v<3;v++){const r=rng(31+v*77),g=new MB(),m=new MB(),LN=78;
      const cols=[[-11.5,-5.5,'#a0917c',-5],[-5.5,-5.1,'#c9bda2',-10],[-5.1,-.09,'#55585c',-1],[-.09,.09,0,-1],[.09,5.1,'#55585c',-1],[5.1,5.5,'#c9bda2',-10],[5.5,30,'#94866f',-5]];
      if(T){const e=T.edge||[d===2||d===4?-70:-11.5,30];[cols[0][0],cols[6][1]]=e;[cols[0][2],cols[0][3]]=T.back;[cols[6][2],cols[6][3]]=T.front;}
      for(let i=0;i<LN;i+=3)for(const[a,b,c,k]of cols){g.mat(c||(Math.floor(i/3)%2?'#e8dcc0':'#55585c'),.8,k);g.quad([i,0,b],[i+3,0,b],[i+3,0,a],[i,0,a]);}
      if(T){for(let i=0;i<3;i++)T.mast?Props.lamp(m,i*26+13,0,-7,Math.PI/2,4.9,.9):Props.lantern(m,i*26+13,0,-6.3);if(T.kaede)for(let i=0;i<3;i++)Props.lights(m,[i*26-13,4.9,-6.3],[i*26+13,4.9,-6.3],22,1.1);
        if(d===1||d===3){m.mat('#7d7468',.9,-10);m.box(LN/2,-1.2,-11.6,LN,2.3,.4);}T.build(m,r,v,fxs[v]);if(v!==2&&d!==5)Props.vogn(m,[0,60,62,66,50][d]-v*52,-7.9);for(let i=0;i<LN;i+=3.1)T.near(m,i,8.8+r()*4.2,r);out.push([g.build(),m.build()]);continue;}
      m.mat('#7d7468',.9,-10);m.box(LN/2,-1.2,-11.6,LN,2.5,.4);
      for(let i=0;i<3;i++)Props.lantern(m,i*26+13,0,-6.3);for(let i=0;i<3;i++)Props.lights(m,[i*26-13,4.9,-6.3],[i*26+13,4.9,-6.3],22,1.1);
      // pakhuse, huse og kig til havnebassinet
      let x=1;while(x<LN-4){const k=r();if(k<.46){const w=6.3+Math.floor(r()*2)*2.1;Props.pakhus(m,x+w/2,-13.4,w,5.8+Math.floor(r()*2)*2.5,r);x+=w+.5;}else if(k<.72){const w=5.5+r()*2;Props.house(m,x+w/2,0,-12.4,w,r,r()<.5);x+=w+.7;}else{const w=8+r()*3;for(let q=0,n=1+Math.floor(r()*3);q<n;q++)Props.container(m,x+3.2,q*2.6,-12.6-q*.1,pickR(CONT,r));x+=w;}}
      for(let i=0;i<9;i++){const px=4+i*8.3+r()*3,z=-8.2-r()*.9;r()<.5?Props.barrel(m,px,0,z):Props.crate(m,px,0,z,.7+r()*.4);if(r()<.6)Props.crate(m,px+1,0,z-.2,.6+r()*.3,'#8a6a45');if(r()<.5)Props.barrel(m,px-.9,0,z+.1,.85);m.spr(pickR(['rose','busk0','hvid','gul'],r),px+2.4,0,z-.2,.8+r()*.3);}
      if(v!==2)Props.vogn(m,30+v*9,-8.0);
      // forgrund
      for(let i=0;i<LN;i+=3.1){const z=8.6+r()*4.5,k=r();if(k<.2)Props.crate(m,i,0,z,.6+r()*.4);else if(k<.38)Props.barrel(m,i,0,z,.9);else if(k<.5){m.mat('#2f3438',.6);m.lathe([i,0,z],[0,1,0],[[0,.24],[.4,.17],[.5,.28],[.6,0]],10);}else{if(r()<.6){m.mat('#9a5a3a',.9);m.lathe([i,0,z],[0,1,0],[[0,.26],[.4,.36],[.4,0]],8);m.spr(pickR(['rose','gul','hvid','lyng'],r),i,.32,z,.7,1,.02);}else m.spr(pickR(['tot','busk1'],r),i,0,z,.8);}}
      out.push([g.build(),m.build()]);}
    const p=[new MB(),new MB()],r=rng(9);for(let i=0;i<46;i++){const x=(i>30?394:-12)+r()*(i>30?28:40),z=-5.95-r()*1.7,k=Math.floor(r()*12),s=1+r()*.08;p.forEach((q,f)=>q.spr('folk'+k+((f^(i&1))?'b':''),x,.02,z,s));}
    const ex=new MB();for(const x of[0,402]){ex.mat('#5a3b26',.8,-8);ex.box(x,2.9,-6.2,.4,5.8,.4);ex.box(x,5.6,-3.2,.3,.34,6.6);ex.mat('#c23b2c',.8);for(let i=0;i<4;i++){ex.mat(i%2?'#f0e6cf':'#c23b2c',.8);ex.box(x,4.9,-5.2+i*.72,.06,1.1,.70);}ex.mat([1,.66,.28],.5,0,5);ex.box(x,5.15,-.1,.3,.5,.3);}
    const l=new MB();for(const x of[0,402])for(let i=0;i<20;i++)for(let j=0;j<2;j++){l.mat((i+j)%2?'#efe6d0':'#22242a',.7);const a=x+j*.5,z=-5+i*.5;l.quad([a,.012,z+.5],[a+.5,.012,z+.5],[a+.5,.012,z],[a,.012,z]);}
    const b=new MB(),sy=T?.sea??-.95;if(!T||d===3)for(let i=0;i<9;i++)Props.kutter(b,-20+i*58+r()*14,-20-r()*5,pickR(['#2f7390','#b5482e','#4d7a45','#d9d0b8'],r));const se=new MB();se.mat('#0a2530',.1,-2);{const z=T?.edge?90:-11.6;se.quad([-900,sy,z],[1400,sy,z],[1400,sy,-900],[-900,sy,-900]);}
    return this.qs[d]={fx:fxs,ch:out,ex:ex.build(),ln:l.build(),p:p.map(q=>q.build()),b:b.build(),se:se.build()}; },
  quayItems(items,x,s,d=0,t=0){const q=this.quay(d);for(let i=Math.floor(x/78)-1;i<=Math.floor(x/78)+1;i++){const c=q.ch[((i%3)+3)%3],m=M4.trs([i*78,0,0]);items.push({mesh:c[0],m,ground:1},{mesh:c[1],m,cast:true});for(const f of q.fx[((i%3)+3)%3])if(Math.abs(i*78+f.x-x)<60)this.fxAt(f,[i*78+f.x,f.y,f.z],t,40,1);}items.push({mesh:q.ex,m:ID,cast:true},{mesh:q.ln,m:ID,ground:1},{mesh:q.se,m:ID,ground:1},{mesh:q.b,m:ID},{mesh:q.p[Math.floor(performance.now()/380)%2],m:ID,cast:true});
    const L=[],b=Math.floor(x/26);for(let i=b-2;i<=b+3;i++){const p=[i*26+13,4.75,-6.1];s.glow(p,2.2,[.42,.22,.07]);s.glow(p,.55,[1.5,.85,.32]);L.push({p:[p[0],4.6,-5.2],c:[4.9,2.8,1.2],r:19});}return L;},
  // toget og bommene ved overskæringen
  tog(r,items,gl,L,nat){const S=r.S,f=this.at(S,S.rail,0),B=M4.trs(f.p,f.h),O=this.obMesh(),z=r.togZ,on=Math.floor(r.t*2.2)%2;
    if(z<150&&z>-250){const M=M4.mul(B,M4.trs([0,.1,z]));items.push({mesh:O.tog,m:M,cast:true});for(const s of[-.9,.9]){const p=M4.point(M,[s,1.7,-.2]);gl(p,.9,[1.5,1.3,.9]);gl(p,3,[.22,.18,.11]);}L.unshift({p:M4.point(M,[0,2.2,-7]),c:[4.5,3.7,2.4],r:24});}
    const ned=r.s.x>S.rail-2?r.bo=Math.min(1,(r.bo||0)+.035):0;for(const s of[-1,1]){items.push({mesh:O.arm,m:M4.mul(B,M4.mul(M4.trs([-4.1,1.15,s*6.4],s>0?Math.PI:0),M4.trs([0,0,0],0,0,-1.25*(1-ned))))});for(const q of[-.3,.3]){const a=(q>0)===!!on,p=M4.point(B,[-4.85,2.35,s*6.5+q]);gl(p,a?.75:.2,a?[2.4,.14,.06]:[.3,.03,.02]);if(a&&nat)gl(p,2.2,[.26,.02,.01]);}}},
  // røg, flammer, advarselslys og fyrets stråle. p: sted i verden, d: afstand
  fxAt(q,p,t,d,nat){const s=this.spr;
      if(q.t==='red'){if(Math.sin(t*3+q.x)>-.2){s.glow(p,.5+d*.004,[1.6,.10,.05]);s.glow(p,1.6+d*.008,[.22,.015,.01]);}}
      else if(q.t==='flare'){for(let i=0;i<5;i++){const a=t*9+i*1.7;s.glow([p[0]+Math.sin(a)*.3,p[1]+i*.7,p[2]+Math.cos(a*1.3)*.3],1.5-i*.22,[1.5-i*.1,.62-i*.09,.10]);}s.glow(p,9,nat?[.16,.07,.015]:[.05,.02,.005]);}
      else if(q.t==='smoke'){if(d<300)for(let i=0;i<9;i++){const u=((t*.11+i/9+q.x*.013)%1),a=.30*(1-u)*Math.min(1,u*8),c=nat?.050:.46;s.glow([p[0]+u*13,p[1]+u*17,p[2]+u*5+Math.sin(u*7+i)*1.2],2+u*6,[a*c*1.1,a*c,a*c*.8],a);}}
      else if(q.t==='fyr'){const a=t*1.1,k=nat?1:.25;s.glow(p,3,[.8*k,.66*k,.38*k]);for(const f of[0,Math.PI])for(let i=1;i<12;i++){const l=i*4.5;s.glow([p[0]+Math.cos(a+f)*l,p[1]-i*.12,p[2]+Math.sin(a+f)*l],1.4+i*.45,[.050*k*(1-i/13),.042*k*(1-i/13),.026*k*(1-i/13)]);}}
      else if(q.t==='baal'){for(let i=0;i<4;i++){const a=t*10+i*1.9;s.glow([p[0]+Math.sin(a)*.12,p[1]+i*.22,p[2]],.42-i*.07,[1.4-i*.1,.55-i*.08,.08]);}s.glow(p,2.6,[.26,.11,.03]);}},
  // lygteskær. o.day dæmper det i dagslys, hvor lygter knap kan ses
  carFx(car,M,mesh,s,o={}){const[lx,ly,lz]=mesh.lamps,[tx,ty,tz]=mesh.tails,k=o.day?.35:1;if(o.head!==0){const p=M4.point(M,[lx+.03,ly,lz]);s.glow(p,.17,[1.3*k,1.12*k,.80*k]);s.glow(p,.46,[.26*k,.21*k,.13*k]);if(!o.day)for(let i=0;i<5;i++){const q=M4.point(M,[lx+.5+i*.55,ly-.03-i*.05,lz]);s.glow(q,.22+i*.13,[.050*(1-i*.17),.042*(1-i*.17),.028*(1-i*.17)]);}}
    const b=o.brake?1:0,p=M4.point(M,[tx,ty,tz]);s.glow(p,.20+b*.08,[(.55+b*1.5)*(o.day&&!b?.3:1),.03,.015]);if(!o.day||b)s.glow(p,.55+b*.3,[.14+b*.22,.010,.006]);
    if(o.nos)this.nitro(car,M,(p,z,c)=>s.glow(p,z,c),lz*.8);},
  // nitro ud af de tegnede rør. Elbilerne har ingen rør: de får en blå gløde langs bunden
  nitro(car,M,gl,z0){const P=TEGN.punkt(car.model),f=Math.sin(performance.now()*.05)*.03;if(P.el){const[h0,h1]=P.hjul;for(let i=0;i<4;i++){const x=h0+(h1-h0)*i/3;for(const z of[-.55,0,.55])gl(M4.point(M,[x,.03,z]),.55+f*2,[.03,.16,.62]);}return;}
   for(const[q,y]of P.ror)for(let i=0;i<4;i++)gl(M4.point(M,[P.bag-.1-i*.24,y,z0??q]),.22-i*.035+f,[.35,.75-i*.12,2.4-i*.35]);},
  shadowBlob(s,M,mesh,up=.014){const p=M4.point(M,[0,-.02+up,0]);s.flat(p,[M[0],M[1],M[2]],[M[8],M[9],M[10]],mesh.L*.62,mesh.W*.78,[0,0,0],.55);},
  spot(M,mesh,i=1){const p=M4.point(M,[mesh.lamps[0]+.1,mesh.lamps[1]+.1,0]),e=M4.point(M,[mesh.lamps[0]+8,-.35,0]);return{p,d:V3.norm(V3.sub(e,p)),c:V3.mul(HL,4.2),i};},
  // langt lys på landevejen om natten
  beam(M,mesh,i=1){const p=M4.point(M,[mesh.lamps[0]+.1,mesh.lamps[1]+.25,0]),e=M4.point(M,[mesh.lamps[0]+24,-.2,0]);return{p,d:V3.norm(V3.sub(e,p)),c:V3.mul(HL,4.2),i};},
  rain(s,cam,v,t,dir=[1,0,0]){const r=rng(77),f=s.f,hh=cam.fov?cam.d*Math.tan(cam.fov/2):cam.h,asp=innerWidth/innerHeight;for(let i=0;i<300;i++){const a=(r()*2-1)*hh*asp*1.1,b=((r()*2.4-t*(2.1+r()*.5))%2.4+2.4)%2.4-1.2,p=[0,1,2].map(k=>cam.t[k]-f[k]*(cam.fov?5:40)+s.r[k]*(a+(cam.ox||0)*hh*asp)+s.u[k]*(b+(cam.oy||0))*hh),e=[p[0]-dir[0]*v*.012,p[1]+hh*.075,p[2]-dir[2]*v*.012];s.line(p,e,hh*.0016,[.16,.20,.215]);}},
  title(t,W,H){const[w,h]=this.size(W,H),s=this.spr,items=[],tall=W<H;s.n=0;const D=tall?46:26,cam=this.side([-1.6+Math.sin(t*.12)*.5,1.6,-.6],D,.30,.40);cam.ox=tall?0:-.34;cam.oy=tall?.3:.12;s.cam(cam.e,cam.t);const L=this.quayItems(items,0,s),sp=[];
    for(const[model,color,x,z,y,up]of[['s14','Signalrød',-2.65,2.2,0,{vaegt:2}],['chal','Petrol',-2.8,-2.6,0,{}],['p911','Kalk',-8.6,-2.6,0,{}]]){const car={model,color,up,bodyc:100},{M,mesh}=CAR.push(items,car,[x,0,z],y,{head:3.2,tail:1.2,steer:y?.3:0});this.shadowBlob(s,M,mesh);this.carFx(car,M,mesh,s,{beam:0});sp.push(this.spot(M,mesh));}
    R.render('main',w,h,{cam,items,E:DUSK,wet:.55,lights:L,spots:sp,sprites:s,refl:true,focus:[3,0,-3],shR:17,dof:[D,5,11,.013]});},
  drag(r,W,H){const[w,h]=this.size(W,H),s=this.spr,items=[],wet=r.o.wet?1:0,v=r.s.v,tall=W<H;s.n=0;
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,sh=!calm&&(r.s.spin>1||r.s.nosT>0)?.03:0,dd=r.o.d||0,T=STRIP[dd],E=wet?{...DUSKW,...(T?{city:T.eve.city??.8,moon:T.eve.moon||DUSK.moon}:{})}:{...DUSK,...T?.eve};r.zm=(r.zm??6.0)+((6.0+v*.035-(r.s.nosT>0?.4:0))-(r.zm??6.0))*.05;
    const x=r.cam-2.45,hw=r.zm*1.6,D=(tall?5.2*H/W:Math.max(r.zm,hw*H/W))/Math.tan(.2),cam=this.side([x+(tall?.8:2.8+v*.06)+rnd(-sh,sh),1.2+rnd(-sh,sh),-.6],D,T?.el||.30,.4);cam.oy=tall?.05:.14;s.cam(cam.e,cam.t);
    const L=this.quayItems(items,x,s,dd,r.t),sp=[];
    const put=(car,S,z,i,o)=>{const b=BODY[car.model],{M,mesh}=CAR.push(items,car,[S.x-.35-b.L/2,0,z],0,{rot:r.rot[i],head:3.2,...o});if(i&&r.sg){const q=items[items.length-1];q.gh=.55;q.cast=false;return M;}this.shadowBlob(s,M,mesh);this.carFx(car,M,mesh,s,{...o,beam:0});sp.push(this.spot(M,mesh));return M;};
    const acc=(S,on)=>on&&S.shift<=0?.022:0;r.sq=r.sq||[0,0];r.sq[0]+=((r.finished?-.025:acc(r.s,r.phase==='race'&&!r.s.blown))-r.sq[0])*.12;r.sq[1]+=((r.rtime!=null?-.025:acc(r.r,r.r.v>0))-r.sq[1])*.12;
    const idle=r.phase==='ready'?Math.sin(r.t*70)*.0016*r.rev:0;
    put(r.o.rival.car,r.r,-2.5,1,{squat:r.sq[1],brake:r.rtime!=null,tail:r.rtime!=null?6:1.3,nos:r.r.nosT>0});put(r.o.me,r.s,2.5,0,{squat:r.sq[0]+idle,brake:r.finished,tail:r.finished?6:1.3,nos:r.s.nosT>0});
    // røgen kommer fra det tegnede baghjul. Delene huskes fra bilens front, så de bliver liggende, hvor de blev sparket op
    const bh=c=>-.8-.35-BODY[c.model].L/2+TEGN.punkt(c.model).hjul[0];
    for(const p of r.parts){const z=p.lane?-2.5:2.5,a=p.l*.11,k=p.c==='40,44,45'?.03:.16,c=p.lane?r.o.rival.car:r.o.me,X=p.c==='40,44,45'?p.x-4.55:p.x+bh(c);for(const q of[-.7,.7])s.glow([X,p.h+.12,z+q],p.s*.75,[k*a*3,k*a*2.9,k*a*2.7],a);}
    if(r.s.nosT>0)L.push({p:[r.s.x-4.9,.5,2.5],c:[.5,1.2,3.4],r:8});
    if(wet)this.rain(s,cam,v,r.t);R.render('main',w,h,{cam,items,E,wet,lights:L,spots:sp,sprites:s,refl:wet>0,focus:[x+3,0,-3],shR:18,dof:[D,5,11,.013]}); },
  // ---- landevejen, set bagfra. Alt bygges langs en lige linje (x frem, z til højre) og bøjes derefter efter vejens sving
  at:(S,x,l)=>roadAt(S,x,l),
  // bøjer et byggesæt efter vejen og vender planter og folk mod kameraet
  bend(b,S){const v=b.v;for(let i=0;i<v.length;i+=72){if(v[i+10]!==-9){i-=36;continue;}let c=0;for(let k=0;k<6;k++)c+=v[i+k*12]/6;for(let k=0;k<6;k++){const o=i+k*12;v[o+2]+=v[o]-c;v[o]=c;v[o+3]=-.83;v[o+5]=0;}}
    for(let i=0;i<v.length;i+=12){const x=v[i],z=v[i+2],h=x<0?0:cat(S,'h',x),c=Math.cos(h),s=Math.sin(h),nx=v[i+3],nz=v[i+5];v[i]=(x<0?x:cat(S,'cx',x))-s*z;v[i+2]=(x<0?0:cat(S,'cz',x))+c*z;v[i+3]=c*nx-s*nz;v[i+5]=s*nx+c*nz;}return b.build();},
  // bygger noget på venstre side og drejer det en halv omgang om [x,z=0], så det står til højre med forsiden mod vejen
  flip(m,x,f){const t=new MB();f(t);const v=t.v;for(let i=0;i<v.length;i+=12){v[i]=2*x-v[i];v[i+2]*=-1;v[i+3]*=-1;v[i+5]*=-1;}for(const q of v)m.v.push(q);},
  CH:16,
  // genvejen bygges for sig, efter at landskabet er rykket ud. Et stykke på fem meter ad gangen
  genvejMesh(m,S,i,y,r){ const X=i*SEG,g=S.gv.find(g=>X>=g.a-170&&X<g.b+40);if(!g)return;const zo=zoneAt(S,i),by=zo===4||zo===6||zo===8||zo===9||zo===1,y0=y(i),y1=y(i+1),t=(a,b,x)=>clamp((x-a)/(b-a),0,1);
    // tavler med pile før frakørslen
    for(const d of[160,80])if(X===g.a-d){m.mat('#3a3f44',.6,.2);for(const s of[-.8,.8])m.box(X,y0+1.2,7.3+s,.1,2.4,.1);m.mat('#20242a',.7);m.box(X,y0+2.7,7.3,.08,1.7,2.5);m.mat([1,.62,.10],.5,0,2.6);for(let k=0;k<2;k++)for(let j=0;j<5;j++){const u=(j<3?j:4-j)*.26;m.box(X-.07,y0+2.18+j*.26,6.55+k*.75+u,.05,.27,.3);}}
    if(X<g.a-25||X>=g.b+30)return;
    // yderkant og inderkant af belægningen: den vokser ud fra vejen, deler sig og løber sammen igen
    const ude=x=>5.1+9.5*Math.min(t(g.a-25,g.a+20,x),t(g.b+30,g.b-15,x)),inde=x=>5.0+2.9*Math.min(t(g.ind+15,g.ind+40,x),t(g.ud+5,g.ud-20,x)),o0=ude(X),o1=ude(X+5),i0=inde(X),i1=inde(X+5),H=.03,
      fl=(a0,a1,b0,b1,h=H)=>{if(b0-a0>.01||b1-a1>.01)m.quad([X,y0+h,b0],[X+5,y1+h,b1],[X+5,y1+h,a1],[X,y0+h,a0]);},ab=X<g.ind+15||X>=g.ud+5;
    m.mat(by||ab?'#4f4f50':'#8f7850',.9,by||ab?-1:-11);fl(i0-(ab?.25:0),i1-(ab?.25:0),o0,o1);
    if(!ab&&!by){m.mat([.085,.17,.050],.9,-4);fl(5.5,5.5,i0-.25,i1-.25,.02);m.mat('#7d6947',.95,-11);for(const z of[8.75,10.35,11.95,13.55])fl(z,z,z+.42,z+.42,H+.012);}
    m.mat('#eadfc2',.85,-1);if(by||ab)fl(o0-.35,o1-.35,o0-.2,o1-.2,H+.012);if(ab&&((i%2)+2)%2===0)fl(4.96,4.96,5.14,5.14,H+.012);if(by&&!ab){fl(i0+.2,i1+.2,i0+.35,i1+.35,H+.012);if(((i%3)+3)%3===0)fl(11.13,11.13,11.27,11.27,H+.012);}
    // gule pile på vejen, hvor man drejer fra
    if(X>=g.a&&X<g.ind-5&&(X-g.a)%15===0){m.mat([1,.60,.10],.6,0,.55);for(const z of[3.2,6.2])for(const s of[-1,1]){const h=H+.02,A=(u,w)=>[X+1+u,y0+(y1-y0)*(1+u)/5+h,z+w];m.quad(A(1.5+s*-1.3+.0,.0),A(1.5+s*-1.3+.7*1,.0),A(1.5+.35,1.1),A(1.5-.35,1.1));}}
    // midterrabat: tavle på spidsen og reflekser derefter
    if(X===g.ind+30){m.mat('#3a3f44',.6,.2);m.box(X,y0+.7,6.5,.16,1.4,.16);for(let k=0;k<6;k++){m.mat(k%2?[1,.62,.10]:'#20242a',.6,0,k%2?1.8:0);m.box(X-.02,y0+.55+k*.24,6.5,.1,.24,1.5);}m.mat([1,.5,.08],.5,0,7);m.box(X-.04,y0+2.12,6.5,.22,.22,.22);}
    else if(X>g.ind+35&&X<g.ud-15&&i%2===0){m.mat('#e8e4d8',.7);m.box(X,y0+.42,6.5,.14,.84,.14);m.mat([1,.16,.06],.5,0,2.2);m.box(X-.08,y0+.68,6.5,.03,.16,.12);if(!by&&r()<.8)m.spr(pickR(['tot','lyng','hvid','busk1'],r),X+2,(y0+y1)/2,6.5,.6+r()*.25);} },
  roadMesh(S){const r=rng(S.fro||1+Math.floor(Math.random()*9999)),N=S.length-2,nz=[],out=[],CH=this.CH,rg=rng(77);let gm;for(let i=-31;i<=N+2;i++)nz.push([r(),r(),r()]);let g,m;
    const y=i=>S[clamp(i,0,N)].y,J=i=>nz[clamp(i+31,0,nz.length-1)],Zo=i=>zoneAt(S,Math.max(i,-30)),fx=[],GR=[.085,.17,.050],AS='#5b5c5e',LI='#eadfc2';
    // terrænets tværsnit for én strækning. Nær skiftet blandes naboerne, så landskabet glider over i det næste
    const shape=(i,z)=>{const b=-6-y(i),q=J(i),L=(...a)=>a,W=[[-5.5,0],[-5.14,0],[-4.96,0],[-1.67,0],[-1.53,0],[1.53,0],[1.67,0],[4.96,0],[5.14,0],[5.5,0]];
      if(S.rail&&Math.abs(i*5-S.rail)<13)return[[-52,b],[-46,b],[-40,0],[-24,0],[-13,0],[-7.4,0],...W,[7.4,0],[13,0],[24,0],[46,0],[88,0],[118,0],[128,b]];
      if(z===4)return[[-52,b],[-46,b],[-38.3,b],[-38,0],[-13,0],[-7.4,0],...W,[7.4,0],[13,0],[24,0],[46,0],[88,1+q[1]*2],[118,2],[128,b]];
      if(z===5)return[[-52,b],[-40,b],[-27-q[0]*2,b*.96],[-19,b*.42-.3],[-13,-.35],[-7.4,0],...W,[7.4,0],[13,.7+q[1]*1.1],[24,.5+q[0]*1.6],[46,1+q[2]*2],[88,3+q[1]*4],[118,2+q[0]*3],[128,b]];
      if(z===6)return[[-58,b],[-52,b*.6],[-46,-1],[-24,0],[-13,0],[-7.4,0],...W,[7.4,0],[13,0],[24,0],[46,.3],[88,2+q[1]*4],[118,2+q[0]*3],[128,b]];
      if(z===7)return[[-40,b],[-30,b],[-20-q[0]*3,b],[-16-q[1]*2.5,b*.45],[-13,.1],[-7.4,0],...W,[7.4,0],[12+q[0]*1.8,1.2+q[1]],[15.5+q[2]*2,10+q[0]*5],[46,15+q[2]*3],[88,18+q[1]*5],[118,14],[128,b]];
      if(z===8)return[[-92,b],[-84,-1],[-70,0],[-24,0],[-13,0],[-7.4,0],...W,[7.4,0],[13,0],[24,0],[46,0],[88,.5],[118,.5],[128,b]];
      if(z===9)return[[-52,b-3],[-46,b-3],[-38,b-3],[-24,b-3],[-13,b-3],[-7.4,0],...W,[7.4,0],[13,b-3],[24,b-3],[46,b-3],[88,b-3],[118,b-3],[128,b-3]];
      return[[-52-q[0]*6,b],[-46-q[1]*4,b*.5],[-38-q[0]*3,-1.2-q[2]],[-24,.5+q[1]*1.2],[-13,.2+q[0]*.3],[-7.4,0],[-5.5,0],[-5.14,0],[-4.96,0],[-1.67,0],[-1.53,0],[1.53,0],[1.67,0],[4.96,0],[5.14,0],[5.5,0],[7.4,0],[13,.1+q[1]*.3],[24,.6+q[0]*1.4],[46,1.5+q[2]*2.5],[88,3+q[1]*5],[118,2+q[0]*3],[128,b]];};
    const pc=new Map(),prof=i=>{let o=pc.get(i);if(o)return o;const a=Zo(i-3),b=Zo(i+3);if(a===b)o=shape(i,a);else{const k=[-3,-2,-1,0,1,2,3].map(d=>Zo(i+d)),n=k.filter(z=>z===a).length/7,A=shape(i,a),B=shape(i,b);o=A.map((p,j)=>[p[0]*n+B[j][0]*(1-n),p[1]*n+B[j][1]*(1-n)]);}pc.set(i,o);return o;};
    const hAt=(x,z)=>{const i=clamp(Math.floor(x/5),-30,N-2),f=clamp(x/5-i,0,1),g=p=>{let j=0;while(j<p.length-2&&p[j+1][0]<z)j++;const a=p[j],b=p[j+1];return a[1]+(b[1]-a[1])*clamp((z-a[0])/(b[0]-a[0]),0,1);};return(y(i)+g(prof(i)))*(1-f)+(y(i+1)+g(prof(i+1)))*f;};
    // jordens farve og mønster i de nye strækninger
    const soil=(z,j)=>z===4?(j>18?null:j===5||j===15?['#a39a86',-5]:['#8a877d',-10]):z===5?(j<5||j===16?['#dcc48e',-11]:j===5||j===15?['#c9ad78',-11]:null):z===6?(j>18?null:j===5||j===15?['#8b8270',-11]:['#716858',-11]):z===7?(j===16||j===17||j<4?['#f0ecdf',-11]:j===5||j===15?['#cfc8b2',-11]:null):z===8?(j>19?null:j===4||j===5||j===15||j===16?['#8d8b88',-5]:['#5f6264',-10]):z===9?['#80868a',-11]:null;
    for(let i=-30;i<N;i++){if(!g||(i+32)%CH===0){if(g)out.push([g,m,gm]);g=new MB();m=new MB();gm=new MB();}if(S.gv)this.genvejMesh(gm,S,i,y,rg);
      const a=prof(i),b=prof(i+1),fin=!S.rail&&(i===S.finish||i===0),zo=Zo(i),Y=q=>y(i)+(y(i+1)-y(i))*q,X=i*5,sl=Math.atan2(y(i+1)-y(i),5);
      for(let j=0;j<a.length-1;j++){if(fin&&j>7&&j<13)continue;const zA=Zo(i-3),zB=Zo(i+3);if(zo===9&&zA===9&&zB===9&&(j<5||j>15))continue;let c=GR,k=-4;const so=(j<6||j>14)&&soil(zo===9&&(j<5||j>15)?(zA===9?zB:zA):zo,j);if(so)[c,k]=so;else if(j<2||j===21){c='#a3917a';k=-10;}else if(j===5||j===15){c=zo===1?'#a0917c':'#a98d62';k=zo===1?-5:-11;}else if(zo===1&&(j===4||j===16)){c='#a0917c';k=-5;}else if(j>5&&j<15){k=-1;c=j===7||j===13?LI:j===9||j===11?(((i%3)+3)%3<1?LI:AS):AS;}
        g.mat(c,.85,k);g.quad([X,y(i)+a[j+1][1],a[j+1][0]],[X+5,y(i+1)+b[j+1][1],b[j+1][0]],[X+5,y(i+1)+b[j][1],b[j][0]],[X,y(i)+a[j][1],a[j][0]]);}
      if(fin)for(let j=0;j<12;j++)for(let k=0;k<6;k++){if(k<3)g.mat((j+k)&1?'#efe6d0':'#22242a',.7);else g.mat(AS,.85,-1);const z0=-4.96+j*.8267,x=X+k*.8333;g.quad([x,Y(k/6),z0+.8267],[x+.8333,Y((k+1)/6),z0+.8267],[x+.8333,Y((k+1)/6),z0],[x,Y(k/6),z0]);}
      if(S.rail&&Math.abs(X+2.5-S.rail)<10){if(X===S.rail-5)Props.bane(m,S.rail,y(i));continue;}
      // stengærde mod havet, hæk eller stolper mod land
      if(zo===4||zo===6||zo===8||zo===9){for(const s of zo===4?[-1]:[-1,1]){const z=s*(zo===9?7.3:7.15),a=Y(0),b=Y(1);m.mat(zo===9?'#8f989b':'#9a9fa2',.5,.3);for(const[h0,h1]of zo===9?[[.45,.55],[1.0,1.14]]:[[.45,.80]])m.quad([X,a+h0,z],[X+5,b+h0,z],[X+5,b+h1,z],[X,a+h1,z]);m.mat('#6c7275',.6,.2);m.box(X,a+.45,z,.14,1.1,.14);if(i%2===0){m.mat(s<0?[1,.85,.55]:[1,.12,.05],.5,0,1.6);m.box(X-.02,a+.62,z-s*.05,.1,.14,.10);}}}
      else if(zo!==1){m.x=M4.trs([X+2.5,Y(.5),-7.8],0,sl);m.mat(zo===2?'#a3917a':'#8f8272',.95,-10);m.box(0,.28,0,5.1,.75,.55);m.x=null;if(r()<.5)m.spr(pickR(['tot','lyng','hvid'],r),X+r()*5,Y(.5)+.5,-7.7,.6);if(zo===3){m.mat('#6b4428',.8,-8);m.box(X,Y(0)+.5,7.9,.14,1.1,.14);m.x=M4.trs([X+2.5,Y(.5),7.9],0,sl);m.box(0,.85,0,5,.09,.06);m.box(0,.45,0,5,.09,.06);m.x=null;}}
      else if(i%2===0)for(const s of[-1,1]){m.mat('#6b4428',.8,-8);m.box(X,Y(0)+.45,s*7.2,.2,.9,.2);}
      const LX=(i%7+7)%7===0;if(LX){const l=lampsAt(S,i);for(const z of l.z)if(l.tall)Props.lamp(m,X,y(i),z<0?-7:7,z<0?Math.PI/2:-Math.PI/2);else if(z<0)Props.lantern(m,X,y(i),z);}if(zo===1&&LX){Props.lantern(m,X,y(i),6.6);for(const s of[-1,1])Props.lights(m,[X,y(i)+4.9,s*6.6],[X+35,y(i+7)+4.9,s*6.6],16,1.2);if(Zo(i+7)===1)Props.lights(m,[X+.1,y(i)+4.9,-6.6],[X+.1,y(i)+4.9,6.6],12,.7);}
      const at=()=>{const q=r();return[X+q*5,Y(q)];},T=(n,z,s)=>{const[x,h]=at();m.spr(n,x,zo>3?hAt(x,z)-.1:h-.1+(z<-30?-.5:z>24?.9:.2),z,s,.86+r()*.28,.05);},sd=()=>r()<.5?-1:1;
      if(ZONE[zo]&&i>-30)ZONE[zo]({m,r,i,X,y:y(i),y1:y(i+1),Y,q:(i+30)%44,h:hAt,T,fx,flip:(x,f)=>this.flip(m,x,f)});
      if(zo===0)for(let k=0;k<4;k++)T(pickR(['gran','gran','tree0','birk','tree1'],r),sd()*(10+r()*(k<2?10:26)),.95+r()*.6);
      if(zo===2){if(r()<.4)Props.rocks(m,X+2,Y(.4),-11-r()*16,2.2+r()*2.4,1+r()*2.6,r);if(r()<.4)this.flip(m,X+2,t=>Props.rocks(t,X+2,Y(.4)+.3,-11-r()*18,2.2+r()*3,1.2+r()*3,r));if(r()<.6)T(pickR(['birk','tree1','lyng'],r),sd()*(10+r()*20),.8+r()*.4);}
      if(zo===3){if(r()<.35)T(pickR(['tree1','tree2','birk'],r),sd()*(12+r()*24),1+r()*.5);if(r()<.4){const[x,h]=at(),s=sd();m.mat('#c99a45',.95,-8);m.lathe([x,h+.95,s*(12+r()*12)],[0,0,1],[[0,0],[0,.75],[1.3,.75],[1.3,0]],12);}if(((i+30)%44)===18)Props.mill(m,X,y(i)+.4,24,r()*1.5);for(let k=0;k<3;k++)T('valmue',sd()*(9.5+r()*14),1);}
      if(zo===1){const q=(i+30)%44;if(q<42)for(const s of[-1,1])if((i+(s>0?1:0))%2===0){const w=6+r()*2.6,h=Math.min(y(i),y(i+1)),f=t=>Props.house(t,X+3,h,-12.6-r()*1.4,w,r,r()<.42);s<0?f(m):this.flip(m,X+3,f);}
        if(r()<.35)T(pickR(['tree0','tree2','birk'],r),sd()*(21+r()*8),1.1+r()*.3);if(r()<.5){const[x,h]=at(),s=sd();r()<.5?Props.barrel(m,x,h-.03,s*8.6,.9):Props.crate(m,x,h-.03,s*8.6,.75);}for(let k=0;k<2;k++)if(r()<.55){const[x,h]=at();m.spr('folk'+Math.floor(r()*12),x,h,sd()*(7.8+r()*1.2),1.03);}if(q===10)m.x=null,this.flip(m,X,t=>{t.x=M4.trs([0,y(i),0]);Props.vogn(t,X,-8.9);t.x=null;});}
      for(let k=0,n=zo===9?0:zo===4||zo===6||zo===8?1:zo===7?3:5;k<n;k++)T(pickR(zo===7?['lyng','tot','margerit','hvid']:zo===5?['siv','siv','tot','hvid','lyng']:zo>3?['tot']:zo===2?['lyng','siv','tot','hvid','margerit']:zo===1?['rose','hvid','gul','tot']:zo===3?['valmue','margerit','kornblomst','blandet','tot']:['busk0','busk1','tot','lyng','hvid','tot'],r),sd()*((zo===1?9.2:8.4)+r()*r()*16),.7+r()*.5);}
    out.push([g,m,gm]);
    // start- og målportal
    for(const F of S.rail?[]:[0,S.finish]){const q=out[Math.floor((F+32)/CH)][1],h=y(F),X=F*5;q.mat('#5a3b26',.8,-8);for(const s of[-1,1])q.box(X,h+3,s*6.2,.4,6,.4);q.box(X,h+6,0,.34,.36,12.8);for(let i=0;i<12;i++)for(let k=0;k<2;k++){q.mat((i+k)%2?'#efe6d0':'#22242a',.8);q.box(X,h+5.5-k*.5,-5.5+i,.08,.5,1);}for(const s of[-1,1]){q.mat([1,.66,.28],.5,0,5);q.box(X-.25,h+4.3,s*5.9,.3,.5,.3);}}
    const far=new MB();for(let i=0;i<S.length;i+=26)for(const s of[-1,1]){const w=60+r()*80,o=s>0?235+r()*330:-(300+r()*420),q=roadAt(S,i*5,o).p;if(S.some((n,k)=>k%4===0&&Math.hypot(n.cx-q[0],n.cz-q[2])<w+(s>0?125:70)))continue;far.mat([.10,.17,.11],.95,-11);far.lathe([q[0],-8,q[2]],[0,1,0],[[0,w],[8+r()*8,w*.72],[18+r()*16,w*.34],[26+r()*22,0]],9);
      if(s<0&&r()<.5){const e=roadAt(S,i*5+60,-80-r()*40).p;Props.kutter(far,e[0],e[2],pickR(['#2f7390','#b5482e','#d9d0b8'],r));}}
    {const[x,,z]=roadAt(S,S.length*2.2,-120).p;far.mat('#efe6d0',.8,-11);far.cyl([x,0,z],[0,1,0],2.4,13,10,1.7);far.mat('#b5382a',.8);far.cyl([x,4.5,z],[0,1,0],2.16,3,10,1.98);far.mat('#8f8272',.95,-10);far.lathe([x,-9,z],[0,1,0],[[0,18],[7,12],[9.4,0]],9);far.mat([1,.80,.45],.4,0,8);far.cyl([x,13,z],[0,1,0],1.2,1.6,8);}
    const sea=new MB();sea.mat('#0c3440',.1,-2);sea.quad([-2300,-5.2,2300],[2300,-5.2,2300],[2300,-5.2,-2300],[-2300,-5.2,-2300]);
    if(S.gv)for(const[g,m,k]of out){for(const b of[g,m])for(let i=0,v=b.v;i<v.length;i+=12)v[i+2]=vrid(S,v[i],v[i+2]);for(const q of k.v)m.v.push(q);}
    return{ch:out.map(([g,m])=>[this.bend(g,S),this.bend(m,S)]),far:far.build(),sea:sea.build(),fx};},
  // forhindringerne bygges én gang med forsiden mod bilen
  obMesh(){if(this.om)return this.om;const f=b=>{const m=new MB();b(m);return m.build();};return this.om={
    // blålys og striber på patruljevognen
    // sømmåtte og tog til politijagten
    soem:f(m=>{m.mat('#1b1d20',.9);m.box(0,.04,0,.9,.06,2.9);for(let i=0;i<8;i++){m.mat(i%2?'#f0c81e':'#22262c',.7);m.box(-.47,.07,-1.27+i*.363,.07,.09,.36);}m.mat('#d5dadc',.3,.7);for(let i=0;i<3;i++)for(let k=0;k<12;k++)m.lathe([-.25+i*.28,.06,-1.32+k*.24],[0,1,0],[[0,.035],[.13,0]],4);}),
    tog:f(m=>{const r=rng(12);const hjul=(z0,z1)=>{m.mat('#23262a',.7,.3);m.box(0,.75,(z0+z1)/2,2.3,.35,z1-z0);for(const z of[z0+1.8,z0+3.4,z1-3.4,z1-1.8])for(const s of[-1,1])m.cyl([s*.72-.06,.52,z],[1,0,0],.44,.12,12);};
      hjul(0,15);m.mat('#c23b2c',.45,.1);m.box(0,1.9,8.6,2.9,2,12.6);m.box(0,2.6,2.2,2.9,3.4,3.6);m.mat('#e8d9b0',.5);m.box(0,1.35,7.5,2.96,.3,15);m.mat('#2b2f34',.6);m.box(0,4.35,2.2,2.7,.18,3.8);m.box(0,3.0,9.4,2.1,.5,9);m.mat([1,.78,.42],.4,0,1.8);for(const s of[-1,1])m.box(s*1.46,3.35,2.2,.05,.8,2.2);m.mat([1,.9,.65],.4,0,6);for(const s of[-1,1])m.box(s*.9,1.7,-.02,.34,.34,.1);m.box(0,3.9,.38,.4,.3,.1);
      for(let i=0;i<8;i++){const a=16+i*14;hjul(a,a+13);const k=r();if(k<.7)for(const z of[a+3.3,a+9.7]){m.x=M4.trs([0,.95,z],Math.PI/2);Props.stak(m,0,0,0,pickR(CONT,r));m.x=null;}else{m.mat('#8d949a',.45,.4);m.lathe([0,2.35,a+.5],[0,0,1],[[0,0],[0,1.1],[.5,1.4],[11.5,1.4],[12,1.1],[12,0]],16);m.mat('#d8a12c',.6);m.lathe([0,2.35,a+6],[0,0,1],[[0,1.42],[.8,1.42]],16);}}}),
    arm:f(m=>{for(let i=0;i<7;i++){m.mat(i%2?'#f3ead2':'#d23a26',.7);m.box(0,0,.45+i*.8,.12,.16,.8);}m.mat('#3a3f44',.7);m.box(0,0,-.5,.3,.4,.9);m.mat([1,.12,.06],.5,0,4);m.box(0,.14,5.7,.16,.16,.16);}),
    bom:f(m=>{m.mat('#5a3b26',.8,-8);for(const s of[-1,1]){m.box(0,.19,s*1.12,.5,.10,.12);m.box(0,.2,s*1.12,.10,.42,.12);}for(let i=0;i<7;i++){m.mat(i%2?'#f3ead2':'#d23a26',.7);m.box(-.06,.31,-1.2+i*.4,.07,.22,.4);}for(const s of[-1,1]){m.mat([1,.55,.12],.5,0,4);m.box(-.04,.50,s*1.15,.14,.14,.14);}}),
    flaske:f(m=>{m.mat('#1f6fe0',.3,.4,.5);m.lathe([0,-.52,0],[0,1,0],[[0,0],[0,.22],[.05,.26],[.72,.26],[.88,.17],[.95,.09]],14);m.mat('#eef2f4',.5,0,.5);m.cyl([0,-.22,0],[0,1,0],.268,.26,14);m.mat('#c9d0d4',.3,.7);m.cyl([0,.42,0],[0,1,0],.08,.13,8);m.box(0,.58,0,.26,.07,.09);}),
    sedler:f(m=>{for(let k=0;k<3;k++){m.mat(k===1?'#4fb06a':'#3b9657',.7,0,.35);m.box((k-1)*.13,0,0,.11,.52,.98);}m.mat('#f3ead2',.6,0,.4);m.box(0,0,0,.41,.54,.22);m.mat('#d9f2dc',.6,0,.5);for(const s of[-1,1])m.box(s*.19,0,.33,.02,.24,.18),m.box(s*.19,0,-.33,.02,.24,.18);}),
    container:f(m=>{Props.container(m,0,.12,0,'#2c5f74');m.mat('#d8a12c',.7);for(let i=0;i<5;i++)m.box(-3.09,.45+i*.5,0,.05,.22,2.1);m.mat([1,.3,.12],.5,0,4);for(const s of[-1,1])m.box(-3.12,2.5,s*.95,.08,.16,.22);}),
    halm:f(m=>{m.mat('#d0a04a',.95,-8);for(const s of[-1,1])m.lathe([-1.1,.62,s*.62],[1,0,0],[[0,0],[0,.6],[2.2,.6],[2.2,0]],12);m.lathe([-1.1,1.55,0],[1,0,0],[[0,0],[0,.55],[2.2,.55],[2.2,0]],12);m.mat('#7d5a26',.9);for(const p of[[.62,-.62],[.62,.62],[1.55,0]])m.lathe([-1.12,p[0],p[1]],[1,0,0],[[0,.22],[.0,.12],[.01,.12]],10);m.mat('#d23a26',.7);m.box(-1.2,1.55,0,.05,.34,.34);}),
    kasser:f(m=>{Props.crate(m,0,0,-.62,1.1);Props.crate(m,.1,0,.55,1.0,'#8a6a45');Props.crate(m,0,1.08,-.1,.85,'#b8874a');m.x=M4.trs([-.6,0,0],Math.PI/2);for(const z of[-.62,.55]){m.mat('#4c331f',.8);m.box(z,.5,0,.9,.07,.04);}m.x=null;m.mat([1,.16,.06],.5,0,4);m.box(-.35,2.0,-.1,.16,.16,.16);})};},
  // blålys og striber, der passer til hver patruljevogns tag og bredde
  blink(k){const C=this.bk||(this.bk={});if(C[k])return C[k];const b=BODY[k],m=new MB(),d=b.cab[1]+.42;let y=b.rl[0][1];for(let i=0;i<b.rl.length-1;i++){const[p,q]=[b.rl[i],b.rl[i+1]];if(d>=p[0]&&d<=q[0])y=p[1]+(q[1]-p[1])*(d-p[0])/(q[0]-p[0]);}
    const x=b.L/2-d;y=y*(b.ph?b.ph[2]:1)+.02;m.mat('#20252b',.5);m.box(x,y+.02,0,.34,.08,1.16);const w=b.W/2+.028;for(const s of[-1,1]){m.mat([.12,.35,1],.4,0,2.2);m.box(x,y+.11,s*.36,.28,.14,.40);m.mat('#1c4fa8',.5);m.box(0,.70,s*w,b.wb-.75,.20,.03);m.mat('#f0d21e',.5);m.box(0,.56,s*w,b.wb-.75,.07,.03);}return C[k]={mesh:m.build(),x,y:y+.12};},
  road(r,W,H){const[w,h]=this.size(W,H),s=this.spr,S=r.S,me=r.s,mx0=r.kam??me.x,wet=r.o.wet?1:0,nat=r.o.night?1:0,lit=wet||nat,LD=LAND[S.d||0],E=nat?(wet?{...NITEW,city:LD.nat.city||0}:{...NITE,...LD.nat}):wet?SUNW:{...SUN,...LD.day},tall=W<H;s.n=0;
    if(this.rr!==r){if(this.rm){this.rm.ch.flat().forEach(m=>R.free(m));R.free(this.rm.far);R.free(this.rm.sea);}this.rm=this.roadMesh(S);this.rr=r;}
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,j=calm?0:r.shake*.35+(me.nosT>0?.03:0),items=[];
    // 2.5D: lang linse højt bag bilen, som en modelbane. Er politiet tæt på, trækker kameraet op og tilbage, så de kan ses
    const cp=r.cop,near=cp&&cp.state===1&&me.x-cp.x<32||r.kam!=null||r.cops?.some(c=>c.state===3&&c.fall<1.1&&me.x-c.x<30)?1:0;r.cq=(r.cq??0)+(near-(r.cq??0))*.05;const q=r.cq,mx=(a,b)=>a+(b-a)*q;
    r.vz=(r.vz??0)+(me.v+(me.nosT>0?14:0)-(r.vz??0))*.04;const D=mx(24,29)+r.vz*.03,fo=(tall?.92:.45)+(calm?0:r.vz*.0007)+q*.05,ky=yAt(S,mx0),hy=r.kam!=null?0:Math.max(0,me.y-ky);const kl=Math.min(me.lat,5)*(tall?.62:.5)+clamp(me.lat-5,0,4.6)*(tall?1.2:1.33)+Math.max(0,me.lat-9.6)*(tall?.9:1.05);r.cl=r.cl==null?me.lat:r.cl+(kl-r.cl)*.12;
    const e0=this.at(S,mx0-D,r.cl),t0=this.at(S,mx0+18,r.cl*.9),e=[e0.p[0],Math.max(e0.p[1]+6,ky+mx(7.9,11.6))+hy*.2+rnd(-j,j),e0.p[2]+rnd(-j,j)],fl=Math.hypot(t0.p[0]-e[0],t0.p[2]-e[2]),t=[t0.p[0],e[1]-fl*Math.tan(mx(tall?.20:.17,tall?.27:.245))+clamp((yAt(S,mx0+45)-ky)*.35,-1.5,1.5),t0.p[2]],cam={e,t,fov:fo,d:Math.hypot(fl,e[1]-t[1]),near:10.5,ox:0,oy:0,roll:calm?0:-(t0.h-e0.h)*.07};s.cam(e,t);
    const c0=Math.floor((mx0/5+32)/this.CH),n=this.rm.ch.length;for(let i=Math.max(0,c0-1);i<=Math.min(n-1,c0+9);i++){const[g,m]=this.rm.ch[i];items.push({mesh:g,m:ID},{mesh:m,m:ID,cast:i<=c0+1&&!(nat&&S.d>3)});}
    items.push({mesh:this.rm.far,m:ID},{mesh:this.rm.sea,m:M4.trs([e[0],0,e[2]]),ground:1});
    const L=[],n0=Math.floor(mx0/35);for(let q=n0-1;q<n0+9;q++){if(q<-4)continue;const la=lampsAt(S,Math.max(q*7,-30)),town=la.z.length>1,hi=la.tall?town?1.1:1.5:1;if(S.rail&&Math.abs(q*35+2.5-S.rail)<10)continue;for(const z of la.z){const p=this.at(S,q*35,vrid(S,q*35,z)).p;p[1]+=la.h;s.glow(p,nat?2.2:wet?1.8:1.1,nat?[.46,.25,.08]:[.36,.19,.06]);if(nat){s.glow(p,.5,[1.5,.85,.32]);
        // de nærmeste lygter lyser rigtigt, resten får en lysplet på vejen
        if(q>=n0&&q<n0+(town?3:5))L.push({p:[p[0],p[1]-.2,p[2]],c:V3.mul(town?[3.6,2.1,.95]:[4.2,2.5,1.15],hi),r:21*Math.sqrt(hi)});else if(q>n0){const g=this.at(S,q*35,z*.62);s.flat([g.p[0],g.p[1]+.06,g.p[2]],[Math.cos(g.h),0,Math.sin(g.h)],[-Math.sin(g.h),0,Math.cos(g.h)],8,5,[.15,.085,.03],0);}}
      else if(q>=n0&&q<n0+3)L.push({p:[p[0],p[1]-.3,p[2]],c:[3.2,1.8,.7],r:14});}}
    // lys på bilerne rykkes lidt mod kameraet, så det ligger oven på billedet af bilen
    const pull=(p,z=3.2)=>{const d=V3.sub(e,p),l=Math.hypot(...d),k=Math.min(z,l*.6)/l;return[V3.add(p,V3.mul(d,k)),1-k];},gl=(p,z,c,a)=>{const[q,k]=pull(p);s.glow(q,z*k,c,a);};
    const sp=[],dz=x=>x-(mx0-D),see=x=>dz(x)>12&&dz(x)<480,cars=[];
    // tegnede biler er kort: de vender altid den tegnede side, der ligger nærmest, lige mod kameraet. Hældning og spin sker i skærmens plan
    const kort=(car,f,o)=>{const P=Math.PI,hd=f.h+(o.yaw||0)+(o.rev?P:0),K=TEGN.klar[car.model];if(!K)return null;const vy=Math.atan2(f.p[2]-e[2],f.p[0]-e[0]);let d=hd-vy;d-=Math.round(d/(2*P))*2*P;
      const v=Math.abs(d)<P/4?0:Math.abs(d)>P*.75?(K.f?P:null):d>0?P/2:-P/2;if(v==null)return null;const t=o.tilt||0;return{yaw:vy+v,slope:v===0||v===P?0:(v>0?-t:t),roll:v===0?t:v===P?-t:0};};
    const put=(car,x,lat,o={})=>{const f=this.at(S,x,lat),air=Math.max(0,(o.y??f.p[1])-f.p[1]),C=kort(car,f,o),Q=CAR.push(items,car,[f.p[0],f.p[1]+air,f.p[2]],C?C.yaw:f.h+(o.yaw||0)+(o.rev?Math.PI:0),C?{slope:C.slope,roll:C.roll,rot:x/.32,head:lit?3:1.2,tail:o.brake?6:nat?2.4:1.4,kort:1}:{slope:o.rev?-f.s:(o.pitch??f.s),rot:x/.32,head:lit?3:1.2,tail:o.brake?6:nat?2.4:1.4,squat:o.squat,roll:o.roll,steer:o.steer}),G=M4.trs(f.p,f.h,f.s),b=BODY[car.model];
      if(o.gh){const q=items[items.length-1];q.gh=o.gh;q.cast=false;return f;}
      s.flat([f.p[0],f.p[1]+.05,f.p[2]],[G[0],G[1],G[2]],[G[8],G[9],G[10]],Q.mesh.L*.60/(1+air*.3),Q.mesh.W*.74/(1+air*.3),[0,0,0],.62/(1+air*.9));
      const far=dz(x);if(far<170){const[q0,q1,q2]=o.rev?Q.mesh.lamps:Q.tails,bz=Math.max(.42,Math.abs(q2));for(const z of[-bz,bz]){const p=M4.point(Q.M,[q0,q1,z]);if(o.rev){gl(p,nat?.34:.22,nat?[1.7,1.5,1.1]:[1.0,.86,.6]);gl(p,nat?1.5:.6,nat?[.34,.29,.20]:wet?[.4,.33,.2]:[.16,.13,.08]);}else{const k=o.brake?1:0;gl(p,.15+k*.07,[(.30+k*1.5)*(lit?1.6:1),.02,.012]);if(k||lit)gl(p,.5,[.16+k*.2,.010,.006]);}}}
      if(o.cop)items[items.length-1].car.push({mesh:this.blink(car.model).mesh,m:Q.M});
      if(o.nos)this.nitro(car,Q.M,gl);if(o.spot)sp.push(nat?this.beam(Q.M,Q.mesh,o.spot):this.spot(Q.M,Q.mesh,o.spot));f.M=Q.M;return f;};
    const lean=c=>clamp(c.lv/15,-1,1);
    put(r.o.me,me.x,me.lat,{y:me.y,pitch:me.pitch,yaw:lean(me)*.17,roll:lean(me)*.05,tilt:lean(me)*.07,steer:lean(me)*.3,squat:me.air?0:r.braking?-.03:.012,brake:r.braking,nos:me.nosT>0,spot:nat?2.3:wet?1.3:.2});
    if(see(r.r.x))put(r.o.rival.car,r.r.x,r.r.lat,{y:r.r.y,pitch:r.r.pitch,yaw:lean(r.r)*.17,roll:lean(r.r)*.05,tilt:lean(r.r)*.07,nos:r.r.nosT>0,spot:nat?1.9:wet?1:.1,brake:r.r.brk});
    // spøgelsesbilen bliver svagere, når du kører inde i den eller lige bag den
    if(r.gh&&see(r.gh.x)&&r.gh.ude<1){const g=r.gh,n=1-clamp((Math.abs(g.x-me.x)-2)/9,0,1),i=n*clamp(1.6-Math.abs(g.lat-me.lat)/2.2,0,1);put(g.car,g.x,g.lat,{y:yAt(S,g.x)+g.h,yaw:lean(g)*.17,roll:lean(g)*.05,tilt:lean(g)*.07,gh:(.62-.40*i)*(1-g.ude)});}
    // patruljevogne: i jagten følger de løbets politibil, ellers er det en Volvo
    const pv={model:r.cops?r.o.rival.car.model:'v240',up:r.cops?r.o.rival.car.up:{},bodyc:100,plain:1,paint:'#e6e7e2'},patr=(car,x,lat,o,ph=0)=>{const on=Math.floor(r.t*7+ph)%2,f=put(car,x,lat,{cop:1,...o}),B=this.blink(car.model);for(const q of[-.36,.36]){const a=(q>0)===!!on,b=M4.point(f.M,[B.x,B.y,q]),k=1+Math.min(1.6,Math.max(0,dz(x)-40)/110);gl(b,(a?1.0:.3)*k,a?[.35,.8,2.8]:[.1,.2,.6]);if(nat&&a)gl(b,3.2*k,[.03,.09,.34]);}};
    const P=(r.cops||[r.cop]).filter(p=>p&&(p.state===1||p.state===3)).sort((a,b)=>b.x-a.x);let bl=0;
    for(const c of P){const ude=c.state===3,on=Math.floor(r.t*7+(c.ph??=P.length>1?Math.random()*2:0))%2;if(see(c.x))patr(pv,c.x,c.lat,{y:c.y,pitch:c.pitch,yaw:ude?c.side*2.7*(1-Math.exp(-c.fall*2.2)):lean(c)*.17,roll:lean(c)*.05,tilt:ude?c.side*.5*(1-Math.exp(-c.fall*2.2)):lean(c)*.07,steer:lean(c)*.3,spot:ude||sp.length>2?0:nat?2:.6,brake:c.brk},c.ph);
      // om natten fejer det blå lys hen over vejen og husene, også før man ser vognen
      if(!ude&&bl<2&&me.x-c.x<60){bl++;const p=this.at(S,c.x,c.lat),a=r.t*7.5+c.ph*3,n=nat?V3.add(p.p,[Math.cos(a)*5,3.2,Math.sin(a)*5]):[p.p[0],p.p[1]+2.4,p.p[2]];L.unshift({p:n,c:nat?(P.length>1?[.25,.75,3.9]:[.35,1.05,5.4]):on?[.4,1.1,6]:[.8,1.4,5],r:nat?42:26});}}
    for(const q of r.tr)if(q.on&&see(q.x)&&items.filter(i=>i.car).length<11)put(q.car,q.x,q.lat,{rev:q.v0<0,yaw:q.hit?q.side*Math.min(1.1,q.fall*2.4):0,tilt:q.hit?q.side*Math.min(.45,q.fall*1.4):0,spot:lit&&q.v0<0&&sp.length<4?(nat?1.6:1):0,brake:q.hit||Math.abs(q.v)<Math.abs(q.v0)-2});
    const O=this.obMesh();for(const q of r.ob){if(!see(q.x)&&!(q.hit&&dz(q.x)>11))continue;if(q.type==='spaer'){if(dz(q.x)<330)patr({...pv},q.x+(q.hit?q.kick*.5*(1-Math.exp(-q.fall*2)):0),q.lat+(q.hit?q.side*2.6*(1-Math.exp(-q.fall*3)):0),{yaw:q.yaw+(q.hit?q.side*2.4*(1-Math.exp(-q.fall*2.5)):0)},q.lat);continue;}if(q.hit&&q.fall>1.4)continue;const f=this.at(S,q.x,q.lat);let M;if(q.hit){const k=q.fall,u=q.type==='container'?.25:1,g=this.at(S,q.x+q.kick*.8*k*u,q.lat+q.side*k*6*u);M=M4.mul(M4.trs([g.p[0],g.p[1]+Math.max(0,5.5*k-7*k*k)*u,g.p[2]],g.h+k*3*q.side*u),M4.trs([0,0,0],0,-k*5*u,k*3*u));}else M=M4.trs(f.p,f.h,f.s);items.push({mesh:O[q.type],m:M,cast:dz(q.x)<60});if(nat&&!q.hit){ // advarselslygter: gule, når man kan hoppe over, røde, når man skal uden om
        const c=q.lav?[1.5,.80,.10]:[1.7,.16,.06],k=1+Math.min(2.2,dz(q.x)/110);for(const z of[-1.1,1.1]){const p=M4.point(M,[-q.hl-.1,q.top+.14,z]);gl(p,.16*k,c);gl(p,.50*k,V3.mul(c,.20));}}
      if(!q.hit)s.flat([f.p[0],f.p[1]+.05,f.p[2]],[M[0],M[1],M[2]],[M[8],M[9],M[10]],q.hl*1.25,1.7,[0,0,0],.5);}
    // ting på vejen: de svæver, drejer langsomt og flyver op, når de bliver taget
    for(const q of r.ting||[]){const u=q.tag==null?0:(r.t-q.tag)/.45;if(u>=1||q.riv||!see(q.x)&&u===0)continue;const f=this.at(S,q.tag!=null?me.x+1:q.x,q.lat),n=q.type==='nitro',p=[f.p[0],f.p[1]+(q.h?1.75:.95)+(calm?0:Math.sin(r.t*3+q.x)*.07)+u*2.6,f.p[2]],c=n?[.10,.42,1.5]:[.12,1.0,.30],k=1+Math.min(1.6,Math.max(0,dz(q.x)-40)/120);
      items.push({mesh:O[n?'flaske':'sedler'],m:M4.trs(p,f.h+(calm?.5:r.t*2.2+q.x),0,0,(1-u*.6)*1.15),cast:dz(q.x)<60});gl(p,(nat?1.25:.95)*k*(1+u),V3.mul(c,(nat?.34:.26)*(1-u)));if(!u)s.flat([f.p[0],f.p[1]+.06,f.p[2]],[Math.cos(f.h),0,Math.sin(f.h)],[-Math.sin(f.h),0,Math.cos(f.h)],1.5,1.2,V3.mul(c,nat?.22:.12),0);}
    // røg, flammer, advarselslys og fyrets stråle i landskabet
    for(const q of this.rm.fx){const d=dz(q.x);if(d<14||d>420)continue;const p=this.at(S,q.x,vrid(S,q.x,q.z)).p;p[1]=q.y;
this.fxAt(q,p,r.t,d,nat);}
    // støv ved landing og bremserøg
    r.sm=r.sm||[];const puff=(x,l,a)=>{const p=this.at(S,x,l).p;p[1]+=.15;r.sm.push({p,l:a});};if(r.dust){for(let i=0;i<12;i++)puff(me.x+rnd(-2,0),me.lat+rnd(-1.1,1.1),.9);r.dust=0;}if(r.braking&&me.v>12)for(const q of[-.8,.8])puff(me.x+TEGN.punkt(r.o.me.model).hjul[0],me.lat+q,.5);for(const q of r.sm){q.l-=.03;q.p[1]+=.014;const a=Math.max(0,q.l)*.14;gl(q.p,.35+(1-q.l)*1.0,[a*.6,a*.58,a*.54],a);}r.sm=r.sm.filter(q=>q.l>0);
    if(S.rail&&dz(S.rail)<420)this.tog(r,items,gl,L,nat);
    if(me.nosT>0){const p=this.at(S,me.x-2.8,me.lat).p;L.unshift({p:[p[0],p[1]+.6,p[2]],c:[.5,1.2,3.4],r:9});}
    // kølvand: luften fra bilen foran stryger tæt forbi
    if(me.sug>.08){const q=rng(9),k=me.sug*(calm?.5:1);for(let i=0;i<18;i++){const u=((q()*16-(calm?0:r.t*me.v*(.45+q()*.2)))%16+16)%16,z=me.lat+(q()<.5?-1:1)*(.95+q()*.55),h=.25+q()*1.25,a=this.at(S,me.x-4+u,z).p,b=this.at(S,me.x-2.2+u,z).p,f=k*Math.sin(Math.PI*u/16);a[1]+=h;b[1]+=h;s.line(a,b,.022,[.20*f,.27*f,.34*f]);}}
    // fartstriber langs kanten
    if(!calm&&r.vz>38){const k=Math.min(1,(r.vz-38)/34),q=rng(5);for(let i=0;i<26;i++){const u=((q()*70-r.t*me.v*(.9+q()*.2))%70+70)%70,sd=q()<.5?-1:1,z=sd*(5.6+q()*5),y0=.5+q()*4.5,a=this.at(S,me.x-4+u,z).p,b=this.at(S,me.x-2+u+me.v*.045,z).p;a[1]+=y0;b[1]+=y0;s.line(a,b,.012+u*.0004,[.10*k,.095*k,.08*k]);}}
    if(wet){const c=Math.cos(e0.h),q=Math.sin(e0.h);this.rain(s,cam,me.v,r.t,[c,0,q]);}
    const fp=this.at(S,mx0+13,0).p;R.render('main',w,h,{cam,items,E:{...E,fogD:nat?E.fogD:wet?.0050:LD.day.fogD||.0022},wet,lights:L,spots:sp,sprites:s,focus:[fp[0],fp[1],fp[2]],shR:30,chase:1,dof:[D+14,24,62,.0095]});},
};
