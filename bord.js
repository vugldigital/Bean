{
/* Maak een bord: tattoos stempelen en met de kwast tekenen. Alles blijft in de browser. */
const $=i=>document.getElementById(i),cv=$('bord'),c=cv.getContext('2d'),S=1080,R=500,TAU=Math.PI*2,KEY='bord-v1';
const ids=['pioen','lotus','vogel','veer','schedel','boom','vaasje'],beeld={};
let werk=[],keuze='pioen',bezig=null;
try{const w=JSON.parse(sessionStorage.getItem(KEY)||'[]');if(Array.isArray(w))werk=w.filter(x=>x&&(x.p||ids.includes(x.id)))}catch{}
const laad=id=>beeld[id]??=new Promise(ok=>{const s=$(id),v=s.getAttribute('viewBox'),im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);
 im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="720" viewBox="${v}">${s.innerHTML}</svg>`)});
const klaar={};
const inkt=k=>{k.save();k.beginPath();k.arc(0,0,R-30,0,TAU);k.clip();k.lineCap=k.lineJoin='round';
 for(const w of werk){if(w.p){k.strokeStyle=k.fillStyle='#111';k.lineWidth=w.d;k.beginPath();if(w.p.length<2){k.arc(w.p[0][0],w.p[0][1],w.d/2,0,TAU);k.fill();continue}
   k.moveTo(...w.p[0]);for(let i=1;i<w.p.length-1;i++){const a=w.p[i],b=w.p[i+1];k.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}k.lineTo(...w.p[w.p.length-1]);k.stroke()}
  else if(klaar[w.id]){k.save();k.translate(w.x,w.y);k.rotate(w.r);k.drawImage(klaar[w.id],-w.s/2,-w.s*.6,w.s,w.s*1.2);k.restore()}}
 k.restore();
 k.strokeStyle=k.fillStyle='#111';k.lineWidth=15;k.beginPath();k.arc(0,0,R-10,0,TAU);k.stroke();k.lineWidth=6;k.beginPath();k.arc(0,0,R-48,0,TAU);k.stroke();
 for(let i=0;i<48;i++){const a=i*TAU/48;k.beginPath();k.arc((R-29)*Math.cos(a),(R-29)*Math.sin(a),6.5,0,TAU);k.fill()}};
const bord=k=>{const g=k.createRadialGradient(-150,-190,40,0,0,R);g.addColorStop(0,'#fff');g.addColorStop(.72,'#f1ebe0');g.addColorStop(.8,'#d9d2c6');g.addColorStop(.86,'#f7f2e9');g.addColorStop(1,'#cdc5b8');
 k.fillStyle=g;k.beginPath();k.arc(0,0,R,0,TAU);k.fill();inkt(k)};
const teken=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,S,S);c.translate(S/2,S/2);c.save();c.shadowColor='#0007';c.shadowBlur=30;c.shadowOffsetY=14;c.fillStyle='#ccc';c.beginPath();c.arc(0,0,R-2,0,TAU);c.fill();c.restore();bord(c);
 $('leeg').hidden=werk.length>0;$('terug').disabled=$('nieuw').disabled=!werk.length;$('stuur').hidden=!werk.length};
const bewaar=()=>{teken();try{sessionStorage.setItem(KEY,JSON.stringify(werk))}catch{}
 $('status').textContent='';$('open').hidden=true;
 /* de octopus houdt het bord van de bezoeker vast */
 if(werk.length){const o=document.createElement('canvas');o.width=o.height=1024;const k=o.getContext('2d');k.translate(512,512);k.scale(1.02,1.02);inkt(k);self.octopusBord?.(o)}};
const plek=e=>{const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*S-S/2),Math.round((e.clientY-r.top)/r.height*S-S/2)]};
const maat=()=>+$('maat').value;
const stempel=(x,y)=>{if(Math.hypot(x,y)>R-40)return;werk.push({id:keuze,x,y,r:+(Math.random()*.5-.25).toFixed(2),s:maat()*3.6});bewaar()};
cv.addEventListener('click',e=>{if(keuze!='kwast')stempel(...plek(e))});
cv.addEventListener('keydown',e=>{if(e.key!='Enter'&&e.key!=' ')return;e.preventDefault();const a=Math.random()*TAU,q=Math.random()*270;if(keuze!='kwast')stempel(q*Math.cos(a),q*Math.sin(a))});
cv.addEventListener('pointerdown',e=>{if(keuze!='kwast'||e.button)return;cv.setPointerCapture(e.pointerId);bezig={p:[plek(e)],d:Math.round(maat()*.22)};werk.push(bezig);teken()});
cv.addEventListener('pointermove',e=>{if(!bezig)return;const q=plek(e),l=bezig.p[bezig.p.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>5){bezig.p.push(q);teken()}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{if(bezig){bezig=null;bewaar()}});
$('doos').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;keuze=b.dataset.id;cv.classList.toggle('kwasten',keuze=='kwast');for(const x of $('doos').children)x.setAttribute('aria-pressed',x==b)});
$('terug').addEventListener('click',()=>{werk.pop();bewaar()});
$('nieuw').addEventListener('click',()=>{werk=[];bewaar()});
/* de afbeelding: het bord op zwart, met een bijschrift */
const plaatje=()=>new Promise((ok,nee)=>{const o=document.createElement('canvas');o.width=1080;o.height=1350;const k=o.getContext('2d');k.fillStyle='#0f0d0d';k.fillRect(0,0,1080,1350);k.save();k.translate(540,570);k.scale(.96,.96);bord(k);k.restore();
 k.fillStyle='#f4efe6';k.textAlign='center';k.font='800 128px Grenze,serif';k.fillText('Alles komt goed',540,1220);k.font='600 32px Archivo,sans-serif';k.fillText('Voor Jessie van Vugt',540,1286);o.toBlob(b=>b?ok(b):nee(new Error('leeg')),'image/png')});
$('stuur').addEventListener('click',async()=>{const st=$('status');st.textContent='';
 /* de ClipboardItem krijgt een belofte, zodat het ook in Safari nog bij de klik hoort */
 const belofte=plaatje(),mobiel=matchMedia('(pointer:coarse)').matches;let tekst='';
 try{
  if(mobiel&&navigator.canShare){const f=new File([await belofte],'mijn-bord.png',{type:'image/png'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f]});tekst='Bewaard? Stuur je bord dan mee in je DM.'}}
  if(!tekst&&self.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'image/png':belofte})]);tekst='Je bord is gekopieerd. Plak het in je DM.'}
 }catch(e){if(e.name=='AbortError')return}
 if(!tekst){try{const u=URL.createObjectURL(await belofte),a=document.createElement('a');a.href=u;a.download='mijn-bord.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),9e3);tekst='Je bord staat bij je downloads. Lukt dat niet? Maak dan een screenshot.'}catch{tekst='Maak een screenshot van je bord en stuur die mee.'}}
 st.textContent=tekst;$('open').hidden=false});
document.fonts.load('800 60px Grenze').catch(()=>{});
teken();
/* tekeningen pas laden als dit deel in beeld komt */
const kijk=new IntersectionObserver(async e=>{if(!e.some(x=>x.isIntersecting))return;kijk.disconnect();await Promise.all(ids.map(async i=>{klaar[i]=await laad(i)}));werk.length?bewaar():teken()},{rootMargin:'600px'});kijk.observe(cv);
}
