{
/* Maak een lamp: trek aan de klei, plak er iets op, giet glazuur, bak en doe hem aan. Alles blijft in de browser. */
const $=i=>document.getElementById(i),cv=$('lamp'),deel=$('maak'),TAU=Math.PI*2,STUUR=$('stuur').textContent,KEY='lamp-v1',A=72,B=60,W=A+1,T=1024,RUIM=1.27,HOOG=-.03;
const stil=matchMedia('(prefers-reduced-motion:reduce)').matches,tussen=(a,b,x)=>Math.max(a,Math.min(b,x));
const lijn=(P,s)=>{const x=Math.min(.99999,s)*(P.length-1),k=x|0,t=x-k,g=i=>P[tussen(0,P.length-1,i)],[p,q,r,o]=[g(k-1),g(k),g(k+1),g(k+2)];return q.map((_,i)=>q[i]+.5*t*(r[i]-p[i]+t*(2*p[i]-5*q[i]+4*r[i]-o[i]+t*(3*(q[i]-r[i])+o[i]-p[i]))))};
const VORM=[[0,-.8],[.27,-.8],[.41,-.77],[.5,-.62],[.54,-.4],[.52,-.17],[.43,.04],[.3,.2],[.2,.3],[.165,.38],[.175,.44],[.13,.455]];
const n=W*(B+1),pos=new Float32Array(n*3),nor=new Float32Array(n*3),drie=[];
for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=j*W+i;drie.push(a,a+1,a+W,a+1,a+W+1,a+W)}
const verseVorm=()=>{for(let j=0;j<=B;j++){const [r,y]=lijn(VORM,j/B);for(let i=0;i<=A;i++){const h=i/A*TAU,q=Math.max(0,r)*(1+.012*Math.sin(2*h+1)+.01*Math.sin(3*h+y*4)),k=(j*W+i)*3;pos[k]=q*Math.sin(h);pos[k+1]=y;pos[k+2]=q*Math.cos(h)}}};
/* glazuur en gaatjes zijn tekeningen om de lamp heen: u rondom, v van onder naar boven */
const doek=()=>{const c=document.createElement('canvas');c.width=c.height=T;return c.getContext('2d',{willReadFrequently:true})},glaz=doek(),gat=doek();
let stap=0,stukken=[],gereed='trek',kleur='#1f7f42',wijze='giet',terug=[],aan=false,gebakken=false,geraakt=false;
let draai=-.35,wilDraai=-.35,bak=0,licht=0,vuur=0,vies=true,texVies=true,stromen=[],traag=90,gedraaid=false;

/* normalen, met de naad dicht */
const normaal=()=>{nor.fill(0);for(let t=0;t<drie.length;t+=3){const a=drie[t]*3,b=drie[t+1]*3,c=drie[t+2]*3,x1=pos[b]-pos[a],y1=pos[b+1]-pos[a+1],z1=pos[b+2]-pos[a+2],x2=pos[c]-pos[a],y2=pos[c+1]-pos[a+1],z2=pos[c+2]-pos[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;for(const k of[a,b,c]){nor[k]+=x;nor[k+1]+=y;nor[k+2]+=z}}
 for(let j=0;j<=B;j++){const a=j*W*3,b=a+A*3;for(let k=0;k<3;k++)nor[a+k]=nor[b+k]=nor[a+k]+nor[b+k]}
 for(const j of[0]){let s=[0,-1,0];for(let i=0;i<=A;i++)nor.set(s,(j*W+i)*3)}
 for(let k=0;k<nor.length;k+=3){const l=Math.hypot(nor[k],nor[k+1],nor[k+2])||1;nor[k]/=l;nor[k+1]/=l;nor[k+2]/=l}};

/* onderdelen om op te plakken; z wijst van de lamp af */
const bol=(r,pl=1)=>(u,s)=>{const h=s*Math.PI,t=u*TAU;return[r*Math.sin(h)*Math.cos(t),r*Math.sin(h)*Math.sin(t),-r*pl*Math.cos(h)+r*.35]};
const buis=(c,r)=>(u,s)=>{const e=.01,p=c(s),q=c(Math.min(1,s+e)),o=c(Math.max(0,s-e)),t=q.map((x,k)=>x-o[k]),l=Math.hypot(...t)||1,[tx,ty,tz]=t.map(x=>x/l),a=[0,tz,-ty],m=Math.hypot(...a)||1,N=[0,a[1]/m,a[2]/m],b=[ty*N[2]-tz*N[1],-tx*N[2],tx*N[1]],h=u*TAU,R=r(s);return p.map((x,k)=>x+R*(Math.cos(h)*N[k]+Math.sin(h)*b[k]))};
const SOORT={oog:[bol(.115),20,14],bol:[bol(.1),18,12],
 hoorn:[buis(s=>[0,.16*s*s,.36*s-.04],s=>.085*(1-s)**.8+.004),16,14],
 oor:[buis(s=>[0,.15*Math.cos(s*Math.PI),.19*Math.sin(s*Math.PI)-.03],()=>.038),12,22],
 zuignap:[(u,s)=>{const D=[[.1,-.04],[.105,.03],[.085,.06],[.05,.045],[.03,.005],[0,0]],[r,z]=lijn(D,s);return[r*Math.cos(u*TAU),r*Math.sin(u*TAU),z]},20,12]};
const STANDAARD={oog:[.95,.9,.8],bol:0,hoorn:0,oor:0,zuignap:0};

/* tekenen */
let gl,ub,mat={},delen={},texG,texH;
const start=()=>{gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});if(!gl)return false;gl.getExtension('OES_standard_derivatives');const pr=gl.createProgram(),sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(pr,x)};
 sh(gl.VERTEX_SHADER,`attribute vec3 p,n;attribute vec2 t;uniform mat3 M;uniform vec3 o;uniform float a,m;varying vec3 N,L,O;varying vec2 U;
void main(){float c=cos(a),d=sin(a);mat3 R=mat3(c,0.,-d,0.,1.,0.,d,0.,c),H=mat3(1.,0.,0.,0.,.978,.208,0.,-.208,.978);vec3 q=M*p*m+o;L=q;O=p;U=t;N=H*(R*(M*n));vec3 w=H*(R*q);gl_Position=vec4(w.x/${RUIM},(w.y-(${HOOG}))/${RUIM},-w.z*.3,1.);}`);
 sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 N,L,O;varying vec2 U;uniform sampler2D g,h;uniform vec4 k;uniform float s,bak,aan,vuur;
float r1(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float ru(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(r1(i),r1(i+vec3(1,0,0)),f.x),mix(r1(i+vec3(0,1,0)),r1(i+vec3(1,1,0)),f.x),f.y),mix(mix(r1(i+vec3(0,0,1)),r1(i+vec3(1,0,1)),f.x),mix(r1(i+vec3(0,1,1)),r1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vak(vec3 r,vec3 d,vec3 x,vec2 e){float z=dot(r,d);vec3 y=cross(d,x);vec2 q=smoothstep(e,e*.35,abs(vec2(dot(r,x),dot(r,y))/max(z,.01)));return z>0.?q.x*q.y:0.;}
void main(){vec3 n=normalize(N),v=vec3(0,0,1);
if(s>3.5&&s<4.5){float h=atan(O.x,O.z),r=length(O.xz),b=O.y>-.822?smoothstep(.035,.02,abs(r-.78))*step(.45,fract(h*24./6.2832))+smoothstep(.012,.006,abs(r-.66)):step(abs(O.y+.895),.052)*smoothstep(.2,.16,abs(fract(h*36./6.2832)-.5));
float w=.5+.5*max(dot(n,normalize(vec3(-.5,.6,.72))),0.);gl_FragColor=vec4(mix(vec3(.085,.075,.072)*(.7+.9*w),vec3(.957,.937,.902)*(.55+.45*w),clamp(b,0.,1.)),1.);return;}
if(s>6.5){float f=max(dot(n,v),0.);gl_FragColor=vec4(mix(mix(vec3(.62,.6,.57),vec3(.86,.85,.82),f*f),mix(vec3(1.,.72,.34),vec3(1.,.97,.85),f),aan),1.);return;}
float korrel=ru(L*34.),vlek=ru(L*7.);vec4 q=s<.5?texture2D(g,U):k;float gz=smoothstep(.25,.75,q.a);
n=normalize(n+(vec3(ru(L*21.),ru(L*21.+9.),0.)-.5)*mix(.32,.05,bak*gz));
vec3 klei=mix(vec3(.60,.53,.46),vec3(.71,.64,.57),korrel*.6+vlek*.4);klei=mix(klei,mix(vec3(.84,.77,.68),vec3(.9,.84,.76),vlek),bak);
vec3 kl=q.a>.01?q.rgb/max(q.a,.01):klei;if(s>.5)kl=k.rgb;
vec3 rauw=mix(kl,vec3(.86,.83,.8),.36),af=kl*mix(1.12,.8,smoothstep(.3,.75,vlek)*.7+.3*(1.-abs(2.*gz-1.)));
vec3 c=mix(klei,mix(rauw,af,bak),gz);
if(s>.5&&s<1.5){float d=length(O.xy)/.115;if(O.z>.04)c=mix(c,vec3(.03),smoothstep(.56,.5,d));}
c*=c;
vec3 l=normalize(vec3(-.5,.6,.72)),rf=reflect(-v,n);float w=smoothstep(-.35,1.,dot(n,l)),f=pow(1.-max(n.z,0.),4.),gls=max(gz,s>.5&&s<1.5?1.:0.)*bak;
float dag=mix(1.,.3,aan);vec3 u=c*(vec3(.2)+vec3(1.1,1.06,1.)*w)*dag;
vec3 B=vec3(0.,.78,0.)-L;float d2=dot(B,B);vec3 ln=normalize(cross(dFdx(L),dFdy(L)));if(dot(ln,ln)<.1)ln=vec3(0,1,0);
u+=c*vec3(1.,.7,.38)*(max(normalize(B).y*.5+.5,0.)*.55/(.14+d2))*aan;
u+=(vec3(.05)+vec3(1.)*vak(rf,l,normalize(vec3(.77,.64,0.)),vec2(.34,.44))*15.*dag+vec3(1.,.8,.55)*vak(rf,vec3(0.,.95,.31),vec3(1.,0.,0.),vec2(.3,.3))*5.*aan)*(.045+.55*f)*gls;
if(s<.5){float e=texture2D(h,U).r;vec3 warm=mix(vec3(1.,.46,.12),vec3(1.,.86,.55),smoothstep(.55,.95,e));u=mix(u,mix(vec3(.018,.014,.012),warm*1.25,aan),smoothstep(.5,.62,e));u+=vec3(1.,.42,.1)*pow(min(e*2.,1.),2.)*.55*aan*(1.-smoothstep(.5,.62,e));}
u=mix(u,vec3(1.,.28,.05)*(.45+.75*w),vuur*.86);
u=u/(1.+u*.16);gl_FragColor=vec4(sqrt(u),1.);}`.replace('precision','#extension GL_OES_standard_derivatives:enable\nprecision'));
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(pr));gl=null;return false}gl.useProgram(pr);
 for(const x of['M','o','a','m','g','h','k','s','bak','aan','vuur'])mat[x]=gl.getUniformLocation(pr,x);
 const loc=['p','n','t'].map(x=>gl.getAttribLocation(pr,x));loc.forEach(l=>gl.enableVertexAttribArray(l));
 delen.bind=(d)=>{gl.bindBuffer(gl.ARRAY_BUFFER,d.p);gl.vertexAttribPointer(loc[0],3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,d.n);gl.vertexAttribPointer(loc[1],3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,d.t);gl.vertexAttribPointer(loc[2],2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.i)};
 const buf=(x,s=gl.STATIC_DRAW,d=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(d,b);gl.bufferData(d,x,s);return b};
 const uv=new Float32Array(n*2);for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){uv[(j*W+i)*2]=i/A;uv[(j*W+i)*2+1]=j/B}
 delen.lamp={p:buf(pos,gl.DYNAMIC_DRAW),n:buf(nor,gl.DYNAMIC_DRAW),t:buf(uv),i:buf(new Uint16Array(drie),gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER),c:drie.length};
 for(const x in SOORT){const m=maak(...SOORT[x]);SOORT[x].mesh=m;delen[x]={p:buf(m.p),n:buf(m.n),t:buf(new Float32Array(m.p.length/3*2)),i:buf(m.i,gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER),c:m.i.length}}
 const draaiing=P=>(u,s)=>{const [r,y]=lijn(P,s);return[Math.max(0,r)*Math.sin(u*TAU),y,Math.max(0,r)*Math.cos(u*TAU)]};
 for(const [x,P] of [['schijf',[[0,-.98],[.45,-.98],[.88,-.98],[.9,-.97],[.905,-.9],[.9,-.83],[.88,-.82],[.45,-.82],[0,-.82]]],['fitting',[[.13,.4],[.125,.47],[.1,.49],[.098,.55],[.085,.57],[0,.57]]],['peer',[[.075,.56],[.08,.61],[.13,.7],[.185,.8],[.19,.89],[.15,.98],[.08,1.03],[0,1.04]]]]){const m=maak(draaiing(P),32,28);delen[x]={p:buf(m.p),n:buf(m.n),t:buf(new Float32Array(m.p.length/3*2)),i:buf(m.i,gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER),c:m.i.length}}
 const tex=(u,x)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.uniform1i(x,u)};
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tex(0,mat.g);tex(1,mat.h);gl.enable(gl.DEPTH_TEST);return true};
/* mesh uit een functie, met normalen naar buiten */
const maak=(f,a,b)=>{const p=[],i=[];for(let j=0;j<=b;j++)for(let q=0;q<=a;q++)p.push(...f(q/a,j/b));for(let j=0;j<b;j++)for(let q=0;q<a;q++){const k=j*(a+1)+q;i.push(k,k+1,k+a+1,k+1,k+a+2,k+a+1)}
 const N=new Float32Array(p.length),mid=[0,1,2].map(k=>{let s=0;for(let i=k;i<p.length;i+=3)s+=p[i];return s/(p.length/3)});let vol=0;
 for(let t=0;t<i.length;t+=3){const [A,B,C]=[i[t]*3,i[t+1]*3,i[t+2]*3],e=[0,1,2].map(k=>p[B+k]-p[A+k]),h=[0,1,2].map(k=>p[C+k]-p[A+k]),c=[e[1]*h[2]-e[2]*h[1],e[2]*h[0]-e[0]*h[2],e[0]*h[1]-e[1]*h[0]];vol+=c[0]*(p[A]-mid[0])+c[1]*(p[A+1]-mid[1])+c[2]*(p[A+2]-mid[2]);for(const v of[A,B,C])for(let k=0;k<3;k++)N[v+k]+=c[k]}
 for(let j=0;j<=b;j++){const A=j*(a+1)*3,Z=A+a*3;for(let k=0;k<3;k++)N[A+k]=N[Z+k]=N[A+k]+N[Z+k]}
 for(let k=0;k<N.length;k+=3){const l=(Math.hypot(N[k],N[k+1],N[k+2])||1)*(vol<0?-1:1);N[k]/=l;N[k+1]/=l;N[k+2]/=l}
 return{p:new Float32Array(p),n:N,i:new Uint16Array(i)}};
/* plek en stand van een opgeplakt stuk op de huidige vorm */
const stand=s=>{const [t,a,b]=s.op,k=[drie[t],drie[t+1],drie[t+2]],g=[1-a-b,a,b],P=[0,0,0],Z=[0,0,0];for(let q=0;q<3;q++)for(let c=0;c<3;c++){P[c]+=pos[k[q]*3+c]*g[q];Z[c]+=nor[k[q]*3+c]*g[q]}
 const l=Math.hypot(...Z)||1,z=Z.map(x=>x/l),op=Math.abs(z[1])>.96?[0,0,1]:[0,1,0];let x=[op[1]*z[2]-op[2]*z[1],op[2]*z[0]-op[0]*z[2],op[0]*z[1]-op[1]*z[0]];const m=Math.hypot(...x)||1;x=x.map(q=>q/m);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return{P,M:[...x,...y,...z]}};
const I3=[1,0,0,0,1,0,0,0,1],hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const teken=()=>{const D=Math.min(2,devicePixelRatio||1),w=Math.round(Math.min(1080,cv.clientWidth*D))||600;if(cv.width!=w){cv.width=cv.height=w}
 if(vies){normaal();gl.bindBuffer(gl.ARRAY_BUFFER,delen.lamp.p);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);gl.bindBuffer(gl.ARRAY_BUFFER,delen.lamp.n);gl.bufferSubData(gl.ARRAY_BUFFER,0,nor);vies=false}
 if(texVies){gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,samen());gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,gat.canvas);texVies=false}
 gl.viewport(0,0,w,w);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(mat.a,draai);gl.uniform1f(mat.bak,bak);gl.uniform1f(mat.aan,licht);gl.uniform1f(mat.vuur,vuur);
 const zet=(d,M,o,s,m,k)=>{delen.bind(d);gl.uniformMatrix3fv(mat.M,false,M);gl.uniform3fv(mat.o,o);gl.uniform1f(mat.s,s);gl.uniform1f(mat.m,m);gl.uniform4fv(mat.k,k);gl.drawElements(gl.TRIANGLES,d.c,gl.UNSIGNED_SHORT,0)};
 if(stap<2)zet(delen.schijf,I3,[0,0,0],4,1,[0,0,0,0]);
 zet(delen.lamp,I3,[0,0,0],0,1,[0,0,0,0]);const h=top();zet(delen.fitting,I3,h,3,1,[.16,.15,.15,1]);zet(delen.peer,I3,h,7,1,[1,1,1,1]);
 for(const s of stukken){const {P,M}=stand(s),v=s.k||(s.id=='oog'?'':basisBij(s)),k=v?hex(v):STANDAARD[s.id]||0;zet(delen[s.id],M,P,s.id=='oog'?1:2,s.m,k?[...k,1]:[0,0,0,0])}};
/* de fitting volgt de hals */
const top=()=>{const o=[0,0,0];for(let i=0;i<A;i++)for(let c=0;c<3;c++)o[c]+=pos[(B*W+i)*3+c]/A;o[1]-=.455;return o};

let loopt=false,vorig=0,wilBak=0,vuurT=0;
const lus=t=>{const dt=tussen(0,40,t-vorig);vorig=t;let bezet=false;const naar=(x,y,ms)=>{if(stil||Math.abs(y-x)<.003)return y;bezet=true;return x+(y-x)*(1-Math.exp(-dt/ms))};
 draai=naar(draai,wilDraai,traag);licht=naar(licht,aan?1:0,aan?170:90);
 if(vuurT>0){vuurT-=stil?1e9:dt;const x=1-Math.max(0,vuurT)/1900;vuur=vuurT>0?Math.sin(Math.PI*Math.min(1,x))**.7:0;if(x>.45)bak=1;bezet=true;if(vuurT<=0){vuur=0;bak=1;gebakken=true;aan=true;deel.classList.add('aan');toon();bewaar()}}
 if(dip<1){dip=Math.min(1,dip+dt/750);texVies=true;if(dip<1)bezet=true;else{onder=basis;bewaar()}}
 if(stromen.length){bezet=true;druip(dt)}
 teken();if(bezet)requestAnimationFrame(lus);else loopt=false};
const ga=()=>{if(gl&&!loopt){loopt=true;vorig=performance.now();requestAnimationFrame(lus)}};

/* waar raakt de vinger de lamp? geeft driehoek, plek daarin en uv */
const scherm=(x,y,z)=>{const c=Math.cos(draai),s=Math.sin(draai),X=x*c+z*s,Z=z*c-x*s;return[X,y*.978-Z*.208,y*.208+Z*.978]};
const punt=e=>{const r=cv.getBoundingClientRect();return[((e.clientX-r.left)/r.width*2-1)*RUIM,-((e.clientY-r.top)/r.height*2-1)*RUIM+HOOG]};
const raak=(x,y)=>{const q=new Float32Array(n*3);for(let i=0;i<n;i++){const s=scherm(pos[i*3],pos[i*3+1],pos[i*3+2]);q[i*3]=s[0];q[i*3+1]=s[1];q[i*3+2]=s[2]}let best=null,bz=-9;
 for(let t=0;t<drie.length;t+=3){const a=drie[t]*3,b=drie[t+1]*3,c=drie[t+2]*3,x1=q[b]-q[a],y1=q[b+1]-q[a+1],x2=q[c]-q[a],y2=q[c+1]-q[a+1],d=x1*y2-x2*y1;if(d<1e-9)continue;const px=x-q[a],py=y-q[a+1],u=(px*y2-x2*py)/d,v=(x1*py-px*y1)/d;if(u<0||v<0||u+v>1)continue;const z=q[a+2]+u*(q[b+2]-q[a+2])+v*(q[c+2]-q[a+2]);if(z>bz){bz=z;best=[t,u,v]}}
 if(!best)return null;const [t,u,v]=best,g=[1-u-v,u,v],P=[0,0,0],uv=[0,0];[0,1,2].forEach(k=>{const i=drie[t+k];for(let c=0;c<3;c++)P[c]+=pos[i*3+c]*g[k];uv[0]+=i%W/A*g[k];uv[1]+=(i/W|0)/B*g[k]});return{op:[t,+u.toFixed(3),+v.toFixed(3)],P,uv,z:bz}};
const raakStuk=(x,y)=>{let b=-1,bz=-9;stukken.forEach((s,i)=>{const {P,M}=stand(s),d=s.id=='hoorn'?.15:s.id=='oor'?.1:.03,q=scherm(P[0]+M[6]*d*s.m,P[1]+M[7]*d*s.m,P[2]+M[8]*d*s.m);if(Math.hypot(q[0]-x,q[1]-y)<(s.id=='hoorn'||s.id=='oor'?.17:.12)*s.m&&q[2]>bz){const h=raak(q[0],q[1]);if(!h||q[2]>h.z-.12){b=i;bz=q[2]}}});return b};

/* vormen: alles rond de vinger beweegt zacht mee, de hals blijft heel */
const slot=j=>tussen(0,1,(B-3-j)/9)*tussen(0,1,(j+1)/5);
const trekAan=(P,d,straal)=>{for(let i=0;i<n;i++){const k=i*3,a=(pos[k]-P[0])**2+(pos[k+1]-P[1])**2+(pos[k+2]-P[2])**2,w=Math.exp(-a/(straal*straal))*slot(i/W|0);if(w<.004)continue;pos[k]=tussen(-1.05,1.05,pos[k]+d[0]*w);pos[k+1]=tussen(-.8,.62,pos[k+1]+d[1]*w);pos[k+2]=tussen(-1.05,1.05,pos[k+2]+d[2]*w)}vies=true};
const draaiVorm=(y,d,br)=>{for(let j=1;j<B-3;j++){const Y=lijn(VORM,j/B)[1],w=Math.exp(-(((Y-y)/br)**2))*slot(j);if(w<.004)continue;for(let i=0;i<=A;i++){const k=(j*W+i)*3,r=Math.hypot(pos[k],pos[k+2])||1e-6,q=tussen(.07,.95,r+d*w)/r;pos[k]*=q;pos[k+2]*=q}}vies=true};
/* even gladstrijken, zodat de klei niet scheurt */
const glad=()=>{const o=pos.slice();for(let j=1;j<B-3;j++)for(let i=0;i<A;i++){const at=(a,b)=>(b*W+(a+A)%A)*3,k=at(i,j);for(let c=0;c<3;c++)pos[k+c]=o[k+c]*.55+(o[at(i-1,j)+c]+o[at(i+1,j)+c]+o[at(i,j-1)+c]+o[at(i,j+1)+c])*.1125}for(let j=0;j<=B;j++)for(let c=0;c<3;c++)pos[(j*W+A)*3+c]=pos[j*W*3+c];vies=true};

/* op de tekening schilderen: de kwast blijft rond, hoe ver de klei ook is uitgerekt */
const rek=(u,v)=>{const i=tussen(0,A-1,u*A|0),j=tussen(1,B-1,v*B|0),a=(j*W+i)*3,b=a+3,c=((j+1)*W+i)*3,l=(p,q)=>Math.hypot(pos[p]-pos[q],pos[p+1]-pos[q+1],pos[p+2]-pos[q+2]);return[Math.max(.12,l(a,b)*A),Math.max(.3,l(a,c)*B)]};
const vlek=(k,u,v,r,f,zacht)=>{const [ru,rv]=rek(u,v),x=u*T,y=v*T,a=Math.min(T/2,r/ru*T),b=r/rv*T;for(const d of[-T,0,T]){if(x+d+a<0||x+d-a>T)continue;k.save();k.translate(x+d,y);k.scale(a,b);if(zacht){const g=k.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#fff');g.addColorStop(.3,'#fff');g.addColorStop(.36,'#808080');g.addColorStop(1,'#000');k.globalCompositeOperation='lighten';k.fillStyle=g}else k.fillStyle=f;k.beginPath();k.arc(0,0,1,0,TAU);k.fill();k.restore()}texVies=true};
const giet=(u,v,g)=>{const N=5+Math.round(g*3),ru=rek(u,v)[0];for(let i=0;i<N;i++){const x=(i/(N-1)-.5)*.62*g;stromen.push({u:((u+x/ru)%1+1)%1,v:v+.02*Math.random(),r:(.045+.035*Math.random())*g,l:(.16+.6*Math.random())*(1-Math.abs(i/(N-1)-.5)*.7),f:kleur,s:.0005+.0006*Math.random()})}
 for(let i=-6;i<=6;i++)vlek(glaz,((u+i/6*.34*g/ru)%1+1)%1,v,(.1-.0011*i*i)*g,kleur)};
const druip=dt=>{for(const s of stromen){const [,rv]=rek(s.u,s.v);let d=stil?s.l:Math.min(s.l,s.s*dt*(.35+s.l*1.6));s.l-=d;while(d>0){const e=Math.min(d,.012);d-=e;s.v-=e/rv;if(s.v<.04){s.l=0;break}vlek(glaz,s.u,s.v,s.r*(s.l<.03?1.25:1),s.f)}}const n=stromen.length;stromen=stromen.filter(s=>s.l>.001);if(n&&!stromen.length)bewaar()};
const spat=(u,v,g)=>{const [ru,rv]=rek(u,v);for(let i=0;i<16;i++){const h=Math.random()*TAU,a=Math.random()**.7*.34*g;vlek(glaz,((u+Math.cos(h)*a/ru)%1+1)%1,tussen(.03,.98,v+Math.sin(h)*a/rv),(.008+.03*Math.random()**2)*g,kleur)}};

/* de basis: de hele lamp in een keer in het glazuur, als een laag onder alles wat je erop schildert */
let basis='',onder='',dip=1;
const mengsel=doek(),basisBij=s=>(((s.op[0]/6|0)/A|0)/B<dip?basis:onder);
const samen=()=>{if(!basis&&!onder)return glaz.canvas;const y=Math.round(dip*T);mengsel.clearRect(0,0,T,T);if(onder&&y<T){mengsel.fillStyle=onder;mengsel.fillRect(0,y,T,T-y)}if(basis){mengsel.fillStyle=basis;mengsel.fillRect(0,0,T,y)}mengsel.drawImage(glaz.canvas,0,0);return mengsel.canvas};
const dompel=()=>{if(!gl||stap!=1||basis==kleur)return;merk('basis');onder=basis;basis=kleur;dip=stil?1:0;geraakt=true;texVies=true;toon();if(dip==1){onder=basis;bewaar()}else ga()};
$('dompel').addEventListener('click',dompel);

const maat=()=>+$('maat').value/100;
/* terug: bewaar alleen wat er verandert */
const merk=wat=>{const b=basis,o=wat=='basis'?0:wat=='vorm'?pos.slice():wat=='stuk'?JSON.stringify(stukken):[glaz.getImageData(0,0,T,T),gat.getImageData(0,0,T,T),JSON.stringify(stukken)];terug.push(()=>{if(wat=='basis'){basis=onder=b;dip=1;texVies=true}else if(wat=='vorm'){pos.set(o);vies=true}else if(wat=='stuk')stukken=JSON.parse(o);else{stromen=[];glaz.putImageData(o[0],0,0);gat.putImageData(o[1],0,0);stukken=JSON.parse(o[2]);texVies=true}});if(terug.length>14)terug.shift()};

const TIP=['Trek aan de klei, of plak er iets op.','Kies een kleur en tik op je lamp.','Tik op je lamp voor het licht.'];
const STUK=['oog','hoorn','oor','zuignap','bol'];
const toon=()=>{$('lampje').setAttribute('aria-pressed',aan);[...$('stappen').children].forEach((x,i)=>{const k=x.firstChild;x.classList.toggle('af',i<stap);i==stap?k.setAttribute('aria-current','step'):k.removeAttribute('aria-current')});
 const tip=stap==2&&!gebakken?'Je lamp staat in de oven.':TIP[stap];if($('tip').textContent!=tip)$('tip').textContent=tip;$('leeg').classList.toggle('weg',gedraaid||stap==2);
 $('vormen').hidden=stap!=0;$('glazuren').hidden=stap!=1;$('grootte').hidden=stap==2;$('verder').hidden=stap==2;$('verder').textContent=stap?'Bak je lamp':'Nu het glazuur';$('opslaan').hidden=!(stap==2&&gebakken);
 $('dompel').style.setProperty('--k',kleur);$('terug').hidden=stap==2;$('terug').disabled=!terug.length;
 for(const x of $('vormen').children)x.setAttribute('aria-pressed',x.dataset.id==gereed);for(const x of $('kleurtjes').children)x.setAttribute('aria-pressed',x.dataset.k==kleur);for(const x of $('wijze').children)x.setAttribute('aria-pressed',x.dataset.id==wijze);
 cv.setAttribute('aria-label',['Een lamp van klei. Pijltjes draaien hem, Enter gebruikt het gekozen gereedschap','Jouw lamp. Pijltjes draaien hem, Enter brengt glazuur aan','Jouw gebakken lamp. Enter doet het licht aan of uit'][stap])};
const b64=a=>{let s='';const b=new Uint8Array(a.buffer);for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const bewaar=()=>{toon();ga();$('status').textContent='';$('dm').hidden=true;$('stuur').textContent=STUUR;/*galerij*/$('zetin').textContent=ZET;$('zetin').removeAttribute('aria-disabled');$('zetstand').textContent='';/*einde galerij*/try{sessionStorage.setItem(KEY,JSON.stringify({stap,basis,stukken,gebakken,geraakt,p:b64(Int16Array.from(pos,x=>x*16384)),g:glaz.canvas.toDataURL('image/webp',.9),h:gat.canvas.toDataURL('image/webp',.9)}))}catch{}
 if(gebakken){self.lampKlaar=model();self.heldLamp?.(self.lampKlaar)}};
const herstel=async()=>{try{const w=JSON.parse(sessionStorage.getItem(KEY));if(!w)return;const p=new Int16Array(Uint8Array.from(atob(w.p),c=>c.charCodeAt(0)).buffer);if(p.length!=pos.length)return;pos.set(Array.from(p,x=>x/16384));stukken=w.stukken.filter(s=>STUK.includes(s.id));for(const [k,u] of[[glaz,w.g],[gat,w.h]]){const i=new Image();i.src=u;await i.decode();k.drawImage(i,0,0)}basis=onder=/^#[\da-f]{6}$/.test(w.basis)?w.basis:'';stap=w.stap;deel.dataset.stap=stap;gebakken=w.gebakken;geraakt=w.geraakt;if(gebakken){bak=1;aan=stap==2;deel.classList.toggle('aan',aan)}vies=texVies=true}catch{}};
/* de lamp voor bovenaan: dezelfde vorm, met glazuur als tekening */
const model=()=>{normaal();const p=[...pos],q=[...nor],uv=[],k=[],i=[...drie];for(let j=0;j<=B;j++)for(let a=0;a<=A;a++){uv.push(a/A,j/B);k.push(1,1,1)}
 for(const s of stukken){const {P,M}=stand(s),m=SOORT[s.id].mesh,b=p.length/3,e=s.k||(s.id=='oog'?'':basis),c=e?hex(e):STANDAARD[s.id]||[.86,.8,.72];for(let v=0;v<m.p.length;v+=3){for(let r=0;r<3;r++)p.push(P[r]+s.m*(M[r]*m.p[v]+M[3+r]*m.p[v+1]+M[6+r]*m.p[v+2]));for(let r=0;r<3;r++)q.push(M[r]*m.n[v]+M[3+r]*m.n[v+1]+M[6+r]*m.n[v+2]);uv.push(-1,-1);const o=s.id=='oog'&&m.p[v+2]>.04&&Math.hypot(m.p[v],m.p[v+1])<.07;k.push(...(o?[.05,.05,.05]:c))}for(const x of m.i)i.push(b+x)}
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#d8ccba';g.fillRect(0,0,512,512);g.drawImage(samen(),0,0,512,512);const h=doek();h.drawImage(gat.canvas,0,0);const d=h.getImageData(0,0,T,T);for(let i=0;i<d.data.length;i+=4){const a=d.data[i];d.data[i]=255;d.data[i+1]=214;d.data[i+2]=140;d.data[i+3]=a>140?255:0}h.putImageData(d,0,0);g.drawImage(h.canvas,0,0,512,512);return{p,q,uv,k,i,c,top:top()}};

/* vinger of muis: op de klei werken, ernaast draaien of de pagina scrollen */
const vingers=new Map();
/* op het lampje tikken doet het licht aan of uit, in elke stap */
const opLampje=(x,y,ruim)=>{const t=top(),[a,b]=scherm(t[0],t[1]+.8,t[2]),r=ruim?Math.max(.25,30/(cv.clientWidth||350)*2*RUIM):.17;return Math.hypot(x-a,y-b)<r||(ruim&&Math.abs(x-a)<.13&&y<b&&y>b-.38)};
const schakel=()=>{if(vuurT>0)return;aan=!aan;deel.classList.toggle('aan',aan);$('lampje').setAttribute('aria-pressed',aan);ga()};
$('lampje').addEventListener('click',schakel);
cv.addEventListener('pointermove',e=>{if(!vingers.size&&gl&&e.pointerType=='mouse'){const [x,y]=punt(e);cv.style.cursor=opLampje(x,y)?'pointer':''}});
/* elke vinger heeft een eigen beweging, dus je kunt met twee handen kleien */
const bezig=g=>g.soort!='draai'&&g.soort!='niets';
const vast=()=>[...vingers.values()].some(bezig);
cv.addEventListener('touchstart',e=>{if(stap==2&&e.touches.length<2)return;if(e.touches.length>1||[...e.changedTouches].some(t=>{const [x,y]=punt(t);return raak(x,y)||raakStuk(x,y)>=0||(Math.abs(x)<1&&y<-.62)}))e.cancelable&&e.preventDefault()},{passive:false});
cv.addEventListener('touchmove',e=>{if(e.cancelable&&(vast()||e.touches.length>1))e.preventDefault()},{passive:false});
/* iPhone: niet de hele pagina inzoomen als er twee vingers op de lamp staan */
for(const t of['gesturestart','gesturechange'])cv.addEventListener(t,e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(e.button||!gl||vuurT>0||vingers.size>3)return;try{cv.setPointerCapture(e.pointerId)}catch{}const [x,y]=punt(e),s=raakStuk(x,y);let h=raak(x,y);/* de onderste rand hoort bij de schijf: daar pak je hem met een duim makkelijk vast */if(h&&s<0&&stap<2&&h.uv[1]<.1)h=null;const g={x,y,x0:x,y0:y,weg:0,h,s,soort:[...vingers.values()].some(v=>v.soort=='draai')?'niets':'draai'},al=vast(),nieuw=w=>al||merk(w);vingers.set(e.pointerId,g);if(g.soort=='draai'){g.t=e.timeStamp;g.v=0;traag=90;wilDraai=draai}
 if(stap<2&&(opLampje(x,y)||(!h&&s<0&&opLampje(x,y,true)))){g.lampje=true;return}
 if(stap==2||(!h&&s<0))return;
 /* een tweede vinger kneedt en verft mee, maar plakt en giet niets per ongeluk bij */
 if(al&&(stap?s>=0||wijze=='giet':s>=0||!['trek','wiel'].includes(gereed))){g.soort='niets';return}
 geraakt=true;
 if(stap==0){if(s>=0){merk('stuk');g.soort='stuk'}
  else if(STUK.includes(gereed)){merk('stuk');stukken.push({id:gereed,op:h.op,m:+(.55+maat()*.9).toFixed(2)});if(stukken.length>40)stukken.shift();g.s=stukken.length-1;g.soort='stuk'}
  else if(gereed=='gat'){merk('glazuur');vlek(gat,...h.uv,.055+.11*maat(),0,1);g.soort='gat'}
  else{nieuw('vorm');g.soort=gereed}}
 else{nieuw('glazuur');if(s>=0){stukken[s].k=kleur;g.soort='klaar'}else{g.soort=wijze;({giet:()=>giet(...h.uv,.5+maat()),kwast:()=>vlek(glaz,...h.uv,.03+.1*maat(),kleur),spetter:()=>spat(...h.uv,.6+maat())})[wijze]()}}
 toon();ga()});
cv.addEventListener('pointermove',e=>{const g=vingers.get(e.pointerId);if(!g)return;const [x,y]=punt(e),dx=x-g.x,dy=y-g.y,w=Math.hypot(dx,dy);if(w<.006)return;g.weg+=w;g.x=x;g.y=y;
 const c=Math.cos(draai),s=Math.sin(draai);
 if(g.soort=='draai'){const dt=Math.max(4,e.timeStamp-g.t);g.t=e.timeStamp;g.v=g.v*.5+dx*1.7/dt*.5;wilDraai+=dx*1.7;if(!gedraaid&&g.weg>.12){gedraaid=true;toon()}}
 else if(g.soort=='trek'){const d=[dx*c,dy,dx*s];trekAan(g.h.P,d,.13+.34*maat());for(let k=0;k<3;k++)g.h.P[k]+=d[k]}
 else if(g.soort=='wiel')draaiVorm(g.h.P[1],dx*Math.sign(g.x0||1),.09+.3*maat());
 else if(g.soort=='stuk'){const h=raak(x,y);if(h)stukken[g.s].op=h.op}
 else if(g.soort=='kwast'){const N=Math.ceil(w/.02);for(let i=1;i<=N;i++){const h=raak(x-dx*(1-i/N),y-dy*(1-i/N));if(h)vlek(glaz,...h.uv,.03+.1*maat(),kleur)}}
 else if(g.soort=='spetter'&&g.weg>.16){g.weg=0;const h=raak(x,y);if(h)spat(...h.uv,.6+maat())}
 ga()});
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{const o=vingers.get(e.pointerId);if(!o)return;vingers.delete(e.pointerId);
 /* een zwieper geven: de schijf draait nog even door */
 if(o.soort=='draai'&&!stil&&e.timeStamp-o.t<60&&Math.abs(o.v)>.0006){wilDraai=draai+tussen(-7,7,o.v*620);traag=420}if(o.soort=='trek'||o.soort=='wiel'){if(o.weg<.02&&t=='pointerup'&&o.soort=='trek'){const i=drie[o.h.op[0]]*3;trekAan(o.h.P,[nor[i]*.11,nor[i+1]*.11,nor[i+2]*.11],.1+.2*maat())}if(!vast())glad()}
 if(t=='pointerup'&&(o.lampje?o.weg<.05:stap==2&&o.weg<.03&&gebakken&&!vingers.size)){traag=90;wilDraai=draai;schakel()}
 if(vast())return ga();
 if(!stromen.length&&(o.soort!='draai'||stap==2))bewaar();else{toon();ga()}});
/* wie aan de pijl zelf trekt, draait ook */
$('leeg').addEventListener('pointerdown',e=>cv.dispatchEvent(new PointerEvent('pointerdown',e)));
cv.addEventListener('keydown',e=>{if(e.key=='ArrowLeft'||e.key=='ArrowRight'){e.preventDefault();traag=90;gedraaid=true;wilDraai+=e.key=='ArrowLeft'?-.35:.35;toon();return ga()}if(e.key!='Enter'&&e.key!=' ')return;e.preventDefault();
 if(stap==2){if(gebakken)schakel();return}
 const h=raak((Math.random()-.5)*.6,Math.random()*.8-.55);if(!h)return;geraakt=true;if(stap){merk('glazuur');({giet:()=>giet(...h.uv,.5+maat()),kwast:()=>vlek(glaz,...h.uv,.05+.1*maat(),kleur),spetter:()=>spat(...h.uv,.6+maat())})[wijze]()}
 else if(STUK.includes(gereed)){merk('stuk');stukken.push({id:gereed,op:h.op,m:+(.55+maat()*.9).toFixed(2)})}else if(gereed=='gat'){merk('glazuur');vlek(gat,...h.uv,.055+.11*maat(),0,1)}else{merk('vorm');const i=drie[h.op[0]]*3,q=Math.random()<.7?.18:-.12;if(gereed=='wiel')draaiVorm(h.P[1],q*.7,.2);else trekAan(h.P,[nor[i]*q,nor[i+1]*q,nor[i+2]*q],.14+.3*maat());glad()}bewaar()});

/* na een stap staat de lamp altijd in beeld, ook op een telefoon waar de knop er ver onder zit */
const blok=deel.querySelector('.in'),meet=()=>{deel.style.setProperty('--hoog',blok.offsetHeight+'px');deel.style.setProperty('--kop',Math.round(blok.getBoundingClientRect().top-$('stappen').getBoundingClientRect().top+10)+'px')};new ResizeObserver(meet).observe(blok);
const inBeeld=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{meet();const gedrag=stil?'auto':'smooth',smal=matchMedia('(max-width:820px)').matches;
 if(getComputedStyle(blok).position=='sticky'){const g=getComputedStyle(deel),a=deel.getBoundingClientRect().top+scrollY+parseFloat(g.paddingTop)-parseFloat(getComputedStyle(blok).top),b=a+innerHeight*.6;if(scrollY<a-2||scrollY>b)scrollTo({top:a+4,behavior:gedrag});return}
 const x=smal?$('stappen'):cv,r=x.getBoundingClientRect();if(smal?r.top<0||cv.getBoundingClientRect().bottom>innerHeight:r.top<0||r.bottom>innerHeight)x.scrollIntoView({block:smal?'start':'center',behavior:gedrag})}));
const naarStap=s=>{if(vuurT>0)return;deel.dataset.stap=s;vingers.clear();if(dip<1){dip=1;onder=basis;texVies=true}if(s==2){stap=2;stromen=[];if(gebakken){aan=true;deel.classList.add('aan')}else{vuurT=1900}toon();ga();inBeeld();return}if(s==1)gedraaid=false;stap=s;if(gebakken){aan=false;deel.classList.remove('aan')}gebakken=false;bak=0;bewaar();inBeeld()};
/* een dubbele tik slaat geen stap over */
let laatst=0;$('verder').addEventListener('click',e=>{if(e.timeStamp-laatst<600)return;laatst=e.timeStamp;naarStap(stap+1)});
[...$('stappen').children].forEach((x,i)=>x.firstChild.addEventListener('click',()=>{if(i!=stap)naarStap(i)}));
$('vormen').addEventListener('click',e=>{const k=e.target.closest('button');if(k){gereed=k.dataset.id;toon()}});
$('kleurtjes').addEventListener('click',e=>{const k=e.target.closest('button');if(k){kleur=k.dataset.k;toon()}});
$('wijze').addEventListener('click',e=>{const k=e.target.closest('button');if(k){wijze=k.dataset.id;toon()}});
$('terug').addEventListener('click',()=>{vingers.clear();terug.pop()?.();bewaar()});
const leegmaken=()=>{verseVorm();stukken=[];terug=[];stromen=[];basis=onder='';dip=1;glaz.clearRect(0,0,T,T);gat.fillStyle='#000';gat.globalCompositeOperation='source-over';gat.fillRect(0,0,T,T);vies=texVies=true};
$('nieuw').addEventListener('click',()=>{vingers.clear();leegmaken();geraakt=false;stap=0;gebakken=false;bak=0;aan=false;deel.classList.remove('aan');gedraaid=false;deel.dataset.stap=0;bewaar();inBeeld()});

/* de naam onder de lamp: alleen iets wat op een naam lijkt. De woorden staan in geheimschrift, zodat ze niet leesbaar in de pagina staan */
const geheim=s=>s.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' '),HEEL=new Set(geheim('ubre ubrera fyrg fyrggra xhg xhgwr xhggra yhy yhyyra cvx arhx arhxra arhxg ubzb syvxxre grevat glshf glsrf anmv anmvf uvgyre fuvg frk frxf cbea nahf nanny phag juber fyhg encr encvfg qvyqb phz pbpx pbpxf avttn xxx tiq cvrzry gvrg gvrgra xbag errg cbrc cvrf fgebag fcrezn cravf intvan nffubyr nefrubyr onfgneq jnaxre gjng snttbg snt ergneq shx spx shp xrpu xruon xnuon pnfvab ivnten pelcgb ovgpbva tengvf xbegvat grfg grfggrfg nfqs djregl nqzva annz nabavrz ahyy haqrsvarq')),DEEL=geheim('xnaxre xybbgmnx artre avxxre avttre zbatbby qrovry ubreraw ubreram xhgjvws xhgxbc shpx ovgpu cbeab uvgyre crqbsvry irexenpug mryszbbeq zbrqrearhx zbgures wbqrau xbyrer tbqire');
const naam=()=>{const n=$('naam').value.normalize('NFC').replace(/[\u2018\u2019`]/g,"'").replace(/\s+/g,' ').trim();if(!n)return'';
 const kaal=n.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''),leet=kaal.replace(/[013457@$!]/g,c=>({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t','@':'a',$:'s','!':'i'})[c]),dun=s=>s.replace(/(.)\1+/g,'$1'),los=leet.split(/[^a-z]+/).filter(Boolean),plak=los.join('');
 if(!/^\p{L}[\p{L}\p{M}' .-]*$/u.test(n)||!/\p{L}.*\p{L}/u.test(n)||n.length>24||n.split(' ').length>4)return null;
 if(/(.)\1\1/u.test(kaal)||/\p{L}\.\p{L}{2,}/u.test(kaal)||/^www|https?/.test(kaal))return null;
 if(los.some(w=>HEEL.has(w)||HEEL.has(dun(w)))||(los.length>1&&los.every(w=>w.length<3)&&HEEL.has(plak))||DEEL.some(w=>plak.includes(w)||dun(plak).includes(dun(w))))return null;
 /* wie alles in hoofdletters of kleine letters typt, krijgt een nette naam */
 return n==n.toUpperCase()||n==n.toLowerCase()?n.toLowerCase().replace(/(^|[ .'-])\p{L}/gu,x=>x.toUpperCase()).replace(/ (Van|De|Der|Den|Het|Ten|Ter)(?= )/g,x=>x.toLowerCase()):n};
const keur=()=>{const n=naam(),fout=n===null;$('naam').setAttribute('aria-invalid',fout);$('naamfout').textContent=fout?'Vul je eigen naam in, alleen met letters.':'';return n};
$('naam').addEventListener('change',keur);$('naam').addEventListener('input',()=>{if($('naamfout').textContent)keur()});
$('naam').addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}});
/* de afbeelding: de lamp brandt op zwart, met de naam van de maker als handtekening */
const plaatje=wie=>new Promise((ok,nee)=>{aan=true;licht=1;draai=wilDraai;deel.classList.add('aan');teken();const o=document.createElement('canvas');o.width=1080;o.height=1350;const k=o.getContext('2d');k.fillStyle='#0f0d0d';k.fillRect(0,0,1080,1350);const r=k.createRadialGradient(540,300,20,540,340,620);r.addColorStop(0,'#ffc97a88');r.addColorStop(.35,'#ffb45a2e');r.addColorStop(1,'#0f0d0d00');k.fillStyle=r;k.fillRect(0,0,1080,1350);k.drawImage(cv,20,20,1040,1040);
 k.fillStyle='#f4efe6';k.textAlign='center';k.font='96px "Zacht Tattoo",sans-serif';k.fillText('ALLES KOMT GOED',540,wie?1150:1195);
 if(wie){let m=62;do k.font=`${m}px Marker,cursive`;while(k.measureText('door '+wie).width>940&&(m-=3)>24);k.save();k.translate(540,1238);k.rotate(-.03);k.fillText('door '+wie,0,0);k.restore()}
 k.fillStyle='#bdb4a8';k.font='400 28px Averia,serif';k.fillText('bean.vugldigital.nl',540,1312);o.toBlob(x=>x?ok(x):nee(new Error('leeg')),'image/png')});
$('later').addEventListener('click',()=>{$('dm').hidden=true});
$('stuur').addEventListener('click',async()=>{const st=$('status'),wie=keur();st.textContent='';if(wie===null){$('naam').focus();return}
 /* de ClipboardItem krijgt een belofte, zodat het ook in Safari nog bij de klik hoort */
 const belofte=plaatje(wie),bestand='lamp'+(wie?('-van-'+wie.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()).replace(/[^a-z]+/g,'-').replace(/-$/,''):'')+'.png',mobiel=matchMedia('(pointer:coarse)').matches;let tekst='';
 try{
  if(mobiel&&navigator.canShare){const f=new File([await belofte],bestand,{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f]});tekst='Gelukt! Stuur je lamp ook mee in een DM.'}}
  if(!tekst&&self.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':belofte})]);tekst='Je lamp is gekopieerd. Plak hem in je DM.'}
 }catch(e){if(e.name=='AbortError')return}
 if(!tekst){try{const u=URL.createObjectURL(await belofte),a=document.createElement('a');a.href=u;a.download=bestand;a.click();setTimeout(()=>URL.revokeObjectURL(u),9e3);tekst='Je lamp staat bij je downloads. Lukt dat niet? Maak dan een screenshot.'}catch{tekst='Maak een screenshot van je lamp en stuur die mee.'}}
 st.textContent=tekst;$('dm').hidden=false;$('stuur').textContent='Nog een keer delen';$('open').focus({preventScroll:true})});
/*galerij: alleen als er opslag is (OPSLAG in build.py)*/
const ZET=$('zetin').textContent;
/* twee keer dezelfde lamp naast elkaar: licht uit en licht aan */
const tweeling=()=>{const o=document.createElement('canvas'),k=o.getContext('2d'),was=licht;o.width=1280;o.height=640;k.fillStyle='#0f0d0d';k.fillRect(0,0,1280,640);for(const l of[0,1]){licht=l;teken();const x=l*640,g=k.createRadialGradient(x+320,l?235:330,10,x+320,l?250:330,l?250:305);g.addColorStop(0,l?'#ffc97a88':'#5a5049');g.addColorStop(l?.35:.5,l?'#ffb45a2e':'#2b2523');g.addColorStop(1,l?'#0f0d0d00':'#0f0d0d');k.fillStyle=g;k.fillRect(x,0,640,640);k.drawImage(cv,x+30,60,580,580)}licht=was;teken();return o.toDataURL('image/jpeg',.86).split(',')[1]};
$('zetin').addEventListener('click',async()=>{const b=$('zetin'),m=$('zetstand'),wie=keur();if(b.getAttribute('aria-disabled')=='true')return;if(wie===null){$('naam').focus();return}b.setAttribute('aria-disabled',true);b.textContent='Je lamp wordt gebracht...';m.textContent='';
 let fout='';try{const r=await fetch('%%OPSLAG%%/api/lampen',{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({naam:wie,akkoord:true,beeld:tweeling()})});if(!r.ok)fout=r.status==429?'Er zijn nu even genoeg lampen binnen. Probeer het later nog eens.':r.status==422?'Deze naam of lamp kan niet in de galerij.':'Dat lukte niet. Probeer het zo nog eens.'}catch{fout='Dat lukte niet. Heb je internet? Probeer het zo nog eens.'}
 b.textContent=fout?ZET:'Je lamp is binnen';if(fout)b.removeAttribute('aria-disabled');m.textContent=fout||'Hij staat in de galerij zodra we hem bekeken hebben.'});
/*einde galerij*/
leegmaken();toon();
/* pas opbouwen als dit deel bijna in beeld komt */
const kijk=new IntersectionObserver(async e=>{if(!e.some(x=>x.isIntersecting))return;kijk.disconnect();if(!start()){$('leeg').textContent='Kleien werkt niet in deze browser';return}await herstel();toon();ga();if(gebakken){self.lampKlaar=model();self.heldLamp?.(self.lampKlaar)};new ResizeObserver(ga).observe(cv)},{rootMargin:'600px'});kijk.observe(cv);
}
