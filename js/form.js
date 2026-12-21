// Tegnede 3D-biler. Formen skæres ud af omridsene i tegningerne: siden giver profilen, bagfra og forfra giver bredden i hver højde.
// Derefter males tegningerne på som lysbilleder: siderne fra siden, hækken bagfra og fronten forfra. Taget og hjelmen får lakken.
// Hjulene er rigtige hjul med tegningens fælge, så de kan dreje rundt. Mål i meter, x frem fra bilens midte, z ud til siden
const FORM={
 // omridset i et billede: for hver søjle eller række, hvor billedet er dækket
 maske(img){const c=document.createElement('canvas'),w=c.width=img.naturalWidth||img.width,h=c.height=img.naturalHeight||img.height,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,w,h).data,a=new Uint8Array(w*h);for(let i=0;i<w*h;i++)a[i]=d[i*4+3]>110;return{w,h,a,d};},
 // er tegningen lak her? Pink og dækket
 erLak(M,[u,v]){const x=clamp(Math.round(u*(M.w-1)),0,M.w-1),y=clamp(Math.round(v*(M.h-1)),0,M.h-1),i=(y*M.w+x)*4,d=M.d;return d[i+3]<128||Math.min(d[i],d[i+2])-d[i+1]>40;},
 // lakken: det mest pink område midt på døren
 lak(M,T){const[x0,y0,x1,y1]=T.r,px=x=>Math.round((x-x0)/(x1-x0)*(M.w-1)),py=y=>Math.round((1-(y-y0)/(y1-y0))*(M.h-1)),[hb,hf,hy,R]=T.h;let best=null,bs=-1;
  for(let x=hb+R*1.3;x<hf-R*1.3;x+=.04)for(let y=hy+R*.6;y<hy+R*2.2;y+=.03){const i=(py(y)*M.w+px(x))*4,r=M.d[i],g=M.d[i+1],b=M.d[i+2],s=Math.min(r,b)-g;if(M.d[i+3]>250&&s>bs){bs=s;best=[(px(x)+.5)/M.w,(py(y)+.5)/M.h];}}return best||[.5,.5];},
 // mangler en bil sin tegning forfra, laves den af tegningen bagfra: baglygterne bliver til forlygter
 forfra(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);const D=x.getImageData(0,0,c.width,c.height),d=D.data;
  for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(d[i+3]>40&&r>110&&r-g>60&&r-b>50&&b<g+45){const l=Math.min(255,(r+g+b)/3*1.6+70);d[i]=l*.93;d[i+1]=l*.96;d[i+2]=l;}}
  x.putImageData(D,0,0);return c;},
 byg(k,img){const T=TEGNING[k],b=BODY[k],S=T.s,[hb,hf,hy,R]=S.h,ms=this.maske(img.s),mr=this.maske(img.r),mf=img.f&&this.maske(img.f);
  // siden: top og bund for hver 2 cm. Tynde ting som antenner fjernes
  const[x0,y0,x1,y1]=S.r,N=Math.ceil((x1-x0)/.02),top=new Float32Array(N+1),bun=new Float32Array(N+1);
  // en hækvinge står adskilt fra bilen med luft under: den bygges for sig
  const vinge=new Array(N+1).fill(null),Y=r=>y1-(r/(ms.h-1))*(y1-y0),gab=Math.ceil(.025/(y1-y0)*(ms.h-1));
  for(let i=0;i<=N;i++){const x=x0+i*.02,c=Math.min(ms.w-1,Math.round((x-x0)/(x1-x0)*(ms.w-1)));let t=-1,u=-1;for(let r=0;r<ms.h;r++)if(ms.a[r*ms.w+c]){t=r;break;}for(let r=ms.h-1;r>=0;r--)if(ms.a[r*ms.w+c]){u=r;break;}
   if(t>=0){let r=u;while(r>t&&ms.a[(r-1)*ms.w+c])r--;let g=r-1;while(g>t&&!ms.a[g*ms.w+c])g--;if(r>t&&r-g>gab&&x<x0+(x1-x0)*.45){vinge[i]=[Y(g),Y(t)];t=r;}}
   top[i]=t<0?0:Y(t);bun[i]=u<0?0:Y(u);}
  const aab=(a,k)=>a.map((_,i)=>{let l=-9,r=-9;for(let j=Math.max(0,i-k);j<=i;j++)l=Math.max(l,a[j]);for(let j=i;j<=Math.min(a.length-1,i+k);j++)r=Math.max(r,a[j]);return Math.min(l,r);});
  const tp=aab(Array.from(top),2),yt=x=>{const q=clamp((x-x0)/.02,0,N),i=Math.min(N-1,Math.floor(q)),f=q-i;return tp[i]+(tp[i+1]-tp[i])*f;},hoj=Math.max(...tp);
  // bunden: hjulene skæres væk, så bilen hviler på de rigtige hjul
  const yb=x=>{const q=clamp(Math.round((x-x0)/.02),0,N);let y=bun[q];for(const h of[hb,hf]){const d=Math.abs(x-h);if(d<R*1.02)y=Math.max(y,hy+Math.sqrt(R*R*1.04-d*d));else if(d<R*1.25)y=Math.max(y,Math.min(bun[q]+.0,hy+R*.2));}return y;};
  // bredden i hver højde, bagfra og forfra. Spejle og antenner skæres af ved bilens bredde
  const bredde=(M,Q)=>{const[a0,b0,a1,b1]=Q.r,ky=hoj/b1,n=80,ud=new Float32Array(n+1);for(let j=0;j<=n;j++){const y=hoj*j/n,r=Math.round((1-(y/ky-b0)/(b1-b0))*(M.h-1));if(r<0||r>=M.h)continue;let l=M.w,h=-1;for(let c=0;c<M.w;c++)if(M.a[r*M.w+c]){l=Math.min(l,c);h=c;}if(h<0)continue;const z=c=>a0+c/(M.w-1)*(a1-a0);ud[j]=Math.min(b.W/2,(z(h)-z(l))/2);}
    for(let j=n-1;j>=0;j--)if(!ud[j])ud[j]=ud[j+1];return{ky,w:y=>{const q=clamp(y/hoj*n,0,n),i=Math.min(n-1,Math.floor(q)),f=q-i;return ud[i]+(ud[i+1]-ud[i])*f;}};};
  const BR=bredde(mr,T.r),BF=mf?bredde(mf,T.f||T.r):BR,L=x1-x0,xa=x0+.01,xb=x1-.01;
  const W=(x,y)=>{const t=clamp((x-(x0+L*.42))/(L*.25),0,1),w=BR.w(y)*(1-t)+BF.w(y)*t,e=Math.min(x-xa,xb-x),u=clamp(1-e/.22,0,1);return Math.max(.01,w*(.82+.18*Math.sqrt(1-u*u)));};
  // ringe langs bilen: op ad højre side, hen over toppen, ned ad venstre side og under bunden
  // højderne er de samme i alle ringe, så skuldre og ruder ligger vandret langs bilen
  const dy=.035,J=Math.ceil(hoj/dy)+1,Mt=8,ring=x=>{const a=yb(x),c=Math.max(a+.01,yt(x)),Y=j=>clamp(j*dy,a,c),P=[];for(let j=0;j<=J;j++){const y=Y(j);P.push([x,y,W(x,y)]);}const wt=W(x,c);for(let j=1;j<Mt;j++)P.push([x,c,wt-2*wt*j/Mt]);for(let j=J;j>=0;j--){const y=Y(j);P.push([x,y,-W(x,y)]);}const wb=W(x,a);for(let j=1;j<Mt;j++)P.push([x,a,-wb+2*wb*j/Mt]);return P;};
  const xs=[];for(let x=xa;x<xb;x+=.045)xs.push(x);xs.push(xb);const ringe=xs.map(ring);
  // trekanterne fordeles efter, hvilken tegning der ser lige på dem
  const G={s:new MB(),r:new MB(),f:new MB(),m:new MB()},lak=this.lak(ms,S),us=(x,y)=>[(x-x0)/(x1-x0),1-(y-y0)/(y1-y0)],
   ur=(z,y)=>{const[a0,b0,a1,b1]=T.r.r;return[(z-a0)/(a1-a0),1-(y/BR.ky-b0)/(b1-b0)];},uf=(z,y)=>{const[a0,b0,a1,b1]=(T.f||T.r).r;return[(-z-a0)/(a1-a0),1-(y/BF.ky-b0)/(b1-b0)];};
  const tri=(A,B,C)=>{const n=V3.cross(V3.sub(B,A),V3.sub(C,A)),l=Math.hypot(...n);if(l<1e-9)return;n[0]/=l;n[1]/=l;n[2]/=l;let g,uv;
   const P=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3,(A[2]+B[2]+C[2])/3],sv=Math.abs(n[2]),rv=-n[0]*1.3,fv=mf?n[0]*1.3:-9,tv=n[1]*1.5;
   if(n[1]<-.55){g=G.m;uv=()=>[.02,.02,.022];}
   else if(tv>sv&&tv>rv&&tv>fv){ // oversiden: lak, men ruder og lygter fra tegningen bagfra eller forfra, når de ses der
    const q=n[0]<-.22?[G.r,mr,p=>ur(p[2],p[1]),1]:n[0]>.22&&mf?[G.f,mf,p=>uf(p[2],p[1]),0]:null;if(q&&!this.erLak(q[1],q[2](P))){g=q[0];uv=p=>[...q[2](p),q[3]];}else{g=G.s;uv=()=>[lak[0],lak[1],0];}}
   else if(sv>=rv&&sv>=fv){g=G.s;uv=p=>[...us(p[0],p[1]),1];}else if(rv>=fv){g=G.r;uv=p=>[...ur(p[2],p[1]),1];}else{g=G.f;uv=p=>[...uf(p[2],p[1]),0];}
   const m=g===G.m?[.9,0,0]:[.1,5,0];for(const p of[A,B,C])g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],...uv(p),...m);};
  for(let i=0;i<ringe.length-1;i++){const a=ringe[i],c=ringe[i+1],n=a.length;for(let j=0;j<n;j++){const j2=(j+1)%n;tri(a[j],c[j2],a[j2]);tri(a[j],c[j],c[j2]);}}
  for(const[P,s]of[[ringe[0],-1],[ringe.at(-1),1]]){const m=P.reduce((q,p)=>V3.add(q,p),[0,0,0]).map(v=>v/P.length);for(let j=0;j<P.length;j++){const j2=(j+1)%P.length;s>0?tri(m,P[j2],P[j]):tri(m,P[j],P[j2]);}}
  // vingen: en plade fra søjle til søjle, lige så bred som den er bagfra
  for(let i=0;i<N;i++){const p=vinge[i],q=vinge[i+1];if(!p||!q)continue;const xa2=x0+i*.02,xb2=xa2+.02,w=Math.min(b.W/2,BR.w((p[0]+p[1])/2))*.97,P=(x,y,z)=>[x,y,z];
   const A=[xa2,p[0]],B=[xa2,p[1]],C=[xb2,q[1]],D=[xb2,q[0]];
   const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
   quad(P(B[0],B[1],w),P(C[0],C[1],w),P(C[0],C[1],-w),P(B[0],B[1],-w));quad(P(A[0],A[1],-w),P(D[0],D[1],-w),P(D[0],D[1],w),P(A[0],A[1],w));
   for(const z of[w,-w]){const o=z>0?[A,D,C,B]:[A,B,C,D];quad(...o.map(([x,y])=>P(x,y,z)));}
   if(!vinge[i-1])quad(P(A[0],A[1],w),P(B[0],B[1],w),P(B[0],B[1],-w),P(A[0],A[1],-w));if(!vinge[i+2])quad(P(D[0],D[1],-w),P(C[0],C[1],-w),P(C[0],C[1],w),P(D[0],D[1],w));}
  const net={};for(const v in G)if(G[v].v.length)net[v]=G[v].smooth(38).build();
  // hjulene: fælgen fra tegningen på ydersiden, mørkt dæk rundt om
  const hjul=[hb,hf].map(h=>{const zw=Math.min(b.W/2,BR.w(hy))+.005,m=new MB(),n=28,u=x=>(x-x0)/(x1-x0),t=y=>1-(y-y0)/(y1-y0),q=R*.995;
   for(let i=0;i<n;i++){const a0=i/n*6.28319,a1=(i+1)/n*6.28319,P=a=>[Math.cos(a)*q,Math.sin(a)*q];const[A,B]=[P(a0),P(a1)];for(const[x,y]of[[0,0],A,B])m.v.push(x,y,0,0,0,1,u(h+x),t(hy+y),0,.9,5,0);
    m.mat('#141516',.85);const w=.21;m.quad([A[0],A[1],0],[A[0],A[1],-w],[B[0],B[1],-w],[B[0],B[1],0]);}
   return{m:m.smooth(30).build(),p:[h,hy,zw]};});
  return{...net,hjul};},
 // tegnes i bilens celle. Hver del har sin egen tegning
 dele(a,K){const F=K.form||=this.byg(a.k,K.I),it={paint:a.paint,tail:a.tail,head:a.head,dirt:a.dirt},d=[];for(const[v,x]of[['s',K.s.x],['r',K.r.x],['f',K.f?.x],['m',null]])if(F[v])d.push({...it,mesh:F[v],m:a.m,tex:x});
  const c=a.D>3?[.95,.60,.17]:a.D>1?[1.25,1.2,1.1]:[.68,.69,.71];for(const h of F.hjul)for(const s of[1,-1])d.push({...it,paint:c,mesh:h.m,tex:K.s.x,m:M4.mul(a.m,M4.mul(new Float32Array([1,0,0,0,0,1,0,0,0,0,s,0,0,0,0,1]),M4.trs(h.p,0,-a.rot,0)))});return{d3:1,dele:d};}
};
