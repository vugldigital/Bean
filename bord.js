{
/* Maak een bord: klei platdrukken, vormen, bakken en er dan tattoos op zetten. Alles blijft in de browser.
   Een klein WebGL-canvas buiten beeld tekent de klei; het zichtbare canvas zet daar de inkt overheen. */
const $=i=>document.getElementById(i),cv=$('bord'),c=cv.getContext('2d'),S=1080,H=S/2,TAU=Math.PI*2,STUUR=$('stuur').textContent,KEY='bord-v2',N=96,M=44;
const stil=matchMedia('(prefers-reduced-motion:reduce)').matches,mix=(a,b,t)=>a+(b-a)*t,tussen=(a,b,x)=>Math.max(a,Math.min(b,x));
const ids=['pioen','lotus','vogel','veer','schedel','boom','vaasje'],beeld={},klaar={};
const vers=()=>({stap:0,plat:0,rand:Array.from({length:N},(_,i)=>1+.035*Math.sin(2*i*TAU/N+1)+.025*Math.sin(3*i*TAU/N)),deuk:[[-.3,-.25,.05],[.35,.1,-.05],[-.1,.45,.04]],werk:[]});
let b=vers(),keuze='pioen',bezig=null,greep=null;
try{const w=JSON.parse(sessionStorage.getItem(KEY));if(w&&w.rand?.length==N&&w.rand.every(Number.isFinite)&&Array.isArray(w.werk)&&Array.isArray(w.deuk)&&[0,1,2].includes(w.stap)&&Number.isFinite(w.plat)){b=w;b.werk=b.werk.filter(x=>x&&(x.p||ids.includes(x.id)))}}catch{}
/* wat er te zien is loopt soepel achter de echte stand aan */
const KANTEL=[.92,.62,0],doel=()=>({plat:b.plat,kantel:KANTEL[b.stap],glazuur:b.stap==2?1:0}),nu=doel();

/* vorm: straal per hoek en een doorsnede van klomp naar bord, als [straal,hoogte] */
const KLOMP=[[0,.6],[.25,.59],[.5,.55],[.72,.45],[.88,.3],[.97,.13],[1,.07],[.97,.02],[.88,0],[.7,0]],
 BORD=[[0,.045],[.3,.045],[.62,.055],[.76,.1],[.9,.165],[.975,.18],[1,.15],[.98,.11],[.9,.04],[.7,0]];
const lijn=(P,s)=>{const x=Math.min(.99999,s)*(P.length-1),k=x|0,t=x-k,g=i=>P[tussen(0,P.length-1,i)],[p,q,r,o]=[g(k-1),g(k),g(k+1),g(k+2)];return q.map((_,i)=>q[i]+.5*t*(r[i]-p[i]+t*(2*p[i]-5*q[i]+4*r[i]-o[i]+t*(3*(q[i]-r[i])+o[i]-p[i]))))};
const basis=f=>mix(.5,.84,f),straal=(h,f=b.plat)=>{const x=((h/TAU%1)+1)%1*N,i=x|0;return Math.min(.95,basis(f)*mix(b.rand[i%N],b.rand[(i+1)%N],x-i))};
const omtrek=(k,in_)=>{k.beginPath();for(let i=0;i<=N*2;i++){const h=i*TAU/N/2,r=straal(h)*H-in_;k.lineTo(r*Math.cos(h),r*Math.sin(h))}k.closePath()};

/* de klei zelf */
const gc=document.createElement('canvas');let gl=null,ug,uz;
const start=()=>{gc.width=gc.height=S;const g=gc.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!g)return;
 const pr=g.createProgram(),sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);g.attachShader(pr,x)};
 sh(g.VERTEX_SHADER,`attribute vec3 p,n,o;uniform vec2 k;varying vec3 N,O;void main(){N=n;O=o;gl_Position=vec4(p.x,p.y,-p.z*.4,1.);}`);
 sh(g.FRAGMENT_SHADER,`precision highp float;varying vec3 N,O;uniform float g;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(N+vec3(r(O.xy*26.)-.5,r(O.yx*26.+9.)-.5,0.)*.2*(1.-g)),l=normalize(vec3(-.55,.6,.7)),v=vec3(0,0,1);
float w=smoothstep(-.35,1.,dot(n,l)),s=max(dot(n,normalize(l+v)),0.),f=pow(1.-max(n.z,0.),3.);
vec3 klei=mix(vec3(.6,.54,.48),vec3(.69,.63,.565),r(O.xy*9.)*.7+r(O.xy*60.)*.3)*mix(.42,1.12,w)+pow(s,18.)*.09;
float cel=h(floor(O.xy*22.)),sp=step(.972,cel)*(1.-smoothstep(.1,.24,length(fract(O.xy*22.)-.5)));
vec3 wit=mix(vec3(.985,.965,.925),vec3(.42,.33,.27),sp*.5)*mix(.5,1.05,w)+pow(s,70.)*.45+f*.06;
gl_FragColor=vec4(mix(klei,wit,smoothstep(.35,1.,g))+vec3(1.,.5,.12)*g*(1.-g)*2.2*(.35+.65*w),1.);}`);
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return;g.useProgram(pr);
 const ix=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
 [['p',0],['n',12],['o',24]].forEach(([n,o])=>{const q=g.getAttribLocation(pr,n);if(q<0)return;g.enableVertexAttribArray(q);g.vertexAttribPointer(q,3,g.FLOAT,false,36,o)});
 g.enable(g.DEPTH_TEST);ug=g.getUniformLocation(pr,'g');gl=g;uz=ix.length};
gc.addEventListener('webglcontextlost',()=>{gl=null});
const buf=new Float32Array((N+1)*(M+1)*9),pt=new Float32Array((N+1)*(M+1)*3);
const klei=()=>{const f=nu.plat,co=Math.cos(nu.kantel),si=Math.sin(nu.kantel),W=N+1,zak=.24*(1-f)*si;
 for(let j=0;j<=M;j++){const s=Math.max(.0004,j/M),A=lijn(KLOMP,s),B=lijn(BORD,s),q=mix(A[0],B[0],f),z=mix(A[1],B[1],f);
  for(let i=0;i<=N;i++){const h=i*TAU/N,r=q*straal(h,f),ux=q*Math.cos(h),uy=q*Math.sin(h);let d=0;
   if(s<.62)for(const [x,y,a] of b.deuk){const e=((ux-x)**2+(uy-y)**2)*16;if(e<6)d+=a*Math.exp(-e)}
   const k=(j*W+i)*3,Z=Math.max(.012,z-d*mix(1,.3,f)*Math.min(1,(.62-s)*8));pt[k]=r*Math.cos(h);pt[k+1]=-r*Math.sin(h);pt[k+2]=s<.62?Z:z}}
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const at=(i,j)=>(tussen(0,M,j)*W+(i+N)%N)*3,a=at(i-1,j),e=at(i+1,j),u=at(i,j-1),v=at(i,j+1),k=(j*W+i)*3,o=(j*W+i)*9;
  const x1=pt[e]-pt[a],y1=pt[e+1]-pt[a+1],z1=pt[e+2]-pt[a+2],x2=pt[v]-pt[u],y2=pt[v+1]-pt[u+1],z2=pt[v+2]-pt[u+2];
  let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const x=pt[k],y=pt[k+1],z=pt[k+2];
  buf[o]=x;buf[o+1]=y*co+z*si-zak;buf[o+2]=z*co-y*si;buf[o+3]=nx;buf[o+4]=ny*co+nz*si;buf[o+5]=nz*co-ny*si;buf[o+6]=x/basis(f);buf[o+7]=y/basis(f);buf[o+8]=z}
 gl.viewport(0,0,S,S);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);gl.uniform1f(ug,nu.glazuur);gl.drawElements(gl.TRIANGLES,uz,gl.UNSIGNED_SHORT,0)};

/* inkt: tattoos, kwast en een rand die de vorm volgt */
const laad=id=>beeld[id]??=new Promise(ok=>{const s=$(id),v=s.getAttribute('viewBox'),im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);
 im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="720" viewBox="${v}">${s.innerHTML}</svg>`)});
const inkt=k=>{k.save();omtrek(k,30);k.clip();k.lineCap=k.lineJoin='round';
 for(const w of b.werk){if(w.p){k.strokeStyle=k.fillStyle='#111';k.lineWidth=w.d;k.beginPath();if(w.p.length<2){k.arc(w.p[0][0],w.p[0][1],w.d/2,0,TAU);k.fill();continue}
   k.moveTo(...w.p[0]);for(let i=1;i<w.p.length-1;i++){const a=w.p[i],e=w.p[i+1];k.quadraticCurveTo(a[0],a[1],(a[0]+e[0])/2,(a[1]+e[1])/2)}k.lineTo(...w.p[w.p.length-1]);k.stroke()}
  else if(klaar[w.id]){k.save();k.translate(w.x,w.y);k.rotate(w.r);k.drawImage(klaar[w.id],-w.s/2,-w.s*.6,w.s,w.s*1.2);k.restore()}}
 k.restore();
 k.strokeStyle=k.fillStyle='#111';k.lineJoin='round';k.lineWidth=13;omtrek(k,13);k.stroke();k.lineWidth=5;omtrek(k,46);k.stroke();
 for(let i=0;i<48;i++){const a=i*TAU/48,r=straal(a)*H-30;k.beginPath();k.arc(r*Math.cos(a),r*Math.sin(a),6,0,TAU);k.fill()}};
const bord=k=>{k.save();k.shadowColor='#0008';k.shadowBlur=34;k.shadowOffsetY=16;
 if(gl){klei();k.drawImage(gc,-H,-H)}
 else{const g=k.createRadialGradient(-150,-190,40,0,0,500);g.addColorStop(0,nu.glazuur>.5?'#fff':'#b5a798');g.addColorStop(1,nu.glazuur>.5?'#d5cdc0':'#7d7166');k.fillStyle=g;omtrek(k,0);k.fill()}
 k.restore();
 if(b.stap==2&&nu.kantel<.02){k.save();k.globalAlpha=tussen(0,1,nu.glazuur*4-3);inkt(k);k.restore()}};
const teken=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,S,S);c.translate(H,H);bord(c)};
let loopt=false,vorig=0;
const lus=t=>{const dt=tussen(0,50,t-vorig),d=doel();vorig=t;let bezet=false;
 for(const [k,ms] of[['plat',90],['kantel',260],['glazuur',420]]){const v=d[k]-nu[k];if(stil||Math.abs(v)<.004)nu[k]=d[k];else{nu[k]+=v*(1-Math.exp(-dt/ms));bezet=true}}
 teken();if(bezet)requestAnimationFrame(lus);else loopt=false};
const ga=()=>{if(!loopt){loopt=true;vorig=performance.now();requestAnimationFrame(lus)}};

/* knoppen en tekst per stap */
const TIP=['Wrijf de klei plat.','Trek aan de rand voor je eigen vorm.','Tik op een tattoo en versleep hem.'];
const toon=()=>{[...$('stappen').children].forEach((x,i)=>{x.classList.toggle('af',i<b.stap);i==b.stap?x.firstChild.setAttribute('aria-current','step'):x.firstChild.removeAttribute('aria-current')});
 if($('tip').textContent!=TIP[b.stap])$('tip').textContent=TIP[b.stap];
 $('leeg').hidden=b.stap>0||b.plat>0;$('verder').hidden=b.stap==2;$('verder').textContent=b.stap?'Klaar, nu de beelden':'Maak hem plat';$('kleuren').hidden=b.stap<2;
 $('terug').disabled=!b.werk.length;$('stuur').hidden=!b.werk.length;cv.classList.toggle('stempel',b.stap==2);cv.classList.toggle('kwasten',b.stap==2&&keuze=='kwast');
 cv.setAttribute('aria-label',['Een klomp klei. Druk op Enter om te kneden','Jouw bord van klei. Druk op Enter om de rand te vormen','Jouw bord. Druk op Enter om de gekozen tattoo erop te zetten'][b.stap])};
const bewaar=()=>{toon();ga();try{sessionStorage.setItem(KEY,JSON.stringify(b))}catch{}
 $('status').textContent='';$('dm').hidden=true;$('stuur').textContent=STUUR;
 /* de octopus houdt het bord van de bezoeker vast */
 if(b.werk.length){const o=document.createElement('canvas');o.width=o.height=1024;const k=o.getContext('2d');k.translate(512,512);k.scale(512/H,512/H);inkt(k);self.octopusBord?.(o,h=>straal(h))}};

/* kneden */
const plek=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*S-H,(e.clientY-r.top)/r.height*S-H]};
const opklei=e=>{const [x,y]=plek(e);return[x/H,(y/H+(b.stap?.06:.1))/Math.cos(KANTEL[b.stap])]};
const trek=(h,d,breed)=>{for(let i=0;i<N;i++){let v=Math.abs(i*TAU/N-((h%TAU)+TAU)%TAU);v=Math.min(v,TAU-v);b.rand[i]=+tussen(.62,1.13,b.rand[i]+d*Math.exp(-v*v/breed)).toFixed(4)}};
const duw=(x,y,kracht)=>{const s=basis(b.plat);b.deuk.push([+(x/s).toFixed(3),+(y/s).toFixed(3),kracht]);if(b.deuk.length>18)b.deuk.shift()};
const platter=d=>{b.plat=b.plat+d>.92?1:b.plat+d;if(b.plat>=1&&b.stap==0){b.stap=1;greep=null}};
/* een vinger op de klei kneedt, een vinger ernaast scrolt de pagina */
cv.addEventListener('touchstart',e=>{const t=e.touches[0],[x,y]=opklei(t);if(e.touches.length==1&&Math.hypot(x,y)<straal(Math.atan2(y,x))*(b.stap==2?1:1.25))e.preventDefault()},{passive:false});
cv.addEventListener('pointerdown',e=>{if(b.stap==2||e.button)return;cv.setPointerCapture(e.pointerId);const [x,y]=opklei(e),r=Math.hypot(x,y),R=straal(Math.atan2(y,x));greep={x,y,x0:x,y0:y,rand:b.stap==1&&r>R*.68,weg:0};if(r>R*1.45)greep=null});
cv.addEventListener('pointermove',e=>{if(!greep||b.stap==2)return;const [x,y]=opklei(e),dx=x-greep.x,dy=y-greep.y,w=Math.hypot(dx,dy);if(w<.012)return;
 const h=Math.atan2(y,x),uit=dx*Math.cos(h)+dy*Math.sin(h);greep.weg+=w;
 if(greep.rand)trek(h,uit/basis(1),.1);
 else{trek(h,uit*(b.stap?.22:.3),.3);if(greep.weg>.16){greep.weg=0;duw(x,y,.05)}}
 greep.x=x;greep.y=y;if(!b.stap)platter(w*.5);toon();ga()});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(greep){if(n=='pointerup'&&greep.x==greep.x0&&greep.y==greep.y0&&!greep.rand){duw(greep.x,greep.y,.07);if(!b.stap)platter(.28)}greep=null;bewaar()}
 else if(b.stap<2)bewaar()});
const naar=s=>{b.stap=s;b.plat=s?1:0;greep=null;bewaar()};
$('verder').addEventListener('click',()=>naar(b.stap+1));
[...$('stappen').children].forEach((x,i)=>x.firstChild.addEventListener('click',()=>naar(i)));

/* tattoos en kwast */
const maat=()=>+$('maat').value,rond=p=>p.map(Math.round);
const stempel=(x,y)=>{if(Math.hypot(x,y)>straal(Math.atan2(y,x))*H-30)return;b.werk.push({id:keuze,x,y,r:+(Math.random()*.5-.25).toFixed(2),s:maat()*3.6});bewaar()};
/* tikken zet een tattoo neer, slepen verplaatst hem */
let pak=null;
cv.addEventListener('pointerdown',e=>{if(b.stap<2||keuze=='kwast'||e.button)return;cv.setPointerCapture(e.pointerId);const [x,y]=plek(e);pak={x,y,w:b.werk.findLast(w=>w.id&&Math.hypot(w.x-x,w.y-y)<Math.max(60,w.s*.45)),los:false};if(pak.w){pak.dx=pak.w.x-x;pak.dy=pak.w.y-y}});
cv.addEventListener('pointermove',e=>{if(!pak)return;const [x,y]=plek(e);if(Math.hypot(x-pak.x,y-pak.y)>14)pak.los=true;if(pak.los&&pak.w){const X=x+pak.dx,Y=y+pak.dy,h=Math.atan2(Y,X),r=Math.min(Math.hypot(X,Y),straal(h)*H-40);pak.w.x=Math.round(r*Math.cos(h));pak.w.y=Math.round(r*Math.sin(h));ga()}});
cv.addEventListener('pointerup',()=>{if(!pak)return;const p=pak;pak=null;if(p.los){if(p.w)bewaar()}else stempel(Math.round(p.x),Math.round(p.y))});
cv.addEventListener('pointercancel',()=>{if(pak?.los)bewaar();pak=null});
$('maat').addEventListener('input',()=>{const w=b.werk[b.werk.length-1];if(w){if(w.p)w.d=Math.round(maat()*.22);else w.s=maat()*3.6;ga()}});
$('maat').addEventListener('change',()=>{if(b.werk.length)bewaar()});
/* een gekozen tattoo komt meteen op een vrije plek */
const PLEK=[[0,0],[-250,-40],[250,-40],[0,-270],[0,270],[-190,200],[190,200],[-190,-220],[190,-220]];
const zetNeer=()=>{let v=null;for(const [x,y] of PLEK){const h=Math.atan2(y,x),k=Math.min(1,straal(h)/.86);if(!b.werk.some(w=>w.id&&Math.hypot(w.x-x*k,w.y-y*k)<150)){v=[x*k,y*k];break}}
 v??=[Math.random()*400-200,Math.random()*400-200];stempel(...rond(v))};
cv.addEventListener('keydown',e=>{if(e.key!='Enter'&&e.key!=' ')return;e.preventDefault();const a=Math.random()*TAU,q=Math.random()*250;
 if(b.stap==0){duw(.2*Math.cos(a),.2*Math.sin(a),.06);trek(a,.05,.3);platter(.3);bewaar()}else if(b.stap==1){trek(a,Math.random()<.6?.09:-.1,.12);bewaar()}else if(keuze!='kwast')stempel(Math.round(q*Math.cos(a)),Math.round(q*Math.sin(a)))});
cv.addEventListener('pointerdown',e=>{if(b.stap<2||keuze!='kwast'||e.button)return;cv.setPointerCapture(e.pointerId);bezig={p:[rond(plek(e))],d:Math.round(maat()*.22)};b.werk.push(bezig);ga()});
cv.addEventListener('pointermove',e=>{if(!bezig)return;const q=rond(plek(e)),l=bezig.p[bezig.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>5){bezig.p.push(q);ga()}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(bezig){bezig=null;bewaar()}});
$('doos').addEventListener('click',e=>{const k=e.target.closest('button');if(!k)return;keuze=k.dataset.id;for(const x of $('doos').children)x.setAttribute('aria-pressed',x==k);toon();if(keuze!='kwast')zetNeer()});
$('terug').addEventListener('click',()=>{b.werk.pop();bewaar()});
$('nieuw').addEventListener('click',()=>{b=vers();bewaar();cv.focus({preventScroll:true})});

/* de afbeelding: het bord op zwart, met een bijschrift */
const plaatje=()=>new Promise((ok,nee)=>{Object.assign(nu,doel());const o=document.createElement('canvas');o.width=1080;o.height=1350;const k=o.getContext('2d');k.fillStyle='#0f0d0d';k.fillRect(0,0,1080,1350);k.save();k.translate(540,560);k.scale(1.04,1.04);bord(k);k.restore();
 k.fillStyle='#f4efe6';k.textAlign='center';k.font='96px "Zacht Tattoo",sans-serif';k.fillText('ALLES KOMT GOED',540,1220);k.font='700 34px Averia,serif';k.fillText('Voor Jessie van Vugt',540,1286);o.toBlob(x=>x?ok(x):nee(new Error('leeg')),'image/png')});
$('later').addEventListener('click',()=>{$('dm').hidden=true});
$('stuur').addEventListener('click',async()=>{const st=$('status');st.textContent='';
 /* de ClipboardItem krijgt een belofte, zodat het ook in Safari nog bij de klik hoort */
 const belofte=plaatje(),mobiel=matchMedia('(pointer:coarse)').matches;let tekst='';
 try{
  if(mobiel&&navigator.canShare){const f=new File([await belofte],'mijn-bord.png',{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f]});tekst='Bewaard? Stuur je bord dan mee in je DM.'}}
  if(!tekst&&self.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':belofte})]);tekst='Je bord is gekopieerd. Plak het in je DM.'}
 }catch(e){if(e.name=='AbortError')return}
 if(!tekst){try{const u=URL.createObjectURL(await belofte),a=document.createElement('a');a.href=u;a.download='mijn-bord.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),9e3);tekst='Je bord staat bij je downloads. Lukt dat niet? Maak dan een screenshot.'}catch{tekst='Maak een screenshot van je bord en stuur die mee.'}}
 st.textContent=tekst;$('dm').hidden=false;$('stuur').textContent='Nog een keer opslaan';$('open').focus({preventScroll:true})});
toon();
/* pas opbouwen als dit deel bijna in beeld komt */
const kijk=new IntersectionObserver(async e=>{if(!e.some(x=>x.isIntersecting))return;kijk.disconnect();start();ga();await Promise.all(ids.map(async i=>{klaar[i]=await laad(i)}));b.werk.length?bewaar():ga()},{rootMargin:'600px'});kijk.observe(cv);
}
