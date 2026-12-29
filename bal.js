{
/* De golfbal laat zien hoe ver je bent: over de rand naar rechts, langs de zijkant mee naar beneden en onderaan in de hole.
   Hij ligt in een baan met position:sticky, zodat de browser het verticale volgen zelf doet en er niets schokt. */
const baan=document.getElementById('baan'),el=baan.querySelector('.bal'),img=el.querySelector('img'),rand=document.querySelector('.over'),hole=document.getElementById('hole'),put=document.getElementById('put'),voet=document.getElementById('contact'),
 stil=matchMedia('(prefers-reduced-motion:reduce)').matches,klem=x=>Math.max(0,Math.min(1,x)),glij=x=>x*x*(3-2*x),TOP=10;
let s,x0,top,W,H,eind,kant,klein,q=-1,vorig=0,loopt=false;
const meet=()=>{const g=getComputedStyle(rand.querySelector('.in')),r=rand.querySelector('.in').getBoundingClientRect();W=document.documentElement.clientWidth;H=innerHeight;s=el.offsetWidth;x0=W*.01;
 top=rand.getBoundingClientRect().top+scrollY-s-Math.max(12,Math.min(44,W*.03));baan.style.top=top+'px';
 eind=document.documentElement.scrollHeight-H-1;
 /* aan de zijkant past hij in de marge naast de tekst */
 kant=W-r.right;klein=Math.max(.34,Math.min(.8,(kant-3)/s))};
const zet=()=>{const a=Math.max(1,top-TOP),L=Math.min(H*.6,(eind-a)*.3),b=eind-L,h=klem(q/a),k=1+(klein-1)*glij(klem(h*2-1)),xr=W-Math.max(s*klein/2+1,Math.min(kant/2,s*.6)),v=klem((q-a)/(b-a)),y0=TOP+s/2,y1=H*.72;
 let x=x0+s/2+(xr-x0-s/2)*h,y=(y1-y0)*v,K=k,knip='',rol=x/(s*.43)+y/(s*.43*klein),c=klem((q-b)/L);
 if(c>0){const p=put.getBoundingClientRect(),hx=p.left+p.width/2,hy=p.top+p.height/2,rx=p.width/2,ry=p.height/2,kh=rx*1.36/s,r=s*kh/2,u=klem(c/.82),e=kant<40?u*u*u:glij(u),f=klem((c-.82)/.18);
  K=klein+(kh-klein)*e;x=xr+(hx-xr)*e;
  /* de baan rekent vanaf de vaste plek bovenin */
  y=y1+(hy-r*.9-y1)*u*u-Math.sin(Math.PI*u)*H*.1+f*f*r*1.15-y0;rol-=(xr-x)/(s*.43);
  if(f>0){const m=s/2+(hy-y0-y)/K;knip=`path("M-300 -300H400V${m.toFixed(1)}H${(s/2+rx/K).toFixed(1)}A${(rx/K).toFixed(1)} ${(ry/K).toFixed(1)} 0 0 1 ${(s/2-rx/K).toFixed(1)} ${m.toFixed(1)}H-300Z")`}
 }
 voet.classList.toggle('raak',c>.985);
 el.style.transform=`translate(${(x-s/2).toFixed(1)}px,${y.toFixed(1)}px) scale(${K.toFixed(3)})`;el.style.clipPath=knip;img.style.rotate=rol.toFixed(3)+'rad';self.balRol=-rol+x0/(s*.43);self.tekenBal?.()};
const lus=t=>{const dt=Math.min(50,t-vorig),doel=Math.max(0,Math.min(eind,scrollY));vorig=t;q=q<0||Math.abs(doel-q)<.4?doel:q+(doel-q)*(1-Math.exp(-dt/70));zet();if(q!=doel)requestAnimationFrame(lus);else loopt=false};
const ga=()=>{if(!loopt){loopt=true;vorig=performance.now();requestAnimationFrame(lus)}};
if(stil){baan.classList.add('stil');const m=()=>{meet();el.style.transform=`translate(${x0}px,0)`};m();new ResizeObserver(m).observe(document.body)}
else{const m=()=>{meet();q=-1;ga()};meet();q=Math.min(eind,scrollY);zet();new ResizeObserver(m).observe(document.body);addEventListener('resize',m);addEventListener('scroll',ga,{passive:true})}
}
