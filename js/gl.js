// Lille WebGL2-motor: lak, skygger, spejlinger, lyskegler, glød. Ingen eksterne biblioteker.
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l];},mix:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)};
const M4={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;},
  basis:(x,y,z,p)=>new Float32Array([...x,0,...y,0,...z,0,...p,1]),
  // placering: position, retning om y, hældning frem, krængning, skala
  trs(p,yaw=0,pitch=0,roll=0,s=1){const cy=Math.cos(yaw),sy=Math.sin(yaw);let f=[cy,0,sy],r=[-sy,0,cy],u=[0,1,0];
    if(pitch){const c=Math.cos(pitch),q=Math.sin(pitch);[f,u]=[V3.add(V3.mul(f,c),V3.mul(u,q)),V3.add(V3.mul(u,c),V3.mul(f,-q))];}
    if(roll){const c=Math.cos(roll),q=Math.sin(roll);[u,r]=[V3.add(V3.mul(u,c),V3.mul(r,q)),V3.add(V3.mul(r,c),V3.mul(u,-q))];}
    return M4.basis(V3.mul(f,s),V3.mul(u,s),V3.mul(r,s),p);},
  ortho(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);},
  iso(h,a,n,f,ox,oy){return new Float32Array([1/(h*a),0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,-ox,-oy,-(f+n)/(f-n),1]);},
  persp(t,a,n,f,ox,oy){return new Float32Array([1/(t*a),0,0,0,0,1/t,0,0,ox,oy,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]);},
  view(e,r,u,f){return new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-V3.dot(r,e),-V3.dot(u,e),V3.dot(f,e),1]);},
  point:(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]),
};
const lin=h=>{if(Array.isArray(h))return h;const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255].map(c=>Math.pow(c/255,2.2));};
// Materialetyper i "coat": 0 mat, 0-1 blank, 2 lak, 3 glas, 4 krom, -1 asfalt, -2 hav, -3 poleret gulv, -4 terræn. em: -1 baglygte, -2 forlygte
class MB{
  constructor(){this.v=[];this.x=null;this.mat('#888888');}
  mat(c,rough=.8,coat=0,em=0){this.c=lin(c);this.m=[rough,coat,em];return this;}
  tri(a,b,c){if(this.x){a=M4.point(this.x,a);b=M4.point(this.x,b);c=M4.point(this.x,c);}const n=V3.cross(V3.sub(b,a),V3.sub(c,a)),l=Math.hypot(...n);if(l<1e-9)return;n[0]/=l;n[1]/=l;n[2]/=l;for(const p of[a,b,c])this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],this.c[0],this.c[1],this.c[2],this.m[0],this.m[1],this.m[2]);}
  quad(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d);}
  box(x,y,z,sx,sy,sz){const p=(i,j,k)=>[x+i*sx/2,y+j*sy/2,z+k*sz/2],q=(a,b,c,d)=>this.quad(p(...a),p(...b),p(...c),p(...d));
    q([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);q([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);q([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);q([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]);q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);q([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);}
  // omdrejningslegeme langs retningen d: prof = [[afstand, radius], ...]
  lathe(o,d,prof,n=12){d=V3.norm(d);const a=V3.norm(V3.cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),b=V3.cross(d,a);const P=(i,k)=>{const t=k/n*Math.PI*2,[h,r]=prof[i];return V3.add(V3.add(o,V3.mul(d,h)),V3.add(V3.mul(a,Math.cos(t)*r),V3.mul(b,Math.sin(t)*r)));};
    for(let i=0;i<prof.length-1;i++)for(let k=0;k<n;k++)this.quad(P(i,k),P(i,k+1),P(i+1,k+1),P(i+1,k));}
  cyl(o,d,r,h,n=12,r2=r){this.lathe(o,d,[[0,0],[0,r],[h,r2],[h,0]],n);}
  smooth(deg=40){const v=this.v,map=new Map(),co=Math.cos(deg*Math.PI/180),key=i=>Math.round(v[i]*2000)+','+Math.round(v[i+1]*2000)+','+Math.round(v[i+2]*2000);
    for(let i=0;i<v.length;i+=12){const k=key(i);let l=map.get(k);if(!l)map.set(k,l=[]);l.push(i);}
    const out=v.slice();for(const l of map.values())for(const i of l){let x=0,y=0,z=0;for(const j of l)if(v[i+3]*v[j+3]+v[i+4]*v[j+4]+v[i+5]*v[j+5]>co){x+=v[j+3];y+=v[j+4];z+=v[j+5];}const q=Math.hypot(x,y,z)||1;out[i+3]=x/q;out[i+4]=y/q;out[i+5]=z/q;}
    this.v=out;return this;}
  build(){return R.mesh(this.v);}
}
const GLSL_COMMON=`#version 300 es
precision highp float;precision highp sampler2DShadow;
uniform vec3 uCam,uFwd;uniform float uPer,uCd;float camD(vec3 p){return uPer>.5?22.+max(0.,length(uCam-p)-uCd):22.;}
uniform vec3 uZen,uHor,uHaze,uFog;uniform float uTime,uStudio,uWet,uFogD,uYaw;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*9.1)*.08;}
vec3 sky(vec3 d){float y=max(d.y,0.);return mix(uHor,uZen,pow(min(y*1.6,1.),.55))+uHaze*exp(-y*9.);}
vec3 env(vec3 r,float ro){
  if(uStudio>.5){ // loftrør i garagen
    vec3 c=mix(vec3(.035,.04,.042),vec3(.09,.095,.095),smoothstep(-.2,.5,r.y));
    if(r.y>.02){vec2 p=r.xz/(r.y+.04)*2.6;float s=.08+ro*1.2;for(int i=-1;i<=1;i++){float z=p.y-float(i)*2.6;c+=vec3(1.,.93,.82)*4.5/(1.+ro*5.)*smoothstep(.34+s,.34-s*.4,abs(z))*smoothstep(4.2+s,4.2-s,abs(p.x));}}
    c+=vec3(.5,.24,.06)*smoothstep(.75,1.,-r.x)*exp(-abs(r.y)*3.);return c;}
  vec3 c=r.y>0.?sky(r):mix(sky(vec3(r.x,0,r.z)),vec3(.012,.014,.016),min(1.,-r.y*5.));
  float a=atan(r.z,r.x)*9.;c+=uHaze*1.8*(1.-ro)*smoothstep(.45,.9,vn(vec2(a,3.)))*exp(-abs(r.y-.06)*22.);return c;}
`;
const R={
  ok:false,scale:1,tg:{},
  init(cv){ const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return false;this.gl=gl;this.cv=cv;
    this.hdr=!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
    const VS=`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec3 aM;`;
    this.pMain=this.prog(`#version 300 es
precision highp float;${VS}uniform mat4 uVP,uM,uSM;out vec3 vP,vN,vC,vM,vL;out vec4 vS;uniform float uT2;void main(){vec4 p=uM*vec4(aP,1.);if(aM.y<-8.5&&aM.y>-9.5)p.x+=sin(uT2*1.7+p.x*.45+p.z)*(aM.x-1.);vP=p.xyz;vL=aP;vN=mat3(uM)*aN;vC=aC;vM=aM;vS=uSM*p;gl_Position=uVP*p;}`,
    GLSL_COMMON+`in vec3 vP,vN,vC,vM,vL;in vec4 vS;out vec4 o;
#define DI min(uDirt,1.)
uniform vec3 uPaint,uKeyD,uKeyC,uAmb;uniform float uTail,uHead,uDirt,uFlip,uRefl;uniform vec2 uRes;uniform sampler2DShadow uSh;uniform sampler2D uRf;
uniform float uCar,uCel,uD3;uniform sampler2D uAt,uArt;uniform int uNL,uNS;uniform vec4 uLP[10];uniform vec3 uLC[10];uniform vec4 uSP[4];uniform vec3 uSD[4],uSC[4];

// cel-shading på bilerne: lyset deles i faste trin, så det ligner tegnefilm. n = trin pr. fordobling af lyset
vec3 cel(vec3 c,float n){float l=dot(c,vec3(.3,.59,.11))+1e-4,x=log2(l)*n,w=clamp(fwidth(x)*1.3,.03,.6);return c*exp2((floor(x)+smoothstep(1.-w,1.,fract(x))+.45)/n)/l;}
float hard(float x,float t){float w=clamp(fwidth(x),.004,.3);return smoothstep(t-w,t+w,x);}
// pixelteksturer: 14 pixels pr. meter, valgt efter fladens retning
float hp(vec2 q){return h1(floor(q)+.5);}
vec3 pix(float k,vec3 p,vec3 n,vec3 b){vec3 a=abs(n);vec2 uv=a.y>.55?p.xz:a.x>.6?p.zy:p.xy;vec2 q=floor(uv*14.+.001);float r=hp(q);bool top=a.y>.55;
  if(k<-3.5&&k>-4.5){float big=vn(floor(uv*3.5)*.35),bl=hp(vec2(q.x,floor(q.y/3.+hp(vec2(q.x,7.))*3.)));vec3 c=b*(.62+.42*bl+.45*big);c=mix(c,c*vec3(1.5,1.28,.7),smoothstep(.55,.8,vn(floor(uv*2.)*.21+5.)));if(r>.994)c=mix(r>.998?vec3(.8,.25,.2):r>.996?vec3(.85,.75,.35):vec3(.75,.75,.7),c,uCel*.8);return c;}
  if(k>-5.5&&k<-4.5){float row=floor(q.y/7.);vec2 s=vec2(q.x+floor(hp(vec2(row,3.))*9.),q.y);float w=9.;vec2 id=vec2(floor(s.x/w),row),f=vec2(mod(s.x,w),mod(s.y,7.));float t=hp(id*3.1+1.);vec3 c=b*(.72+.5*t)*(.9+.2*r);c*=mix(vec3(1.),vec3(1.12,.98,.82),hp(id+9.));if(f.y>5.5)c*=1.28;if(f.x<1.||f.y<1.)c=b*.34;if((f.x<2.||f.x>w-1.5)&&(f.y<2.||f.y>5.5))c=b*.42;return c;}
  if(k>-6.5&&k<-5.5){float row=floor(q.y/4.);float x=q.x+mod(row,2.)*4.;vec2 f=vec2(mod(x,8.),mod(q.y,4.));float t=hp(vec2(floor(x/8.),row)*1.7);vec3 c=b*(.74+.48*t)*(.92+.16*r);if(f.y>2.5)c*=1.13;if(f.x<1.||f.y<1.)c=mix(b*.5,vec3(.22,.2,.18),.5);return c;}
  if(k>-7.5&&k<-6.5){float row=floor(q.y/5.);float x=q.x+mod(row,2.)*3.;vec2 f=vec2(mod(x,6.),mod(q.y,5.));float t=hp(vec2(floor(x/6.),row)*2.3);vec3 c=b*(.70+.5*t)*(.92+.16*r);c*=f.x<2.?1.2:f.x>4.?.72:1.;if(f.y>3.5)c*=.45;return c;}
  if(k>-8.5&&k<-7.5){vec2 s=top?q.yx:q;float bd=floor(s.x/5.),f=mod(s.x,5.),t=hp(vec2(bd,2.));float gr=hp(vec2(s.x,floor(s.y/5.+t*9.)));vec3 c=b*(.70+.34*t+.26*gr);if(f<1.)c*=.42;else if(f<2.)c*=1.16;if(hp(vec2(bd,floor(s.y/17.+t*5.)))>.8&&mod(s.y,17.)<1.)c*=.5;return c;}
  if(k>-10.5&&k<-9.5){float row=floor(q.y/6.);float x=q.x+floor(hp(vec2(row,5.))*11.);float w=11.;vec2 id=vec2(floor(x/w),row),f=vec2(mod(x,w),mod(q.y,6.));float t=hp(id*1.9);vec3 c=b*(.66+.46*t)*(.86+.28*r);if(f.y>4.5)c*=1.35;if(f.y<1.||f.x<1.)c*=.40;if(top)c*=1.12;return mix(c,c*vec3(.8,1.15,.6),step(.72,vn(floor(uv*5.)*.3)));}
  return b*(.90+.14*r+.10*hp(floor(q/4.)));}
void main(){
  vec3 V=uPer>.5?normalize(uCam-vP):-uFwd,N=normalize(vN);bool back=uFlip>.5?gl_FrontFacing:!gl_FrontFacing;back=back&&false||dot(N,V)<0.;float coat=vM.y,ro=vM.x;vec3 base=vC;
  vec3 fw=fwidth(vP);float fz=uPer>.5&&uCar<.5?smoothstep(1.1,4.5,max(fw.x,max(fw.y,fw.z))*14.):0.;bool paint=abs(coat-2.)<.3,glass=abs(coat-3.)<.3,chrome=abs(coat-4.)<.3,asph=abs(coat+1.)<.3,sea=abs(coat+2.)<.3,flo=abs(coat+3.)<.3,ter=abs(coat+4.)<.3,sprt=abs(coat+9.)<.3,art=abs(coat-5.)<.3;float aa=1.,lk=0.;vec3 rest=vec3(0.);
  if(uCar>.5&&paint&&dot(N,V)>-.45){if(back){N=normalize(N-V*(dot(N,V)-.03));back=false;}}
  if(back){ if(paint){o=vec4(vec3(.004),1.);return;} N=-N; }
  float wetK=0.;
  if(paint){base=uPaint;float d=smoothstep(.55,.2,vL.y)*(.25+DI)*fbm(vL.xy*7.+vL.z);base=mix(base,vec3(.09,.075,.06),d*.7);if(uDirt>1.){float u=clamp(N.y*.8+.45,0.,1.)*(.62+.6*fbm(vL.xz*3.+vL.y*4.));base=mix(base,vec3(.40,.33,.24),clamp(u,0.,.86)*(uDirt-1.)*1.25);}ro=.12+d*.6+DI*.2*fbm(vL.xz*5.);}
  // tegnet bil: lakken er pink i billedet og males om til bilens farve. Resten (glas, lygter, dæk, streger) beholder sin farve
  if(art){vec4 t=texture(uArt,vC.xy);if(uD3>.5)t=t.a>.45?vec4(t.rgb/t.a,1.):vec4(.02,.02,.02,1.);if(t.a<.01)discard;aa=t.a;vec3 s=pow(clamp(t.rgb/t.a,0.,1.),vec3(2.2));lk=clamp(min(s.r-s.g,(s.b-s.g)/.479),0.,1.);if(uD3>.5&&s.r-s.g>.10&&s.b-s.g>.07)lk=max(lk,.92);rest=max(s-lk*vec3(1.,0.,.479),0.);float mi=min(rest.r,min(rest.g,rest.b));rest=mix(rest,vec3(mi),smoothstep(.04,.20,lk));
    if(ro>.5){float g=dot(s,vec3(.33)),m=1.-smoothstep(.02,.10,max(s.r,max(s.g,s.b))-min(s.r,min(s.g,s.b)));rest=mix(s,s*uPaint,m*smoothstep(.10,.2,g));rest=mix(rest,vec3(.025),smoothstep(.15,.45,lk));lk=0.;}
    float d=smoothstep(.75,.15,vL.y)*(.10+DI)*fbm(vL.xy*7.+vL.z*5.);base=uPaint;base=mix(base,vec3(.09,.075,.06),d*.7);rest=mix(rest,rest*.5+vec3(.045,.037,.03),d*.6);if(uDirt>1.){float u=clamp((.45+.6*fbm(vL.xy*3.+vL.z*4.)),0.,.86)*(uDirt-1.);base=mix(base,vec3(.40,.33,.24),u*.95);rest=mix(rest,vec3(.30,.25,.18),u*.6);}ro=.4;}
  if(sprt){vec4 t=texture(uAt,vC.xy);if(t.a<.5)discard;base=pow(t.rgb,vec3(2.2))*vC.z;ro=1.;}
  if(asph){vec3 b0=base*.82;vec2 q=floor(vP.xz*14.);float n=vn(floor(vP.xz*3.5)*.31);base*=.66+.30*n+.34*h1(q)*h1(q+3.);base*=1.-.22*step(.80,h1(floor(q/vec2(34.,17.))));
    base=mix(base,b0,fz);wetK=mix(.0,smoothstep(.36,.6,fbm(q/14.*.21+2.)),uWet);base*=1.-.35*uWet;ro=mix(.9,.14,wetK);N=normalize(N+vec3(vn(vP.xz*9.)-.5,0.,vn(vP.zx*8.)-.5)*.05);}
  else if(uCar<.5&&!sprt&&!sea&&!flo&&!glass){vec3 b0=base*(coat<-3.5&&coat>-4.5?1.04:.92);base=mix(pix(coat<-3.5?coat:0.,vP,vN,base),b0,fz);}
  if(flo){float n=fbm(vP.xz*1.7);vec2 j=abs(fract(vP.xz/3.2)-.5);float l=smoothstep(.494,.499,max(j.x,j.y));base*=.75+n*.5;base*=1.-l*.6;ro=.25+n*.2;wetK=.55+.3*n;}
  if(sea){float t=uTime;vec2 p=floor(vP.xz*6.)/6.;float f=smoothstep(700.,30.,camD(vP));vec2 w=vec2(fbm(p*.12+t*.35)-fbm(p*.12+3.1-t*.2),fbm(p*.17-t*.3)-fbm(p*.13+8.+t*.25))*.35*(.25+.75*f);N=normalize(vec3(w.x,1.,w.y));ro=.12;}
  float nv=max(dot(N,V),0.),fr=pow(1.-nv,5.);
  vec3 sc=vS.xyz*.5+.5;float sh=1.;if(sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.&&sc.z<1.){sh=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)sh+=texture(uSh,vec3(sc.xy+vec2(x,y)*1.3/2048.,sc.z-.0012));sh/=9.;}
  float shin=mix(420.,10.,sqrt(ro));vec3 dif=uCar>.5?mix(uAmb*.45+uKeyC*vec3(.16,.13,.09),uAmb*1.45+uZen*.25,N.y*.5+.5):uAmb*(.55+.45*N.y),sp=vec3(0.);
  vec3 H=normalize(uKeyD+V);float nl=max(dot(N,uKeyD),0.);dif+=uKeyC*nl*sh;sp+=uKeyC*pow(max(dot(N,H),0.),shin)*sh*nl*(1.-ro)*6.;
  for(int i=0;i<uNL;i++){vec3 L=uLP[i].xyz-vP;float d2=dot(L,L),rg=uLP[i].w;float w=max(0.,1.-d2/(rg*rg));if(w<=0.)continue;L=normalize(L);float at=w*w/(1.+d2*.035);float l=max(dot(N,L),0.);dif+=uLC[i]*l*at;sp+=uLC[i]*pow(max(dot(N,normalize(L+V)),0.),asph?shin*.55:shin)*at*(1.-ro)*9.;}
  for(int i=0;i<uNS;i++){vec3 L=uSP[i].xyz-vP;float d=length(L);L/=d;vec3 a=-L;a.y*=1.7;float c=smoothstep(.86,.985,dot(normalize(a),normalize(uSD[i]*vec3(1,1.7,1))));float at=c*uSP[i].w/(1.+d*d*.006);float l=asph||ter?.45+.75*max(dot(N,L),0.):max(dot(N,L),0.);dif+=uSC[i]*l*at;}
  vec3 RR=reflect(-V,N),col;
  if(paint&&uCar>.5){float ao=.40+.60*smoothstep(.10,.70,vL.y),F=.05+.60*fr;vec3 sk=env(RR,max(ro,.35));vec3 li=dif*.86*ao+mix(uHor,uZen,clamp(N.y*.5+.5,0.,1.))*.22*ao;li=cel(li,1.25);li*=mix(vec3(.80,.86,1.02),vec3(1.05,1.02,.97),hard(N.y*.5+vL.y*.55,.42));
    // aften: svagt og jævnt lys giver næsten ingen trin, så bund, side og overside får hver sin faste tone
    float q=N.y*.6+vL.y*.5;li*=mix(vec3(1.),mix(mix(vec3(.39,.40,.47),vec3(.98,.96,.95),hard(q,.27)),vec3(1.75,1.62,1.42),hard(q,.66)),uCel);
    // rød lak: øjet ser små lysforskelle dårligt i rødt, så skyggen går mod vinrød og lyset mod klar rød
    float rd=smoothstep(.72,.90,(base.r-max(base.g,base.b))/(base.r+1e-4)),lo=1.-hard(q,.27),hi=hard(q,.66);li*=mix(vec3(1.),mix(vec3(.80,.80,.85),vec3(.42,.36,.75),lo),rd*mix(.75,1.,uCel)*(1.-hi));vec3 warm=base.r*vec3(.10,.022,.030)*li*hi*rd*mix(.5,1.,uCel);float rm=hard(fr,.16);col=base*li+warm+(base*.35+.10)*sk*rm*(1.-DI*.6);}
  else if(glass&&uCar>.5){float q=fract((vL.x+vL.y*1.15)*.62),s=.75*smoothstep(.50,.51,q)*smoothstep(.66,.65,q)+.6*smoothstep(.74,.75,q)*smoothstep(.79,.78,q);vec3 sk=uZen*.55+uHor*.30+uAmb*.35;col=base*.9+vec3(.005,.007,.010)+sk*(.015+.045*smoothstep(.85,1.35,vL.y)+.05*max(N.y,0.)+.085*s)+sp*.05+uStudio*vec3(.030,.024,.018)*(1.+3.*s);col=cel(col,1.);}
  else if(art){vec3 li=dif*.80+mix(uHor,uZen,.55)*.20;float q=lk<.72?lk*.62:mix(.45,1.,smoothstep(.72,.90,lk));vec3 hv=vec3(1.)*smoothstep(.04,.20,lk);col=(base*q*1.05+rest*mix(vec3(1.),base*1.2+.12,hv))*li;
    float rd=smoothstep(.10,.35,rest.r-max(rest.g,rest.b)*1.15)*(1.-smoothstep(.02,.12,lk))*vC.z;col+=rest*rd*.35+vec3(1.,.025,.012)*uTail*rd*.55;}
  else if(chrome&&uCar>.5){col=base*cel(dif*.55+env(RR,.35)*.55,1.)+uKeyC*.12*hard(pow(max(dot(N,H),0.),30.)*sh,.5);}
  else if(paint){col=base*dif*(DI*.3+.52)+base*env(RR,.6)*.9*(.35+.65*nv);float F=.07+.75*fr;col+=env(RR,ro)*F*(1.-DI*.5)+sp*(.055+.5*fr)+base*sp*.16;}
  else if(glass){col=vec3(.006,.008,.009)+env(RR,.04)*(.07+.8*fr)+sp*.08;}
  else if(chrome){col=env(RR,ro)*base*1.3+base*dif*.22+base*sp*.3;}
  else if(sea){float F=.03+.9*fr;float gl=step(.985,h1(floor(vP.xz*vec2(2.,5.))+floor(uTime*2.)))*smoothstep(160.,40.,camD(vP));float wv=vn(floor(vP.xz*vec2(1.5,5.))*.32+uTime*.35);col=vec3(.018,.115,.150)*(uAmb*3.2+uKeyC*.34)*(.55+.75*wv)+env(RR,.1)*F*.38+uKeyC*gl*.55;vec3 h=normalize(uKeyD+V);col+=uKeyC*pow(max(dot(N,h),0.),240.)*7.;}
  else {col=base*(uCar>.5?cel(dif,1.):dif);if(asph||flo){vec3 rf;if(uRefl>.5){vec2 uv=gl_FragCoord.xy/uRes+N.xz*vec2(.10,.16);float b=(flo?.006:.010)*(1.2-wetK);rf=vec3(0.);for(int i=-2;i<=2;i++)rf+=texture(uRf,uv+vec2(float(i)*.0015,float(i)*b)).rgb;rf/=5.;}else rf=env(RR,ro);
      col+=rf*(flo?.10+.6*fr:.035+.75*fr)*wetK*(flo?1.:1.35)+sp*(.03+.35*fr)*(.2+wetK);}
    else if(coat>0.)col+=(env(RR,ro)*(.04+.6*fr)+sp*.05)*coat;}
  float em=vM.z;if(em>0.)col+=base*em;else if(em<-1.5)col=mix(col,vec3(1.,.9,.72),.35)+vec3(1.,.87,.66)*uHead;else if(em<-.5)col+=vec3(1.,.025,.012)*uTail;
  float fg=1.-exp(-pow((camD(vP)-22.)*uFogD,1.3));col=mix(col,uFog,fg);o=vec4(col,uPer>.5&&uCar<.5?dot(vP-uCam,uFwd):1.);if(art)o*=aa;}`);
    this.pShadow=this.prog(`#version 300 es
layout(location=0) in vec3 aP;layout(location=2) in vec3 aC;layout(location=3) in vec3 aM;uniform mat4 uVP,uM;out vec3 c;flat out float k;void main(){c=aC;k=aM.y;gl_Position=uVP*uM*vec4(aP,1.);}`,`#version 300 es
precision mediump float;in vec3 c;flat in float k;uniform sampler2D uAt;void main(){if(abs(k+9.)<.3&&texture(uAt,c.xy).a<.5)discard;}`);
    const FS=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;
    this.pSky=this.prog(FS,GLSL_COMMON+`in vec2 uv;out vec4 o;uniform vec3 uF,uRt,uUp,uMoon;uniform vec4 uPr;uniform float uFlip,uCity;
void main(){if(uPer<.5&&uFlip<.5){o=vec4(mix(uFog*.35,uFog*1.1,uv.y),1.);return;}vec2 n=uv*2.-1.;vec3 d=normalize(uF+uRt*(n.x+uPr.z)/uPr.x+uUp*(n.y+uPr.w)/uPr.y);if(uFlip>.5)d.y=-d.y;
  vec3 c=sky(d);float a=atan(d.z,d.x);
  if(d.y>0.){vec2 q=d.xz/(d.y+.12);float cl=smoothstep(.42,.85,fbm(q*.9+uTime*.006));c+=uHaze*.22*cl*exp(-d.y*2.2);
    vec2 g=vec2(a*70.,d.y*90.);float s=h1(floor(g));vec2 f=fract(g)-.5;c+=vec3(.9,.95,1.)*step(.985,s)*smoothstep(.16,.0,length(f))*(.25+s*.3)*(1.-cl)*(1.-uWet)*smoothstep(.05,.3,d.y);
    float m=dot(d,uMoon);c+=(1.-uWet*.8)*(vec3(1.,.97,.88)*smoothstep(.99982,.99988,m)*(1.1-.35*fbm(d.xy*90.))*2.+vec3(.28,.36,.42)*pow(max(m,0.),500.)*.5+vec3(.1,.14,.17)*pow(max(m,0.),30.)*.35);}
  for(int k=0;k<2;k++){float sc=k==0?34.:21.,id=floor(a*sc+float(k)*9.),r=h1(vec2(id,float(k)+3.)),top=(k==0?.016+.05*r*r:.010+.034*r)*uCity;if(r>.9)top*=1.7;
    if(d.y<top&&d.y>-.06){vec3 b=mix(uHor*.35,uFog*.6,k==0?.5:.15);vec2 w=vec2(fract(a*sc+float(k)*9.)*7.,d.y*260.);float l=step(.80,h1(floor(w)+id*7.))*step(.25,fract(w.x))*step(.35,fract(w.y));b+=vec3(1.,.62,.27)*l*.5*step(0.,d.y);c=b;}}
  o=vec4(c,900.);}`);
    this.pSpr=this.prog(`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec2 aU;layout(location=2) in vec4 aC;uniform mat4 uVP;out vec2 u;out vec4 c;void main(){u=aU;c=aC;gl_Position=uVP*vec4(aP,1.);}`,`#version 300 es
precision mediump float;in vec2 u;in vec4 c;out vec4 o;void main(){float r=max(0.,1.-length(u));o=c*min(1.,r*r*(.35+r*1.4));}`);
    this.pBlur=this.prog(FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform float uCut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)*.12);vec3 s=min(texture(uT,uv+uD*float(i)).rgb,vec3(12.));if(uCut>0.)s*=smoothstep(uCut,uCut*2.2,max(s.r,max(s.g,s.b)));c+=s*g;w+=g;}o=vec4(c/w,1.);}`);
    this.pPost=this.prog(FS,`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT,uB1,uB2;uniform float uTilt,uTime,uExp;uniform vec3 uDof;uniform vec2 uPx;float coc(float d){return clamp((abs(d-uDof.x)-uDof.y)/uDof.z*(d<uDof.x?1.5:1.),0.,1.);}void main(){vec2 d=uv-vec2(.5,.46);vec3 c=vec3(0.);if(uTilt<=0.)c=texture(uT,uv).rgb;else{vec4 m=texture(uT,uv);float me=coc(m.a),w=1.;c=min(m.rgb,vec3(9.));float jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*437.5)*.6;for(int i=1;i<30;i++){float a=float(i)*2.39996+jt,r=sqrt(float(i)/30.);vec4 s=texture(uT,uv+vec2(cos(a),sin(a))*r*uTilt*uPx);float sc=coc(s.a);if(s.a>m.a+1.)sc=min(sc,me*1.6);float k=smoothstep(r-.12,r+.06,sc);c+=min(s.rgb,vec3(9.))*k;w+=k;}c/=w;}
 c+=texture(uB1,uv).rgb*.28+texture(uB2,uv).rgb*.38;c*=uExp*(1.-dot(d,d)*.85);c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.16)); /* negative farver bliver til pink i kurven nedenfor */ c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float n=fract(sin(dot(gl_FragCoord.xy+uTime*60.,vec2(12.9898,78.233)))*43758.5453);o=vec4(c+(n-.5)*.014,1.);}`);
    const t=this.shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);
    const at=this.atT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,at);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ATLAS.make());for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
    // bilerne tegnes én ad gangen med udglattede kanter, samles i ét billede og vises som fine pixel-sprites
    const CS=this.CS=4096,ct=this.caT=gl.createTexture(),F=this.hdr?[gl.RGBA16F,gl.HALF_FLOAT]:[gl.RGBA8,gl.UNSIGNED_BYTE];gl.bindTexture(gl.TEXTURE_2D,ct);gl.texImage2D(gl.TEXTURE_2D,0,F[0],CS,2048,0,gl.RGBA,F[1],null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    this.caF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.caF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ct,0);const CW=this.CW=1408,CH=this.CH=896,sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));this.csF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.csF);for(const[fm,at]of[[F[0],gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,fm,CW,CH);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);}
    const rt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,rt);gl.texImage2D(gl.TEXTURE_2D,0,F[0],CW,CH,0,gl.RGBA,F[1],null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,this.caF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rt,0);
    this.pCar=this.prog(`#version 300 es
precision highp float;uniform mat4 uVP;uniform vec3 uP,uR,uU;uniform vec4 uCell;out vec2 t;void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.);t=uCell.xy+(q*.5+.5)*uCell.zw;gl_Position=uVP*vec4(uP+uR*q.x+uU*q.y,1.);}`,`#version 300 es
precision highp float;in vec2 t;out vec4 o;uniform sampler2D uT;uniform float uD,uPass,uInk,uGh;uniform vec4 uCell;uniform vec3 uRim;
vec4 g(vec2 p){vec4 c=texture(uT,clamp(p,uCell.xy+1.,uCell.xy+uCell.zw-1.)/vec2(4096.,2048.));c.rgb=min(c.rgb,vec3(6.));return c;}
void main(){vec2 f=max(fwidth(t),vec2(1e-4)),b=floor(t),p=b+.5+clamp((fract(t)-.5)/f,-.5,.5)*min(f,vec2(1.));if(f.x>1.)p=t;
 vec4 c=g(p);float e=max(max(g(p+vec2(1,0)).a,g(p-vec2(1,0)).a),max(g(p+vec2(0,1)).a,g(p-vec2(0,1)).a)),a=max(c.a,e*.75);
 for(int i=0;i<12;i++){float q=float(i)*.5236;a=max(a,g(p+vec2(cos(q),sin(q))*uInk).a);} // tuschstreg rundt om bilen

 if(uPass>.5){if(a<.5)discard;o=vec4(0.,0.,0.,uD);return;}
 if(a<.02)discard;c.rgb+=uRim*(c.rgb*1.6+.05*c.a)*clamp(1.-g(p+vec2(0,1.5)).a,0.,1.);
 float l=max(c.r,max(c.g,c.b))+1e-4,k=pow(l,.4545);k=mix(k,floor(k*34.+.5)/34.,.6);c.rgb*=pow(k,2.2)/l;o=vec4(c.rgb+vec3(.007,.006,.010)*(a-c.a),a);
 if(uGh>0.){float m=dot(o.rgb,vec3(.3,.5,.2)),r=clamp(a-min(min(g(p+vec2(2.,0.)).a,g(p-vec2(2.,0.)).a),min(g(p+vec2(0.,2.)).a,g(p-vec2(0.,2.)).a)),0.,1.);o=vec4(mix(o.rgb,vec3(.30,.75,1.05)*(m*1.1+.05),.72)+vec3(.10,.36,.55)*r*a,a)*uGh;}} // spøgelsesbil: blålig, gennemsigtig og med lysende kant`);
    this.eVao=gl.createVertexArray();this.sVao=gl.createVertexArray();this.sBuf=gl.createBuffer();gl.bindVertexArray(this.sVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.sBuf);[[3,0],[2,12],[4,20]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o);});gl.bindVertexArray(null);
    return this.ok=true; },
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]={l:gl.getUniformLocation(p,a.name),t:a.type};}
    return{p,u,set:o=>{for(const k in o){const q=u[k],x=o[k];if(!q)continue;const l=q.l;switch(q.t){case gl.FLOAT:gl.uniform1f(l,x);break;case gl.INT:case gl.SAMPLER_2D:case gl.SAMPLER_2D_SHADOW:gl.uniform1i(l,x);break;case gl.FLOAT_VEC2:gl.uniform2fv(l,x);break;case gl.FLOAT_VEC3:gl.uniform3fv(l,x);break;case gl.FLOAT_VEC4:gl.uniform4fv(l,x);break;case gl.FLOAT_MAT4:gl.uniformMatrix4fv(l,false,x);}}}};},
  mesh(v){const gl=this.gl,a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12);}gl.bindVertexArray(null);return{a,b,n:v.length/12};},
  free(m){if(m){this.gl.deleteVertexArray(m.a);this.gl.deleteBuffer(m.b);}},
  target(id,w,h){let t=this.tg[id];if(t&&t.w===w&&t.h===h)return t;const gl=this.gl;if(t)t.del();const del=[];t={w,h,del:()=>del.forEach(f=>f())};
    const F=this.hdr?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];
    const tex=(w,h,depth)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,F[0],w,h,0,F[1],F[2],null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);del.push(()=>{gl.deleteTexture(x);gl.deleteFramebuffer(f);});
      if(depth){const d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);del.push(()=>gl.deleteRenderbuffer(d));}return{x,f,w,h};};
    const sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,ms);for(const[fmt,at]of[[F[0],gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,r);del.push(()=>gl.deleteRenderbuffer(r));}del.push(()=>gl.deleteFramebuffer(ms));
    t.ms=ms;t.main=tex(w,h);t.rf=tex(w>>1,h>>1,true);t.a=tex(w>>2,h>>2);t.b=tex(w>>2,h>>2);t.c=tex(w>>4||1,h>>4||1);t.d=tex(w>>4||1,h>>4||1);return this.tg[id]=t;},
  // sc: {cam:{e,t,fov,ox,oy}, items, E(miljø), lights, spots, sprites, refl, focus, speed}
  render(id,w,h,sc){
    const cars=sc.items.filter(i=>i.car);sc={...sc,items:sc.items.filter(i=>!i.car)};
    const gl=this.gl,T=this.target(id,w,h),c=sc.cam,E=sc.E,f=V3.norm(V3.sub(c.t,c.e)),r=V3.norm(V3.cross(f,[0,1,0]));let u=V3.cross(r,f),rr=r;
    if(c.roll){const q=Math.sin(c.roll),k=Math.cos(c.roll);rr=V3.add(V3.mul(r,k),V3.mul(u,q));u=V3.add(V3.mul(u,k),V3.mul(r,-q));}
    const asp=w/h,P=c.fov?M4.persp(Math.tan(c.fov/2),asp,c.near||1,2600,c.ox||0,c.oy||0):M4.iso(c.h,asp,1,420,c.ox||0,c.oy||0),VP=M4.mul(P,M4.view(c.e,rr,u,f));
    const kd=V3.norm(E.keyD),fo=sc.focus||c.t,ke=V3.add(fo,V3.mul(kd,40)),kr=V3.norm(V3.cross(V3.mul(kd,-1),Math.abs(kd[1])>.98?[1,0,0]:[0,1,0])),S=M4.mul(M4.ortho(sc.shR||11,1,90),M4.view(ke,kr,V3.cross(kr,V3.mul(kd,-1)),V3.mul(kd,-1)));
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shF);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.pShadow.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.atT);this.pShadow.set({uVP:S,uAt:0});
    for(const i of[...sc.items,...cars.flatMap(q=>q.car)])if(i.cast){this.pShadow.set({uM:i.m});gl.bindVertexArray(i.mesh.a);gl.drawArrays(gl.TRIANGLES,0,i.mesh.n);}
    const L=(sc.lights||[]).slice(0,10),SP=(sc.spots||[]).slice(0,4),pad=(a,n)=>{while(a.length<n)a.push(0);return new Float32Array(a);};
    this.vp=VP;const com={uPer:c.fov?1:0,uCd:c.d||0,uZen:E.zen,uHor:E.hor,uHaze:E.haze,uFog:E.fog,uFogD:E.fogD,uStudio:E.studio?1:0,uWet:sc.wet||0,uCel:E.cel||0,uTime:(performance.now()/1000)%1000};
    const HH=sc.chase?2:1.7,light=()=>({uNL:L.length,uNS:SP.length,uLP:pad(L.flatMap(l=>[...l.p,l.r]),40),uLC:pad(L.flatMap(l=>l.c),30),uSP:pad(SP.flatMap(l=>[...l.p,l.i]),16),uSD:pad(SP.flatMap(l=>l.d),12),uSC:pad(SP.flatMap(l=>l.c),12)});
    const ce=Math.min(.13,Math.asin(clamp(-f[1],-1,1))),fl=Math.hypot(f[0],f[2])||1,cf=[f[0]/fl*Math.cos(ce),-Math.sin(ce),f[2]/fl*Math.cos(ce)],cu=V3.cross(rr,cf),drop=(Math.sin(Math.asin(clamp(-f[1],-1,1)))-Math.sin(ce))*.82-.72*(Math.cos(ce)-Math.hypot(f[0],f[2]));
    // hver bil tegnes med lige så mange punkter, som den fylder på skærmen, så intet bliver forstørret og udtværet. Derefter pakkes de i rækker
    if(cars.length){const BR=sc.chase?4.6:5.9,KM=Math.min(this.CW/BR,this.CH/(2*HH))-.5;
      for(const q of cars){const v=V3.sub(q.p,c.e),l=Math.max(2.5,(sc.chase?Math.hypot(...v)-1.6:V3.dot(v,f)-.9)),px=c.fov?P[5]*h/2/l:h/(2*c.h);q.K=clamp(Math.pow(2,Math.ceil(Math.log2(px)*8)/8),sc.chase?30:60,KM);}
      for(let k=1;;k*=.85){let x=0,y=0,rh=0;for(const q of[...cars].sort((a,b)=>b.K-a.K)){const K=q.K*k,cw=Math.ceil(BR*K),ch=Math.ceil(2*HH*K);if(x+cw>this.CS){x=0;y+=rh;rh=0;}q.cell=[x,y,cw,ch];q.k=K;x+=cw;rh=Math.max(rh,ch);}if(y+rh<=2048)break;}
      gl.clearColor(0,0,0,0);gl.useProgram(this.pMain.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.atT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shT);
      this.pMain.set({...com,uPer:0,uT2:0,uCar:1,uAt:2,uArt:3,uCam:c.e,uFwd:cf,uSM:S,uSh:0,uRf:1,uRefl:0,uRes:[w,h],uFlip:0,uKeyD:kd,uKeyC:E.key,uAmb:E.amb,...light()});
      cars.forEach(q=>{const[,,cw,ch]=q.cell;gl.bindFramebuffer(gl.FRAMEBUFFER,this.csF);gl.viewport(0,0,cw,ch);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(sc.chase){const v=V3.sub(q.p,c.e),l=Math.hypot(...v),d=V3.mul(v,1/l),x=V3.norm(V3.cross(d,[0,1,0]));this.pMain.set({uPer:1,uCd:1e4,uFwd:d,uVP:M4.mul(M4.persp(HH/l,cw/ch,Math.max(.3,l-5),l+6,0,0),M4.view(c.e,x,V3.cross(x,d),d))});}else this.pMain.set({uVP:M4.mul(M4.iso(1.7,cw/ch,1,60,0,0),M4.view(V3.sub(q.p,V3.mul(cf,25)),rr,cu,cf))});const tg=i=>{this.pMain.set({uM:i.m,uPaint:i.paint||[.5,.5,.5],uTail:i.tail||0,uHead:i.head||0,uDirt:i.dirt||0});gl.bindVertexArray(i.mesh.a);gl.drawArrays(gl.TRIANGLES,0,i.mesh.n);},A=q.art&&TEGN.lag(q.art,sc.chase?V3.norm(V3.sub(q.p,c.e)):cf,sc.chase);q.tegnet=!!A;
        // tegningen lægges først. Bagfra sætter 3D-bilen kun dybden, så tuningdelene bagefter bliver skjult de rigtige steder
        if(A&&A.d3){this.pMain.set({uD3:1});for(const i of A.dele){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,i.tex||null);gl.activeTexture(gl.TEXTURE0);tg(i);}this.pMain.set({uD3:0});}
        else if(A){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,A.tex);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);A.dele.forEach(tg);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);if(A.bund){gl.colorMask(false,false,false,false);tg(A.bund);gl.colorMask(true,true,true,true);}if(A.kit)tg(A.kit);gl.activeTexture(gl.TEXTURE0);}else q.car.forEach(tg);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.csF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.caF);gl.blitFramebuffer(0,0,cw,ch,0,0,cw,ch,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,this.caF);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.caT);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,q.cell[0],q.cell[1],0,0,cw,ch);gl.activeTexture(gl.TEXTURE0);});}
    const pass=(vp,flip,refl)=>{ const cam=flip?[c.e[0],-c.e[1],c.e[2]]:c.e;
      gl.depthMask(false);gl.useProgram(this.pSky.p);this.pSky.set({...com,uF:f,uRt:rr,uUp:u,uPr:[P[0],P[5],P[8],P[9]],uFlip:flip?1:0,uCity:E.city??1,uMoon:V3.norm(E.moon||[0,1,0])});gl.bindVertexArray(this.eVao);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
      gl.useProgram(this.pMain.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shT);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,refl?T.rf.x:null);gl.activeTexture(gl.TEXTURE0);
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.atT);gl.activeTexture(gl.TEXTURE0);this.pMain.set({...com,uT2:com.uTime,uCar:0,uAt:2,uArt:3,uCam:cam,uFwd:flip?[f[0],-f[1],f[2]]:f,uVP:vp,uSM:S,uSh:0,uRf:1,uRefl:refl?1:0,uRes:[w,h],uFlip:flip?1:0,uKeyD:kd,uKeyC:E.key,uAmb:E.amb,uNL:L.length,uNS:SP.length,uLP:pad(L.flatMap(l=>[...l.p,l.r]),40),uLC:pad(L.flatMap(l=>l.c),30),uSP:pad(SP.flatMap(l=>[...l.p,l.i]),16),uSD:pad(SP.flatMap(l=>l.d),12),uSC:pad(SP.flatMap(l=>l.c),12)});
      for(const i of sc.items){if(flip&&i.ground)continue;this.pMain.set({uM:i.m,uPaint:i.paint||[.5,.5,.5],uTail:i.tail||0,uHead:i.head||0,uDirt:i.dirt||0});gl.bindVertexArray(i.mesh.a);gl.drawArrays(gl.TRIANGLES,0,i.mesh.n);}
      if(cars.length){gl.useProgram(this.pCar.p);gl.bindTexture(gl.TEXTURE_2D,this.caT);gl.bindVertexArray(this.eVao);gl.enable(gl.BLEND);const dzs=q=>V3.dot(V3.sub(q.p,c.e),f);for(const q of[...cars].sort((a,b)=>dzs(b)-dzs(a))){const dz=dzs(q),o=sc.chase?Math.min(2.8,dz*.45):1.5,vd=V3.norm(V3.sub(q.p,c.e)),k=sc.chase?(Math.hypot(...V3.sub(q.p,c.e))-o)/Math.hypot(...V3.sub(q.p,c.e)):c.fov?(dz-o)/dz:1,bx=sc.chase?V3.norm(V3.cross(vd,[0,1,0])):rr,by=sc.chase?V3.cross(bx,vd):u;this.pCar.set({uVP:vp,uT:0,uCell:q.cell,uInk:q.k*(q.tegnet?.007:.020),uRim:V3.add(V3.mul(E.key,.22),V3.mul(E.amb,.9)),uP:V3.sub(sc.chase?q.p:V3.sub(q.p,V3.mul(u,drop)),V3.mul(c.fov?vd:f,o)),uR:V3.mul(bx,HH*q.cell[2]/q.cell[3]*k),uU:V3.mul(by,HH*k),uD:dz,uPass:0,uGh:q.gh||0});gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);if(q.gh)continue;gl.blendFuncSeparate(gl.ZERO,gl.ONE,gl.ONE,gl.ZERO);this.pCar.set({uPass:1});gl.drawArrays(gl.TRIANGLES,0,6);}gl.disable(gl.BLEND);}
      const s=sc.sprites;if(s&&s.n){gl.useProgram(this.pSpr.p);this.pSpr.set({uVP:vp});gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.bindVertexArray(this.sVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.sBuf);gl.bufferData(gl.ARRAY_BUFFER,s.d.subarray(0,s.n*54),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,s.n*6);gl.disable(gl.BLEND);gl.depthMask(true);} };
    if(sc.refl){gl.bindFramebuffer(gl.FRAMEBUFFER,T.rf.f);gl.viewport(0,0,T.rf.w,T.rf.h);gl.clear(gl.DEPTH_BUFFER_BIT);const m=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);pass(M4.mul(VP,m),true,false);}
    gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);pass(VP,false,sc.refl);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.main.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(this.eVao);const blur=(s,d,x,y,cut)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.useProgram(this.pBlur.p);gl.bindTexture(gl.TEXTURE_2D,s.x);this.pBlur.set({uT:0,uD:[x,y],uCut:cut});gl.drawArrays(gl.TRIANGLES,0,3);};
    blur(T.main,T.b,1/T.a.w,0,1);blur(T.b,T.a,0,1/T.a.h,0);blur(T.a,T.d,1/T.c.w,0,0);blur(T.d,T.c,0,1/T.c.h,0);blur(T.c,T.d,1.6/T.c.w,0,0);blur(T.d,T.c,0,1.6/T.c.h,0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);const ow=sc.out?sc.out[0]:this.cv.width,oh=sc.out?sc.out[1]:this.cv.height;gl.viewport(0,0,ow,oh);gl.useProgram(this.pPost.p);[T.main,T.a,T.c].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.x);});this.pPost.set({uT:0,uB1:1,uB2:2,uTilt:this.hdr&&sc.dof?sc.dof[3]:0,uDof:(sc.dof||[0,1,1]).slice(0,3),uPx:[h/w,1],uTime:com.uTime,uExp:E.exp||1});gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
  },
};
// Lysende og røgfyldte flader. a=0 lægger lys til, a=1 dækker.
class Sprites{constructor(){this.d=new Float32Array(54*1600);this.n=0;}
  q(p,col,a){if(this.n>=1600)return;const U=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],I=[0,1,2,0,2,3];let o=this.n++*54;for(let i=0;i<6;i++){const v=p[I[i]];this.d.set([v[0],v[1],v[2],U[i][0],U[i][1],col[0],col[1],col[2],a],o);o+=9;}}
  cam(e,t){this.f=V3.norm(V3.sub(t,e));this.r=V3.norm(V3.cross(this.f,[0,1,0]));this.u=V3.cross(this.r,this.f);this.e=e;}
  glow(p,s,c,a=0,sy=s){const r=V3.mul(this.r,s),u=V3.mul(this.u,sy),x=(i,j)=>[p[0]+r[0]*i+u[0]*j,p[1]+r[1]*i+u[1]*j,p[2]+r[2]*i+u[2]*j];this.q([x(-1,-1),x(1,-1),x(1,1),x(-1,1)],c,a);}
  line(a,b,w,c,al=0){const d=V3.norm(V3.cross(V3.sub(b,a),V3.sub(a,this.e))),s=V3.mul(d,w);this.q([V3.sub(a,s),V3.add(a,s),V3.add(b,s),V3.sub(b,s)],c,al);}
  flat(p,f,r,l,w,c,a){const x=(i,j)=>[p[0]+f[0]*l*i+r[0]*w*j,p[1]+f[1]*l*i+r[1]*w*j,p[2]+f[2]*l*i+r[2]*w*j];this.q([x(-1,-1),x(1,-1),x(1,1),x(-1,1)],c,a);}
}
