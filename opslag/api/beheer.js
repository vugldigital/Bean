/* Voor de goedkeurpagina. Alles hier vraagt het wachtwoord. */
import { createHash, timingSafeEqual } from 'node:crypto';
import { ID, json, lees, wachtend, schrijf, weg, bytes, pasAan, galerij, vergeet } from '../lib/kast.js';
import { gekoppeld, overzicht } from '../lib/tel.js';

const som = s => createHash('sha256').update(String(s)).digest();
let mis = [];

export async function POST(vraag) {
  const echt = process.env.WACHTWOORD || '';
  if (echt.length < 10) return json({ fout: 'instellen' }, 503);
  const nu = Date.now(); mis = mis.filter(t => nu - t < 6e5); if (mis.length >= 10) return json({ fout: 'wachten' }, 429);
  let w; try { w = JSON.parse((await vraag.text()).slice(0, 2000)); } catch { return json({ fout: 'vorm' }, 400); }
  if (!w || !timingSafeEqual(som(w.wachtwoord), som(echt))) { mis.push(nu); await new Promise(k => setTimeout(k, 700)); return json({ fout: 'wachtwoord' }, 401); }
  try {
    if (w.actie === 'lijst') return json({ wacht: await wachtend(), lampen: await galerij(true) });
    if (w.actie === 'bezoek') return json(gekoppeld() ? { dagen: await overzicht() } : { dagen: null });
    if (!ID.test(w.id || '')) return json({ fout: 'vorm' }, 400);
    const bak = `wacht/${w.id}.json`, lamp = `lamp/${w.id}.jpg`;
    if (w.actie === 'bekijk') { const l = await lees(bak); return l ? json({ naam: l.w.naam, dag: l.w.dag, beeld: l.w.beeld }) : json({ fout: 'weg' }, 404); }
    if (w.actie === 'foto') { const b = await bytes(lamp); return b ? json({ beeld: Buffer.from(b).toString('base64') }) : json({ fout: 'weg' }, 404); }
    if (w.actie === 'goed') {
      const l = await lees(bak); if (!l) return json({ fout: 'weg' }, 404);
      await schrijf(lamp, Buffer.from(l.w.beeld, 'base64'), 'image/jpeg', { allowOverwrite: true });
      await pasAan('galerij.json', { lampen: [] }, g => ({ lampen: [{ id: w.id, naam: l.w.naam, dag: l.w.dag }, ...g.lampen.filter(x => x.id !== w.id)] }));
      await weg(bak); vergeet(); return json({ ok: true });
    }
    if (w.actie === 'weg') {
      if ((await galerij(true)).some(l => l.id === w.id)) { await pasAan('galerij.json', { lampen: [] }, g => ({ lampen: g.lampen.filter(x => x.id !== w.id) })); vergeet(); }
      await weg([bak, lamp]); return json({ ok: true });
    }
    return json({ fout: 'vorm' }, 400);
  } catch (e) { console.error(e); return json({ fout: 'opslag' }, 503); }
}
