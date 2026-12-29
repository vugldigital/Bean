{
/* Jessies eigen keramiek in 3D, elk stuk op een eigen plek in de pagina. De octopus is uit een video gemeten,
   de andere stukken zijn naar foto's gemaakt. Ze draaien alleen mee met scrollen en slepen. */
const cv=document.createElement('canvas'),stil=matchMedia('(prefers-reduced-motion:reduce)').matches||/[?&]foto/.test(location.search);
const gl=cv.getContext('webgl',{alpha:true,antialias:true});
/* de foto's tonen precies hetzelfde beeld; de 3D-modellen komen er pas voor in de plaats als iemand beweegt, tikt of scrolt */
if(gl&&self.DecompressionStream){const W=['pointermove','pointerdown','scroll','keydown'],s=()=>{W.forEach(w=>removeEventListener(w,s));start()};/[?&]foto/.test(location.search)?s():W.forEach(w=>addEventListener(w,s,{passive:true}))}
async function start(){
const STUK={};
/* in kleine stukjes rekenen, zodat scrollen en tikken soepel blijft */
const rust=()=>new Promise(r=>setTimeout(r));
const GROND=[-0.48354429423857875,-0.16834175654559558],TAU=Math.PI*2,Z=.455,data=[],idx=[],WIT=[.96,.96],DOF=[.98,.98];let basis=0,kleur=[1,1,1];
const punt=(p,n,uv,k)=>data.push(p[0],p[1],p[2],n[0],n[1],n[2],uv[0],uv[1],k[0],k[1],k[2]);
/* het ingepakte model: hoogtes, vlakken, kleuren en zuignappen */
let B;try{const r=self.KERAMIEK?new Blob([Uint8Array.from(atob(self.KERAMIEK),c=>c.charCodeAt(0))]):await(await fetch('keramiek.bin')).blob();B=await new Response(r.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}catch{return}
const im=new Image();im.src=self.GLAZUUR||'keramiek.webp';try{await im.decode()}catch{return}
const [nv,ni,nz]=new Uint32Array(B,0,4),by=new Uint8Array(B);let o=32;
const lees=n=>{const a=new Uint16Array(n);for(let i=0;i<n;i++)a[i]=by[o+i]|by[o+n+i]<<8;o+=2*n;return a},los=(a,n,k)=>{const u=Array.from({length:k},()=>new Float32Array(n));for(let j=0;j<k;j++){let s=0;for(let i=0;i<n;i++){const v=a[j*n+i];s+=v>>1^-(v&1);u[j][i]=s}}return u};
const P=los(lees(nv*3),nv,3),U=los(lees(nv*2),nv,2),I=lees(ni),N=new Float32Array(nv*3);
for(let i=0,h=0;i<ni;i++){const c=I[i];I[i]=h-c;if(!c)h++}
const zs=new Int16Array(B.slice(o,o+nz*14));o+=nz*14;const K=[0,1,2].map(j=>{let s=0;return Uint8Array.from({length:nv},(_,i)=>s=s+by[o+j*nv+i]&255)});
await rust();
for(let i=0;i<ni;i+=3){if(i%9000==0&&i)await rust();const [a,b,c]=[I[i],I[i+1],I[i+2]],e=P.map(q=>q[b]-q[a]),f=P.map(q=>q[c]-q[a]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const v of[a,b,c])for(let k=0;k<3;k++)N[v*3+k]+=n[k]}
await rust();
for(let i=0;i<nv;i++){if(i%3000==0&&i)await rust();const n=[N[i*3],N[i*3+1],N[i*3+2]],l=Math.hypot(...n)||1,t=U[0][i]||U[1][i];punt(P.map(q=>q[i]/4096),n.map(x=>x/l),t?[U[0][i]/32768,U[1][i]/32768]:WIT,K.map(q=>q[i]/255))}
for(let i=0;i<ni;i++)idx.push(I[i]);basis=nv;
{const T=new Uint32Array(B,16,4);let b=0;['octopus','tegel','lijst','controller'].forEach((n,i)=>{STUK[n]=[[b,T[i]]];b+=T[i]})}
const stuk=(n,f)=>{const b=idx.length;f();(STUK[n]??=[]).push([b,idx.length-b])};
/* raster van punten f(u,s) voor de gedraaide stukken */
const raster=(f,a,b,uv)=>{const p=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)p.push(f(i/a,j/b));
 const g=(i,j)=>p[Math.max(0,Math.min(b,j))*(a+1)+(i+a)%a];
 for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const A=g(i-1,j),B=g(i+1,j),C=g(i,j-1),D=g(i,j+1),e=B.map((x,k)=>x-A[k]),h=D.map((x,k)=>x-C[k]);
  let n=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]],l=Math.hypot(...n);
  if(l<1e-7){const q=g(0,j==0?1:b-1),r=p[j*(a+1)],m=g(a>>1,j==0?1:b-1);n=q.map((x,k)=>r[k]-(x+m[k])/2);l=Math.hypot(...n)||1}
  const t=uv(i/a,j/b);punt(p[j*(a+1)+i],n.map(x=>x/l),t,t==WIT?kleur:[1,1,1])}
 for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=basis+j*(a+1)+i;idx.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}
 basis+=(a+1)*(b+1)};
const lijn=(P,s)=>{const x=Math.min(.99999,s)*(P.length-1),k=x|0,t=x-k,g=i=>P[Math.max(0,Math.min(P.length-1,i))],[a,b,c,d]=[g(k-1),g(k),g(k+1),g(k+2)];return b.map((_,i)=>b[i]+.5*t*(c[i]-a[i]+t*(2*a[i]-5*b[i]+4*c[i]-d[i]+t*(3*(b[i]-c[i])+d[i]-a[i]))))};
const zet=(x,y,z,kx=0,ky=0,m=1)=>{const a=Math.cos(kx),b=Math.sin(kx),c=Math.cos(ky),d=Math.sin(ky);return p=>{const Y=p[1]*a-p[2]*b,W=p[1]*b+p[2]*a;return[(p[0]*c+W*d)*m+x,Y*m+y,(W*c-p[0]*d)*m+z]}};
/* zuignappen: een ringetje met een kuiltje */
{const zb=idx.length,D=[[1,-.5],[1.02,.35],[.8,.62],[.5,.45],[.3,.02],[0,-.06]];kleur=[.25,.2,.15];
for(let i=0;i<nz;i++){if(i%40==0)await rust();const z=zs.subarray(i*7,i*7+7),c=[z[0]/8192,z[1]/8192,z[2]/8192],n=[z[3]/8192,z[4]/8192,z[5]/8192],r=(z[6]&65535)/65536,h=Math.abs(n[1])<.9?[0,1,0]:[1,0,0];
 let a=[h[1]*n[2]-h[2]*n[1],h[2]*n[0]-h[0]*n[2],h[0]*n[1]-h[1]*n[0]];const l=Math.hypot(...a);a=a.map(x=>x/l);const b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]];
 const k=[[.3,.29,.2],[.35,.31,.23],[.5,.45,.35],[.24,.19,.14],[.08,.06,.045],[.06,.045,.035]],begin=data.length;
 raster((u,s)=>{const [q,y]=D[Math.round(s*5)],t=-u*TAU;return c.map((x,j)=>x+r*(q*(Math.cos(t)*a[j]+Math.sin(t)*b[j])+y*n[j]))},9,5,()=>DOF);
 for(let j=0;j<60;j++)for(let m=0;m<3;m++)data[begin+j*11+8+m]=k[j/10|0][m]}
STUK.octopus.push([zb,idx.length-zb])}
const draai=(P,a,b,M,uv,hand=.012)=>raster((u,s)=>{const t=(u-.5)*TAU,[r,y]=lijn(P,s),q=Math.max(0,r)*(1+hand*Math.sin(2*t+1)+hand*.6*Math.sin(3*t));return M([q*Math.sin(t),y,q*Math.cos(t)])},a,b,uv);
/* geblokte schaal */
await rust();
kleur=[.085,.09,.19];{const P=[[0,-.16],[.5,-.16],[.86,-.13],[.97,0],[1,.2],[.985,.27],[.95,.25],[.92,.1],[.86,.015],[.6,0],[.3,0],[0,0]];
stuk('schaal',()=>draai(P,64,44,zet(0,0,0,Math.PI/2-.3,0,.94),(u,s)=>{const r=lijn(P,s)[0],t=(u-.5)*TAU;return s>.77&&r<.9?[(210+226*r*Math.sin(t))/1024,(814+226*r*Math.cos(t))/1024]:WIT}))}
/* bal met putjes */
await rust();
{kleur=[.93,.88,.79];const M=zet(0,0,0,0,0,.95),G=[];for(let i=0;i<170;i++){const y=1-2*(i+.5)/170,r=Math.sqrt(1-y*y),t=i*2.39996;G.push([r*Math.cos(t),y,r*Math.sin(t)])}
stuk('bal',()=>raster((u,s)=>{const t=(u-.5)*TAU,h=s*Math.PI,p=[Math.sin(h)*Math.sin(t),-Math.cos(h),Math.sin(h)*Math.cos(t)];let m=0;for(const g of G)m=Math.max(m,p[0]*g[0]+p[1]*g[1]+p[2]*g[2]);const d=Math.acos(Math.min(1,m))/.135,k=1-.045*Math.max(0,1-d*d);return M(p.map(x=>x*k))},90,64,()=>WIT))}
/* hier komt de lamp van de bezoeker te staan; die is er pas als hij gebakken is */
const RUIMTE=30000;const lampBegin=data.length;
/* shaders */
await rust();
const pr=gl.createProgram(),sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)};
sh(gl.VERTEX_SHADER,`attribute vec3 p,n,k;attribute vec2 t;uniform mat3 R;varying vec3 N,W,C,O;varying vec2 T;
void main(){vec3 q=R*p;N=R*n;W=q;T=t;C=k;O=p;gl_Position=vec4(q.xy*.9,-q.z*.4,1.-q.z*.1);}`);
sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 N,W,C,O;varying vec2 T;uniform sampler2D m;uniform vec2 gr;
float vak(vec3 r,vec3 d,vec3 x,vec2 g){float z=dot(r,d);vec3 y=cross(d,x);vec2 q=vec2(dot(r,x),dot(r,y))/max(z,.01);vec2 e=smoothstep(g,g*.35,abs(q));return z>0.?e.x*e.y:0.;}
void main(){vec3 n=normalize(N),v=normalize(vec3(-W.xy*.12,1.));
n=normalize(n+.018*vec3(sin(O.y*23.+O.z*11.),sin(O.x*19.-O.z*13.),sin(O.x*17.+O.y*9.)));
vec3 k=texture2D(m,T).rgb*C;k=k*k*1.12;
vec3 l=normalize(vec3(-.45,.65,.8)),lr=normalize(vec3(-.5,.75,.42)),l2=normalize(vec3(.8,.25,.35));
float w=smoothstep(-.35,1.,dot(n,l)),w2=max(dot(n,l2),0.);
vec3 r=reflect(-v,n);float f=.04+.6*pow(1.-max(dot(n,v),0.),4.);
f*=mix(1.,.28,step(.97,T.x));vec3 om=mix(vec3(.05,.045,.04),vec3(.3,.29,.28),smoothstep(-.3,.9,r.y));
om+=vec3(1.,.97,.92)*vak(r,lr,normalize(vec3(.83,.55,0.)),vec2(.36,.46))*16.;
om+=vec3(1.,.85,.68)*vak(r,normalize(vec3(.85,.3,.42)),vec3(0.,1.,0.),vec2(.9,.16))*6.;
float grond=mix(.42,1.,smoothstep(gr.x,gr.y,O.y));
vec3 c=k*(vec3(.19,.185,.19)+vec3(1.12,1.07,1.)*w+vec3(1.,.8,.6)*w2*.3)*grond+om*f*mix(.6,1.,grond);
c=c/(1.+c*.18);gl_FragColor=vec4(sqrt(c),1.);}`);
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
const tx=document.createElement('canvas');tx.width=tx.height=1024;const c2=tx.getContext('2d');c2.drawImage(im,0,0);
const plak=()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tx);gl.generateMipmap(gl.TEXTURE_2D)};gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());plak();
for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
{const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4)}
gl.enable(gl.DEPTH_TEST);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,(data.length+RUIMTE*11)*4,gl.DYNAMIC_DRAW);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(data));
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
[['p',0,3],['n',12,3],['t',24,2],['k',32,3]].forEach(([n,o,g])=>{const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,g,gl.FLOAT,false,44,o)});
const uR=gl.getUniformLocation(pr,'R'),ugr=gl.getUniformLocation(pr,'gr');
/* wat elk stuk doet terwijl het langskomt: draaien, kantelen, rollen en hoeveel het voor- of achterloopt */
const GANG={octopus:{y:1.1,x:.45,z:-.22,d:.26},tegel:{y:-1,z:.16,d:.16},controller:{y:1.1,x:.35,z:-.3,d:-.22},lijst:{y:1,z:-.14,d:.2},schaal:{y:-.5,z:2.6,d:-.14},bal:{},lamp:{y:.9}};
const plekken=[...document.querySelectorAll('.stuk')].map(el=>{const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');el.append(c);return{el,c,k:c.getContext('2d'),n:el.dataset.stuk,g:GANG[el.dataset.stuk],p:0,sleep:0,naar:0,ziet:false,oud:''}});
const teken=o=>{if(dood||gl.isContextLost())return;const D=Math.min(2,devicePixelRatio||1),S=Math.min(1400,Math.round(o.el.clientWidth*D)),delen=STUK[o.n];if(!S||!delen)return;
 const {y=0,x=0,z=0}=o.g,a=o.p*y+o.sleep,b=.27+o.p*x,r=o.n=='bal'?o.rol||0:o.p*z,sl=[S,a.toFixed(4),b.toFixed(4),r.toFixed(4),o.n=='lamp'?lampNr:0].join();if(sl==o.oud)return;o.oud=sl;
 if(cv.width<S||cv.height<S)cv.width=cv.height=S;if(o.c.width!=S)o.c.width=o.c.height=S;
 const [ca,sa,cb,sb,cr,sr]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(r),Math.sin(r)],A=[ca,0,-sa,0,1,0,sa,0,ca],B=[1,0,0,0,cb,sb,0,-sb,cb],C=[cr,sr,0,-sr,cr,0,0,0,1],maal=(P,Q)=>Array.from({length:9},(_,i)=>{const k=i/3|0,j=i%3;return P[j]*Q[k*3]+P[3+j]*Q[k*3+1]+P[6+j]*Q[k*3+2]});
 gl.viewport(0,cv.height-S,S,S);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(uR,false,maal(C,maal(B,A)));gl.uniform2f(ugr,...(o.n=='octopus'?GROND:[-9,-8]));
 for(const [b,n] of delen)gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,b*2);
 o.k.clearRect(0,0,S,S);o.k.drawImage(cv,0,0,S,S,0,0,S,S);o.el.classList.add('live')};
let loopt=false,vorig=0,lampNr=0,dood=false;
/* de bal begint precies waar de foto hem laat zien en is aan de overkant als de rand bovenin beeld komt */
const s0=o=>o.el.offsetHeight*1.4;
/* pakt het toestel de 3D-kaart af, bijvoorbeeld na wisselen van app, dan komen de foto's terug in plaats van lege plekken */
cv.addEventListener('webglcontextlost',()=>{dood=true;for(const o of plekken)o.el.classList.remove('live')});
/* er wordt alleen getekend wat in beeld is en verandert */
const lus=t=>{const dt=Math.max(1,Math.min(50,t-vorig));vorig=t;let bezig=false;const H=innerHeight,W=innerWidth;
 for(const o of plekken){if(!o.ziet)continue;const h=o.el.parentElement.getBoundingClientRect(),m=h.top+o.el.offsetTop+o.el.offsetHeight/2,doel=stil?0:o.n=='octopus'||o.n=='lamp'?scrollY/H:o.n=='bal'?Math.max(0,Math.min(1,scrollY/Math.max(1,scrollY+h.top-s0(o)))):Math.max(-1.2,Math.min(1.2,(H/2-m)/H)),na=(v,w,ms)=>Math.abs(w-v)<.0015?w:v+(w-v)*(1-Math.exp(-dt/ms));
  o.p=o.gezien?na(o.p,doel,90):doel;o.gezien=true;o.sleep=na(o.sleep,o.naar,o.vast?50:320);
  if(o.n=='bal'){const s=o.el.offsetWidth,weg=o.p*(W-s*1.6);o.el.style.translate=`${weg.toFixed(1)}px`;o.rol=-weg/(s*.43)}
  /* wat dichterbij hangt, komt groter en sneller voorbij; op een telefoon blijft het bij de tekst vandaan */
  else if(o.g.d&&!stil){o.el.style.translate=`0 ${(o.p*H*o.g.d*(W<821&&o.n!='octopus'?-.35*Math.sign(o.g.d):1)).toFixed(1)}px`;o.el.style.scale=(1+o.p*.16).toFixed(3)};
  teken(o);if(o.p!=doel||o.sleep!=o.naar)bezig=true}
 if(bezig)requestAnimationFrame(lus);else loopt=false};
const ga=()=>{if(!loopt){loopt=true;vorig=performance.now();requestAnimationFrame(lus)}};
const kijk=new IntersectionObserver(e=>{for(const x of e){const o=plekken.find(o=>o.el==x.target);o.ziet=x.isIntersecting;if(!o.ziet)o.gezien=false}ga()},{rootMargin:'25% 0px'});
for(const o of plekken){kijk.observe(o.el);let px=0;
 o.el.addEventListener('pointerdown',e=>{if(o.vast)return;o.vast=e.pointerId||1;px=e.clientX;o.el.setPointerCapture(e.pointerId)});
 o.el.addEventListener('pointermove',e=>{if(o.vast!=(e.pointerId||1))return;o.naar=1.1*Math.tanh((e.clientX-px)/o.el.clientWidth*2);ga()});
 for(const n of['pointerup','pointercancel'])o.el.addEventListener(n,e=>{if(o.vast!=(e.pointerId||1))return;o.vast=0;o.naar=0;ga()})}
addEventListener('scroll',ga,{passive:true});addEventListener('resize',ga);
/* lamp.js geeft hier de gebakken lamp van de bezoeker door: hij komt naast de octopus te staan */
self.heldLamp=L=>{const v=[],m=[],M=zet(0,-.1,0,0,.35,.86),b=basis,R=zet(0,0,0,0,.35),bij=(p,q,t,k)=>v.push(...M(p),...R(q),...t,...k);
 for(let i=0;i<L.p.length/3;i++){const u=L.uv[i*2];bij(L.p.slice(i*3,i*3+3),L.q.slice(i*3,i*3+3),u<0?WIT:[(454+u*412)/1024,(608+L.uv[i*2+1]*412)/1024],L.k.slice(i*3,i*3+3))}
 for(const i of L.i)m.push(b+i);
 const P=[[.13,.44],[.125,.5],[.085,.56],[.09,.62],[.17,.76],[.19,.88],[.13,1],[0,1.04]],c=b+L.p.length/3;for(let j=0;j<=20;j++)for(let i=0;i<=20;i++){const [r,y]=lijn(P,j/20),h=i/20*TAU,q=Math.max(0,r),g=j>7;bij([q*Math.sin(h)+L.top[0],y+L.top[1],q*Math.cos(h)+L.top[2]],[Math.sin(h)*.8,(y-.8)*2,Math.cos(h)*.8],WIT,g?[1.9,1.65,1.15]:[.2,.19,.18])}
 for(let j=0;j<20;j++)for(let i=0;i<20;i++){const k=c+j*21+i;m.push(k,k+1,k+21,k+1,k+22,k+21)}
 if(v.length/11>RUIMTE||b+v.length/11>65535)return;gl.bufferSubData(gl.ARRAY_BUFFER,lampBegin*4,new Float32Array(v));gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx.concat(m)),gl.STATIC_DRAW);STUK.lamp=[[idx.length,m.length]];lampNr++;
 c2.drawImage(L.c,450,604,420,420);plak();ga()};
if(self.lampKlaar)self.heldLamp(self.lampKlaar);
ga();
}
}
