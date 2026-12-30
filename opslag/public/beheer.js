const $ = i => document.getElementById(i), FOUT = { wachtwoord: 'Dit wachtwoord klopt niet.', wachten: 'Te vaak geprobeerd. Wacht tien minuten.', instellen: 'Stel in Vercel eerst een WACHTWOORD in van minstens 10 tekens en zet de site opnieuw online.', opslag: 'De opslag doet het nu niet. Is de Blob-opslag gekoppeld?', weg: 'Deze lamp is al weg.' };
let ww = '';
const vraag = async (actie, id) => { const r = await fetch('api/beheer', { method: 'POST', body: JSON.stringify({ wachtwoord: ww, actie, id }) }), w = await r.json().catch(() => ({})); if (!r.ok) throw new Error(FOUT[w.fout] || 'Er ging iets mis. Probeer het nog eens.'); return w; };
const meld = t => { $('stand').textContent = t; };
const maak = (soort, tekst, klas) => { const e = document.createElement(soort); if (tekst) e.textContent = tekst; if (klas) e.className = klas; return e; };
const tel = () => { $('niets').hidden = $('wacht').children.length > 0; $('leeg').hidden = $('lampen').children.length > 0; };
function kaart(id, naam, dag, beeld, nieuw) {
  const li = maak('li'), img = maak('img'), p = maak('p', naam || 'Zonder naam'), d = maak('div'); img.alt = 'Lamp van ' + (naam || 'iemand zonder naam') + ', links licht uit en rechts licht aan'; if (beeld) img.src = 'data:image/jpeg;base64,' + beeld;
  p.append(maak('br'), maak('small', dag)); li.append(img, p, d);
  const doe = (tekst, actie, klas, na) => { const b = maak('button', tekst, klas); b.type = 'button'; let zeker = actie !== 'weg'; b.onclick = async () => { if (!zeker) { zeker = true; b.textContent = 'Zeker weten?'; setTimeout(() => { zeker = false; b.textContent = tekst; }, 4000); return; } for (const x of d.children) x.disabled = true; try { await vraag(actie, id); li.remove(); na(); tel(); } catch (e) { meld(e.message); for (const x of d.children) x.disabled = false; } }; d.append(b); };
  if (nieuw) doe('Plaatsen', 'goed', 'vol', () => { meld('Geplaatst. Binnen een paar minuten staat de lamp in de galerij.'); $('lampen').prepend(kaart(id, naam, dag, beeld)); });
  doe('Weggooien', 'weg', '', () => meld('Weggegooid.')); return li;
}
$('in').onsubmit = async e => { e.preventDefault(); ww = $('ww').value; meld('Even kijken...');
  try { const { wacht, lampen } = await vraag('lijst'); $('in').hidden = true; $('alles').hidden = false; meld(''); $('wacht').replaceChildren(); $('lampen').replaceChildren(); tel();
    for (const id of wacht) { const l = await vraag('bekijk', id).catch(() => null); if (l) $('wacht').append(kaart(id, l.naam, l.dag, l.beeld, true)); tel(); }
    /* de foto's van geplaatste lampen pas ophalen als ze in beeld komen */
    const kijk = new IntersectionObserver(r => r.forEach(async x => { if (!x.isIntersecting) return; kijk.unobserve(x.target); const f = await vraag('foto', x.target.dataset.id).catch(() => null); if (f) x.target.querySelector('img').src = 'data:image/jpeg;base64,' + f.beeld; }));
    for (const l of lampen) { const k = kaart(l.id, l.naam, l.dag); k.dataset.id = l.id; $('lampen').append(k); kijk.observe(k); } tel();
  } catch (f) { meld(f.message); } };
