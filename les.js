{
/* Je naam in de klei. Hoogte komt uit een tekening (letters en vingers), het licht rekent een shader uit. Er wordt niets opgeslagen of verstuurd. */
const $=i=>document.getElementById(i),cv=$('plak'),W=1024,H=512,stil=matchMedia('(prefers-reduced-motion:reduce)').matches;
%%FILTER%%
const doek=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d')},vorm=doek(),kras=doek();
const GLAZUUR={kopje:[.79,.47,.56],bord:[.13,.17,.4],lamp:[.93,.72,.18],octopus:[.12,.5,.26],verras:[.17,.6,.6]};
let gl,U={},vies=true,bak=0,klaar=false,vuur=0,vuurT=0,licht=[-.35,.5],naarLicht=[-.35,.5],diep=1,gekrast=false,loopt=false,vorig=0,tekst='';
const start=()=>{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return;const pr=gl.createProgram();
 for(const [t,s] of[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,`precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 l;uniform vec3 k;uniform float bak,vuur,diep;
float r1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r1(i),r1(i+vec2(1,0)),f.x),mix(r1(i+vec2(0,1)),r1(i+vec2(1,1)),f.x),f.y);}
/* een met de hand uitgerolde plak: geen rechte rand */
float rand(vec2 p){vec2 q=p+(vec2(ru(p*2.3+3.),ru(p*2.3+8.))-.5)*.13+(vec2(ru(p*7.),ru(p*7.+4.))-.5)*.025,d=abs(q)-vec2(.7,.2);return length(max(d,0.))+min(max(d.x,d.y),0.)-.2;}
float druk(vec2 v){float s=texture2D(t,v,1.5).r*2.;for(int i=0;i<8;i++){float h=float(i)*.7854;s+=texture2D(t,v+vec2(cos(h),sin(h)*2.)*(mod(float(i),2.)<.5?.0034:.0062),1.5).r;}return smoothstep(.02,.98,s*.1);}
float hoog(vec2 v){vec2 p=(v*2.-1.)*vec2(1.,.5);float e=smoothstep(0.,-.11,rand(p)),d=druk(v),w=texture2D(t,v,4.6).r;
return sqrt(e)*.075-d*.05*diep+max(w-d,0.)*.022*diep+(ru(p*5.)-.5)*.016+(ru(p*46.)-.5)*.0016*(1.-bak*.8)+(ru(vec2(p.x*9.,p.y*70.))-.5)*.0022*(1.-bak*.7);}
void main(){vec2 p=(u*2.-1.)*vec2(1.,.5);float r=rand(p),a=smoothstep(.004,-.004,r);if(a<=0.){gl_FragColor=vec4(0.);return;}
float e=.0022,h=hoog(u);vec3 n=normalize(vec3(h-hoog(u+vec2(e,0.)),(h-hoog(u+vec2(0.,e*2.))),e*2.*.55));
float d=druk(u),vl=ru(p*6.+2.),ko=ru(p*150.);
vec3 klei=mix(vec3(.50,.43,.365),vec3(.64,.56,.48),vl*.55+ko*.3+.1)*(1.-.4*d*diep),gz=k*mix(1.12,.74,smoothstep(.3,.8,vl))*(1.-.5*d);
/* aan de rand trekt het glazuur dun weg en komt de klei erdoor */
gz=mix(gz,vec3(.82,.72,.6),smoothstep(-.035,-.004,r)*.7);
vec3 c=mix(klei,gz,bak);c*=c;
vec3 L=normalize(vec3(l-p*.35,.55)),R=reflect(vec3(0.,0.,-1.),n);float w=max(dot(n,L),0.);
vec3 q=c*(vec3(.17,.16,.17)+vec3(1.55,1.46,1.34)*w)*mix(1.,.62,d*diep);
q+=vec3(1.,.97,.92)*(pow(max(dot(R,L),0.),mix(9.,70.,bak))*mix(.07,.85,bak)+pow(1.-n.z,3.)*.22*bak);
q=mix(q,vec3(1.,.3,.06)*(.35+.9*w),vuur*.85);q=q/(1.+q*.2);gl_FragColor=vec4(sqrt(q)*a,a);}`]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(x));gl.attachShader(pr,x)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){gl=null;return}gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const p=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 for(const x of['l','k','bak','vuur','diep'])U[x]=gl.getUniformLocation(pr,x);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)};
/* de naam past zich aan de plak aan en staat een tikje scheef, zoals met losse stempels */
const druk=()=>{const k=vorm;k.setTransform(1,0,0,1,0,0);k.fillStyle='#000';k.fillRect(0,0,W,H);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';const w=tekst.toUpperCase().split(' ').filter(Boolean),regels=tekst.length>9&&w.length>1?(m=>[w.slice(0,m).join(' '),w.slice(m).join(' ')])(Math.ceil(w.length/2)):[w.join(' ')];
 let m=regels.length>1?165:250;const F=()=>k.font=`${m}px "Zacht Tattoo",sans-serif`;F();while(Math.max(...regels.map(r=>k.measureText(r).width+r.length*m*.05))>770&&m>40){m-=6;F()}
 regels.forEach((r,i)=>{const L=[...r],b=L.map(c=>k.measureText(c).width+m*.05);let x=W/2-b.reduce((a,c)=>a+c,0)/2;const y=H/2+(i-(regels.length-1)/2)*m*1.02;L.forEach((c,j)=>{const s=Math.sin(j*2.7+i*1.9+1);k.save();k.translate(x+b[j]/2,y+s*m*.028);k.rotate(s*.045);k.fillText(c,0,m*.04);k.restore();x+=b[j]})});
 k.globalCompositeOperation='lighten';k.drawImage(kras.canvas,0,0);k.globalCompositeOperation='source-over';vies=true;ga()};
const teken=()=>{const D=Math.min(2,devicePixelRatio||1),w=Math.min(1400,Math.round(cv.clientWidth*D))||800,h=w>>1;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 if(vies){gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,vorm.canvas);gl.generateMipmap(gl.TEXTURE_2D);vies=false}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2fv(U.l,licht);gl.uniform3fv(U.k,GLAZUUR[keus()]||GLAZUUR.verras);gl.uniform1f(U.bak,bak);gl.uniform1f(U.vuur,vuur);gl.uniform1f(U.diep,diep);gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('live')};
const lus=t=>{const dt=Math.min(50,t-vorig);vorig=t;let bezig=false;const f=1-Math.exp(-dt/140);for(const i of[0,1]){const d=naarLicht[i]-licht[i];if(Math.abs(d)>.002&&!stil){licht[i]+=d*f;bezig=true}else licht[i]=naarLicht[i]}
 /* een nieuwe letter zakt zacht de klei in */
 if(diep<1){diep=stil?1:Math.min(1,diep+dt/260);bezig=true}
 if(vuurT>0){vuurT-=stil?1e9:dt;const x=1-Math.max(0,vuurT)/1700;vuur=vuurT>0?Math.sin(Math.PI*x)**.7:0;if(x>.5)bak=1;bezig=true}
 teken();if(bezig)requestAnimationFrame(lus);else loopt=false};
const ga=()=>{if(gl&&!loopt){loopt=true;vorig=performance.now();requestAnimationFrame(lus)}};
const keus=()=>document.querySelector('[name=maak]:checked')?.value||'verras';
const open=()=>{if(!klaar)return;klaar=false;bak=vuur=vuurT=0;$('gelukt').hidden=true;$('meld').hidden=false;$('onder').style.visibility='';ga()};

$('naam').addEventListener('input',()=>{open();const n=$('naam').value.trim(),goed=naam();$('naamfout').textContent='';
 /* wat geen naam is, komt niet in de klei; halve namen tijdens het typen wel */
 const nieuw=goed||(goed===null&&/^\p{L}$/u.test(n)?n:'');if(nieuw.length>tekst.length)diep=.72;tekst=nieuw;druk()});
$('naam').addEventListener('keydown',e=>{if(e.key=='Enter')e.target.blur()});
$('keuzes').addEventListener('change',()=>{open();ga()});
/* met je vinger of muis in de klei tekenen */
const punt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]},vingers=new Map();
const haal=(a,b)=>{kras.strokeStyle='#d8d8d8';kras.lineCap='round';kras.lineWidth=26;kras.beginPath();kras.moveTo(...a);kras.lineTo(b[0]+.01,b[1]);kras.stroke();gekrast=true;$('glad').hidden=false;druk()};
cv.addEventListener('pointerdown',e=>{if(e.button||!gl||klaar)return;try{cv.setPointerCapture(e.pointerId)}catch{}const p=punt(e);vingers.set(e.pointerId,p);haal(p,p)});
cv.addEventListener('pointermove',e=>{const v=vingers.get(e.pointerId);if(!v)return;const p=punt(e);haal(v,p);vingers.set(e.pointerId,p)});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>vingers.delete(e.pointerId));
$('glad').addEventListener('click',()=>{open();kras.clearRect(0,0,W,H);gekrast=false;$('glad').hidden=true;druk();$('naam').focus({preventScroll:true})});
/* het licht volgt de muis, en op een telefoon het scrollen */
addEventListener('pointermove',e=>{if(e.pointerType=='touch'||stil)return;const r=cv.getBoundingClientRect();naarLicht=[Math.max(-1.1,Math.min(1.1,(e.clientX-r.left)/r.width*2-1)),Math.max(-.8,Math.min(.8,.5-(e.clientY-r.top)/r.height))];ga()},{passive:true});
addEventListener('scroll',()=>{if(stil||!matchMedia('(pointer:coarse)').matches)return;const r=cv.getBoundingClientRect(),q=(r.top+r.height/2)/innerHeight-.35;naarLicht=[-.35+q*1.5,.5];ga()},{passive:true});

/* inschrijven: als bericht aan Jessie. Er gaat geen formulier de deur uit en er wordt niets bewaard. */
const WAT={kopje:'Ik wil een kopje maken.',bord:'Ik wil een bord maken.',lamp:'Ik wil een lamp maken.',octopus:'Ik wil een octopus maken.',verras:'Wat ik wil maken, weet ik nog niet.'};
$('meld').addEventListener('submit',async e=>{e.preventDefault();const n=naam();if(!n){$('naamfout').textContent=n===''?'Vul je naam in.':'Vul je eigen naam in, alleen met letters.';$('naam').setAttribute('aria-invalid',true);$('naam').focus();return}
 $('naam').setAttribute('aria-invalid',false);tekst=n;diep=1;druk();const b=`Hoi Jessie! Ik ben ${n} en ik wil graag een keramiekles met jou. ${WAT[keus()]}`;$('bericht').value=b;
 let gekopieerd=false;try{await navigator.clipboard.writeText(b);gekopieerd=true}catch{}
 $('stand').textContent=gekopieerd?'Je bericht is gekopieerd. Plak het in een DM aan Jessie.':'Kopieer dit bericht en stuur het in een DM aan Jessie.';
 klaar=true;vuurT=1700;$('onder').style.visibility='hidden';$('meld').hidden=true;$('gelukt').hidden=false;$('bericht').style.height='';$('bericht').style.height=$('bericht').scrollHeight+'px';ga();$('stuur').focus({preventScroll:true});const r=cv.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)cv.scrollIntoView({block:'start',behavior:stil?'auto':'smooth'})});
$('bericht').addEventListener('focus',e=>e.target.select());
$('anders').addEventListener('click',()=>{open();$('naam').focus()});
/* eerst staat er een foto van de plak; pas als iemand iets doet, komt de klei tot leven */
let wakker=false;const wek=()=>{if(wakker)return;wakker=true;start();if(!gl)return;druk();document.fonts.load('100px "Zacht Tattoo"').then(druk,druk);new ResizeObserver(ga).observe(cv);cv.addEventListener('webglcontextlost',()=>{cv.classList.remove('live')})};
for(const n of['pointermove','pointerdown','keydown','scroll','focusin','input'])addEventListener(n,wek,{passive:true,capture:true});if($('naam').value)$('naam').dispatchEvent(new Event('input',{bubbles:true}));
}
