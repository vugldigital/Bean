{
/* Keramieken octopus met bord, kopjes en lampenhouder: handgemaakte meshes in kale WebGL, tattoos als textuur.
   Het beeld staat stil. Slepen draait het een stukje, daarna veert het terug. */
const box=document.getElementById('klei'),cv=document.getElementById('beeld'),knop=document.getElementById('licht'),stil=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:/[?&]foto/.test(location.search)});
if(gl){const s=()=>self.requestIdleCallback?requestIdleCallback(start,{timeout:1500}):setTimeout(start,200);document.readyState=='complete'?s():addEventListener('load',s)}
async function start(){
const TAU=Math.PI*2,Z=.455,data=[],idx=[];let basis=0;
/* raster van punten f(u,s); uv geeft textuurplek en soort: 0 tattoo, 1 glazuur, 2 lamp */
const raster=(f,a,b,uv,dicht=true)=>{const p=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)p.push(f(i/a,j/b));
 const g=(i,j)=>p[Math.max(0,Math.min(b,j))*(a+1)+(i+a)%a];
 for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const A=g(i-1,j),B=g(i+1,j),C=g(i,j-1),D=g(i,j+1),e=B.map((x,k)=>x-A[k]),h=D.map((x,k)=>x-C[k]);
  let n=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]],l=Math.hypot(...n);
  if(l<1e-7){const q=g(0,j==0?1:b-1),r=p[j*(a+1)],m=g(a>>1,j==0?1:b-1),c=q.map((x,k)=>r[k]-(x+m[k])/2);n=c;l=Math.hypot(...c)||1}
  data.push(...p[j*(a+1)+i],n[0]/l,n[1]/l,n[2]/l,...uv(i/a,j/b))}
 for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=basis+j*(a+1)+i;idx.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}
 basis+=(a+1)*(b+1)};
/* vloeiende lijn door steunpunten */
const lijn=(P,s)=>{const x=Math.min(.99999,s)*(P.length-1),k=x|0,t=x-k,g=i=>P[Math.max(0,Math.min(P.length-1,i))],[a,b,c,d]=[g(k-1),g(k),g(k+1),g(k+2)];return b.map((_,i)=>b[i]+.5*t*(c[i]-a[i]+t*(2*a[i]-5*b[i]+4*c[i]-d[i]+t*(3*(b[i]-c[i])+d[i]-a[i]))))};
/* gedraaide vorm uit een profiel [straal,hoogte], met wat handwerk erin */
const draai=(P,a,b,plaats,uv,hand=.03)=>raster((u,s)=>{const t=(u-.5)*TAU,[r,y]=lijn(P,s),q=Math.max(0,r)*(1+hand*Math.sin(2*t+y*3+plaats.z)+hand*.5*Math.sin(3*t-y*5)),x=[q*Math.sin(t),y,q*Math.cos(t)];return plaats(x)},a,b,uv);
const zet=(x,y,z,kx=0,kz=0)=>{const a=Math.cos(kx),b=Math.sin(kx),c=Math.cos(kz),d=Math.sin(kz),f=p=>{const Y=p[1]*a-p[2]*b,W=p[1]*b+p[2]*a;return[p[0]*c-Y*d+x,p[0]*d+Y*c+y,W+z]};Object.defineProperty(f,'z',{value:x*3});return f};
const buis=(P,r,a,b,uv,rol=0)=>{const M=60,c=[],T=[],N=[];for(let i=0;i<=M;i++)c.push(lijn(P,i/M));
 for(let i=0;i<=M;i++){const e=c[Math.min(M,i+1)].map((x,k)=>x-c[Math.max(0,i-1)][k]),l=Math.hypot(...e)||1;T.push(e.map(x=>x/l));
  let v=i?N[i-1]:[0,-1,.35];const d=v[0]*T[i][0]+v[1]*T[i][1]+v[2]*T[i][2];v=v.map((x,k)=>x-d*T[i][k]);const m=Math.hypot(...v)||1;N.push(v.map(x=>x/m))}
 raster((u,s)=>{const i=Math.round(s*M),t=T[i],z=N[i],w=[t[1]*z[2]-t[2]*z[1],t[2]*z[0]-t[0]*z[2],t[0]*z[1]-t[1]*z[0]],h=(u-.5+rol)*TAU,q=r(s);return c[i].map((x,k)=>x+q*(Math.cos(h)*z[k]+Math.sin(h)*w[k]))},a,b||M,uv)};
const glazuur=()=>[0,0,1];
/* kop */
draai([[.3,-.7],[.5,-.6],[.53,-.42],[.55,-.2],[.62,.05],[.76,.38],[.84,.75],[.8,1.06],[.64,1.34],[.42,1.52],[.2,1.61],[0,1.64]],72,56,Object.assign(p=>[p[0]+.05*p[1]*p[1],p[1],p[2]*.96-.1*Math.max(0,p[1])],{z:0}),(u,s)=>[u,.5+.5*Math.max(0,Math.min(1,(HOOG(s)+.62)/2.26)),0]);
function HOOG(s){return lijn([[-.7],[-.6],[-.42],[-.2],[.05],[.38],[.75],[1.06],[1.34],[1.52],[1.61],[1.64]],s)[0]}
/* armen */
const arm=(P,rol=0,r0=.225)=>buis(P,s=>(r0*(1-s)**.8+.048)*(s>.97?Math.sqrt(Math.max(0,1-((s-.97)/.03)**2)):1),18,60,(u,s)=>[.5+.496*s+.002,.004+.242*u,0],rol);
arm([[-.28,-.5,.05],[-.85,-.78,.2],[-1.42,-.45,.1],[-1.55,.2,.12],[-1.4,.7,.24],[-1.25,.95,.24]],.1);
arm([[.28,-.5,0],[.85,-.7,.05],[1.2,-.25,0],[1.02,.32,.02],[1.18,.78,.05],[1.5,.74,.16],[1.52,.5,.24]],-.1);
arm([[.32,-.52,.2],[.8,-.98,.45],[1.35,-1.05,.5],[1.74,-.78,.42],[1.55,-.5,.46],[1.22,-.52,.52],[1.12,-.68,.6]],.05);
arm([[-.32,-.52,.25],[-.75,-1.02,.5],[-1.3,-1.12,.56],[-1.68,-.92,.5],[-1.5,-.68,.52],[-1.2,-.7,.6],[-1.1,-.86,.68]],-.05);
arm([[-.16,-.55,.34],[-.3,-.98,.72],[-.58,-1.14,.95],[-.72,-1.1,1.22],[-.48,-1.06,1.4],[-.26,-1.08,1.26],[-.36,-1.1,1.12]],.2,.19);
arm([[.16,-.55,.34],[.24,-1,.74],[.44,-1.16,1.02],[.8,-1.14,1.16],[1.02,-1.08,.98],[.88,-1.06,.8],[.72,-1.08,.88]],-.2,.19);
arm([[-.28,-.52,-.2],[-.85,-1,-.4],[-1.5,-1.12,-.35],[-1.95,-1,-.15],[-1.98,-.74,-.08],[-1.8,-.68,-.05]]);
arm([[.28,-.52,-.2],[.9,-1,-.4],[1.5,-1.14,-.3],[1.98,-1.05,-.1],[2.02,-.8,0],[1.84,-.72,.02]]);
/* bord: de bovenkant kijkt naar voren */
let bordOp;{const P=[[0,-.05],[.3,-.05],[.36,-.09],[.42,-.04],[.62,.03],[.72,.09],[.71,.13],[.6,.08],[.42,.03],[.2,.015],[0,.015]],R=.74,M=zet(-1.34,1.02,.46,Math.PI/2-.12,.06);
/* w geeft de straal per hoek, zodat het bord van een bezoeker zijn eigen vorm houdt */
bordOp=w=>{const maat=u=>w?w(Math.PI/2-(u-.5)*TAU)/.95:1;raster((u,s)=>{const [r,y]=lijn(P,s),t=(u-.5)*TAU,q=Math.max(0,r)*maat(u)*(1+(w?0:.018*Math.sin(2*t+y*3+M.z)));return M([q*Math.sin(t),y,q*Math.cos(t)])},64,50,
 (u,s)=>{const r=lijn(P,s)[0]/(w?.72:R)*(w?maat(u)*.95:1)*.25,t=(u-.5)*TAU;return s>.6?[.25+r*Math.sin(t),.25-r*Math.cos(t),0]:[0,0,1]})}}
const bordBegin=data.length;bordOp();const bordEind=data.length;
/* kopjes */
const kop=(x,y,z,kz,draaiing,oor)=>{const M=zet(x,y,z,.05,kz),P=[[0,0],[.2,0],[.25,.03],[.3,.16],[.33,.34],[.335,.52],[.31,.55],[.285,.5],[.27,.3],[.2,.08],[0,.06]];
 draai(P,44,44,M,(u,s)=>{const h=lijn(P,s)[1];return s<.56?[.5+.5*((u*.998+draaiing)%1),.25+.25*Math.min(.99,h/.55),0]:[0,0,1]},.035);
 buis([[oor*.3,.42,0],[oor*.47,.46,0],[oor*.56,.3,0],[oor*.44,.14,0],[oor*.27,.14,0]].map(M),()=>.042,12,60,glazuur)};
kop(1.42,-.36,.5,-.06,0,1);kop(-1.4,-.54,.58,.07,.3,-1);
/* lampenhouder met peer */
{const M=zet(1.27,.9,.07,0,-.06);draai([[0,-.02],[.27,-.02],[.31,.03],[.24,.08],[.13,.12],[.11,.2],[.17,.27],[.19,.36],[.17,.42],[.13,.41],[.12,.3],[0,.3]],40,40,M,glazuur,.04);
draai([[.09,.36],[.1,.42],[.14,.5],[.22,.62],[.23,.72],[.17,.83],[.08,.88],[0,.89]],36,28,M,()=>[0,0,2],0)}
/* shaders */
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)},pr=gl.createProgram();
sh(gl.VERTEX_SHADER,`attribute vec3 p,n,t;uniform float a;varying vec3 N,W,T,O,L;
void main(){float c=cos(a),d=sin(a);mat3 R=mat3(c,0.,-d,0.,1.,0.,d,0.,c),K=mat3(1.,0.,0.,0.,.985,.174,0.,-.174,.985);
vec3 q=K*(R*p);N=K*(R*n);W=q;T=t;O=p;L=n;gl_Position=vec4(q.x*${Z},q.y*${Z}-.06,-q.z*.1,1.-q.z*.08);}`);
sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 N,W,T,O,L;uniform sampler2D m;uniform float aan;
float h(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}
void main(){vec3 n=normalize(N),v=normalize(vec3(-W.xy*.08,1.)),l=normalize(vec3(-.5,.8,.6));
if(T.z>1.5){float r=max(dot(n,v),0.);gl_FragColor=vec4(mix(mix(vec3(.3),vec3(.75),r*r),mix(vec3(1.,.74,.36),vec3(1.,.97,.86),r),aan),1.);return;}
float inkt=texture2D(m,T.xy).a*step(T.z,.5);
vec3 cel=O*24.;float hk=h(cel),sp=step(.965,hk)*(1.-smoothstep(.12+.2*fract(hk*91.),.2+.24*fract(hk*91.),length(fract(cel)-.5)));
vec3 k=mix(mix(vec3(.965,.94,.895),vec3(.4,.3,.24),sp*.4),vec3(.05,.045,.045),inkt);
float w=smoothstep(-.45,.95,dot(n,l)),f=pow(1.-max(dot(n,v),0.),3.),s=max(dot(n,normalize(l+v)),0.);
vec3 c=k*mix(vec3(.25,.235,.235),vec3(1.,.98,.95),w)*mix(.5,.86,aan)+vec3(.6,.58,.56)*f*.22+(pow(s,90.)*.6+pow(s,14.)*.07)*mix(.5,1.,aan);
vec3 D=vec3(1.24,1.56,.1)-O;float r2=dot(D,D);c+=k*vec3(1.,.72,.4)*max(dot(normalize(L),normalize(D))*.8+.2,0.)*1.15/(.35+r2)*aan;
gl_FragColor=vec4(c*mix(.55,1.,smoothstep(-1.35,-.7,O.y)),1.);}`);
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
/* textuur: boven de kop, linksonder het bord, rechtsonder kopjes en armen */
await document.fonts.load('60px "Alles Komt Goed"').catch(()=>{});
const tx=document.createElement('canvas');tx.width=tx.height=2048;const c=tx.getContext('2d',{willReadFrequently:true}),cache={};
/* zonder tekst in het hart: de spreuk staat al groot op het bord */
const teken1=async(id,x,y,w,hh)=>{
 if(!cache[id]){const s=document.getElementById(id),vb=s.getAttribute('viewBox'),v=vb.split(' '),im=new Image();
  im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${v[2]*3}" height="${v[3]*3}" viewBox="${vb}">${s.innerHTML.replace(/<text.*?<\/text>/g,'')}</svg>`);await im.decode();cache[id]=im}
 c.drawImage(cache[id],x-w/2,y-hh/2,w,hh)};
try{
 await teken1('lotus',1024,400,262,350);
 for(const [id,x] of [['pioen',650],['vogel',1398],['veer',300],['schedel',1750],['boom',0],['boom',2048]])await teken1(id,x,430,270,370);
 for(let i=0;i<8;i++)await teken1('kraag',128+i*256,900,257,90);
 for(const x of[470,835,1213,1578,150,1900]){await teken1('ruit',x,300,34,60);await teken1('ruit',x,600,34,60)}
 await teken1('vaasje',512,1024+600,430,516);
 await teken1('pioen',1536,1024+262,250,330);await teken1('veer',1230,1024+262,220,330);await teken1('lotus',1842,1024+262,220,330);
 for(const x of[1034,1383,1689,2038])await teken1('ruit',x,1024+262,44,80);
}catch{return}
c.strokeStyle=c.fillStyle='#000';c.lineCap='round';
/* rustig gezicht: dichte ogen en een glimlach */
for(const k of[-1,1]){const x=1024+k*132;c.lineWidth=13;c.beginPath();c.ellipse(x,690,62,44,0,.12*Math.PI,.88*Math.PI);c.stroke();c.lineWidth=9;
 for(const a of[.25,.5,.75]){const q=a*Math.PI;c.beginPath();c.moveTo(x+62*Math.cos(q),690+44*Math.sin(q));c.lineTo(x+84*Math.cos(q),690+70*Math.sin(q));c.stroke()}}
c.lineWidth=11;c.beginPath();c.ellipse(1024,758,40,28,0,.1*Math.PI,.9*Math.PI);c.stroke();
/* bord */
c.save();c.translate(512,1536);c.lineWidth=16;c.beginPath();c.arc(0,0,492,0,TAU);c.stroke();c.lineWidth=7;c.beginPath();c.arc(0,0,452,0,TAU);c.stroke();
for(let i=0;i<48;i++){const a=i*TAU/48;c.beginPath();c.arc(472*Math.cos(a),472*Math.sin(a),7,0,TAU);c.fill()}
c.font='112px "Alles Komt Goed",serif';c.textAlign='center';{const T='ALLES KOMT GOED',b=[...T].map(x=>c.measureText(x).width+4),tot=b.reduce((x,y)=>x+y);let g=-tot/2;[...T].forEach((x,i)=>{const a=(g+b[i]/2)/352;c.save();c.rotate(a);c.fillText(x,0,-318);c.restore();g+=b[i]})}
c.restore();
/* randen op de kopjes, zuignappen op de armen */
c.fillRect(1024,1036,1024,14);c.fillRect(1024,1060,1024,6);c.fillRect(1024,1494,1024,30);
for(let i=0;i<30;i++){const s=i/30,x=1024+30+s*900,ry=(20-6*s)*(1+s*1.3),rx=15-7*s;for(const k of[-1,1]){const y=1792+k*(44+26*s);c.lineWidth=5;c.beginPath();c.ellipse(x+(k>0?14:0),y,rx,ry,0,0,TAU);c.stroke();c.beginPath();c.ellipse(x+(k>0?14:0),y,rx*.35,ry*.35,0,0,TAU);c.fill()}}
c.fillRect(1998,1540,50,508);
{const d=c.getImageData(0,0,2048,2048),a=d.data;for(let i=0;i<a.length;i+=4)a[i+3]*=1-a[i]/255;c.putImageData(d,0,0)}
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tx);gl.generateMipmap(gl.TEXTURE_2D);
for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
gl.enable(gl.DEPTH_TEST);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
[['p',0],['n',12],['t',24]].forEach(([n,o])=>{const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,o)});
const ua=gl.getUniformLocation(pr,'a'),ul=gl.getUniformLocation(pr,'aan');
let hoek=0,naar=0,licht=1,wil=1,sleept=false,px=0,vorig=0,loopt=false;
const teken=()=>{const w=cv.clientWidth,h=cv.clientHeight,D=Math.min(2,devicePixelRatio||1);if(!w||!h)return;
 if(cv.width!==Math.round(w*D)||cv.height!==Math.round(h*D)){cv.width=Math.round(w*D);cv.height=Math.round(h*D)}
 const S=Math.min(cv.width,cv.height);gl.viewport((cv.width-S)/2,(cv.height-S)/2,S,S);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(ua,hoek);gl.uniform1f(ul,licht);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);box.classList.add('live')};
/* er wordt alleen getekend als er iets verandert */
const lus=t=>{const dt=Math.max(0,Math.min(50,t-vorig));vorig=t;const naartoe=(x,y,ms)=>stil||Math.abs(y-x)<.002?y:x+(y-x)*(1-Math.exp(-dt/ms));
 hoek=naartoe(hoek,naar,sleept?50:320);licht=naartoe(licht,wil,120);teken();
 if(hoek!==naar||licht!==wil)requestAnimationFrame(lus);else loopt=false};
const ga=()=>{if(!loopt){loopt=true;vorig=performance.now();requestAnimationFrame(lus)}};
const maat=new ResizeObserver(ga);maat.observe(cv);
cv.addEventListener('pointerdown',e=>{sleept=true;px=e.clientX;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!sleept)return;naar=.62*Math.tanh((e.clientX-px)/Math.min(cv.clientWidth,cv.clientHeight)*3);ga()});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{sleept=false;naar=0;ga()});
/* bord.js geeft hier het bord van de bezoeker door */
self.octopusBord=(o,w)=>{const n=data.length,m=idx.length;bordOp(w);gl.bufferSubData(gl.ARRAY_BUFFER,bordBegin*4,new Float32Array(data.slice(n)));data.length=n;idx.length=m;
 c.clearRect(0,1024,1024,1024);c.drawImage(o,0,1024,1024,1024);const d=c.getImageData(0,1024,1024,1024),a=d.data;for(let i=0;i<a.length;i+=4)a[i+3]*=1-a[i]/255;c.putImageData(d,0,1024);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tx);gl.generateMipmap(gl.TEXTURE_2D);ga()};
knop.addEventListener('click',()=>{wil=1-wil;box.classList.toggle('uit',!wil);knop.textContent=wil?'Licht uit':'Licht aan';ga()});
ga();
}
}
