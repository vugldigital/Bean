{
/* De naam ligt als inkt op soepele huid: de letters rekken zacht mee en veren terug als je eraan trekt.
   De h1 zelf blijft gewone tekst; dit tekent er alleen overheen. Bij "minder beweging" staat hij stil. */
const h=document.querySelector('h1'),NS='http://www.w3.org/2000/svg',DATA=%%NAAMDATA%%;
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const lijnen=DATA.map((d,i)=>{const el=h.children[i],s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox',`0 -900 ${d.w} 1200`);s.setAttribute('aria-hidden','true');s.style.width=d.w/1000+'em';p.setAttribute('fill','currentColor');s.append(p);return{el,s,p,c:d.c,k:i?.614:1,o:i?.8:0}});
 let gx=0,gy=0,dx=0,dy=0,vx=0,vy=0,em=1,oud=0,aan=false,lx=null,ly=null;
 /* de huid: brede trage golven, plus een deuk waar iemand trekt */
 const teken=T=>{const t=T/1000;for(const l of lijnen){let d='';
  const q=(X,Y)=>{const x=X/1000*l.k,y=Y/1000*l.k+l.o,r=Math.exp(-((x-gx)**2+(y-gy)**2)*3.2),
   u=.012*Math.sin(y*3.1+t*.6)+.007*Math.sin(x*2.2-t*.45+y*1.7)+dx*r,v=.012*Math.sin(x*2.5+t*.5)+.005*Math.sin(x*4.2-t*.7+y*2)+dy*r;
   return Math.round((x+u)/l.k*4000)/4+' '+Math.round((y+v-l.o)/l.k*4000)/4};
  for(const c of l.c){d+='M'+q(c[0],c[1]);for(let i=2;i<c.length;i+=4)d+='Q'+q(c[i],c[i+1])+' '+q(c[i+2],c[i+3]);d+='Z'}l.p.setAttribute('d',d)}};
 const lus=T=>{if(!aan)return;requestAnimationFrame(lus);
  /* in rust is dertig beelden per seconde genoeg */
  if(T-oud<30&&lx===null&&Math.abs(dx)+Math.abs(dy)<.0005)return;const dt=Math.min(.033,(T-oud)/1000);oud=T;vx+=(-60*dx-16*vx)*dt;vy+=(-60*dy-16*vy)*dt;dx+=vx*dt;dy+=vy*dt;teken(T)};
 const trek=e=>{const r=h.getBoundingClientRect(),x=(e.clientX-r.left)/em,y=(e.clientY-r.top)/em-.77;if(lx!==null){const k=(a,b)=>Math.max(-.035,Math.min(.035,a+b*.12));gx+=(x-gx)*.4;gy+=(y-gy)*.4;dx=k(dx,x-lx);dy=k(dy,y-ly)}else{gx=x;gy=y}lx=x;ly=y};
 const los=()=>{lx=ly=null};
 const begin=async()=>{await document.fonts.load('60px "Zacht Tattoo"').catch(()=>{});for(const l of lijnen)l.el.append(l.s);const maat=()=>{em=parseFloat(getComputedStyle(h.children[0]).fontSize)};maat();addEventListener('resize',maat);teken(performance.now());h.classList.add('huid');
  h.addEventListener('pointermove',trek);h.addEventListener('pointerleave',los);h.addEventListener('pointercancel',los);
  let ziet=false;const wissel=()=>{const a=ziet&&!document.hidden;if(a&&!aan){aan=true;oud=performance.now();requestAnimationFrame(lus)}else if(!a)aan=false};
  new IntersectionObserver(e=>{ziet=e[e.length-1].isIntersecting;wissel()}).observe(h);document.addEventListener('visibilitychange',wissel)};
 document.readyState=='complete'?setTimeout(begin,300):addEventListener('load',()=>setTimeout(begin,300));
}
}
