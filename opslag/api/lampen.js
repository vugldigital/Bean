/* GET: de goedgekeurde lampen. POST: een lamp insturen, die eerst langs de goedkeurpagina gaat. */
import { randomUUID } from 'node:crypto';
import { SITE, json, voorSite, galerij, pasAan, schrijf } from '../lib/kast.js';
import { naam } from '../lib/naam.js';
import { schoneJpeg } from '../lib/jpeg.js';

const PER_DAG = 60, PER_MAAND = 400, PER_BEZOEKER = 5, MAX = 420_000;
const recent = new Map();
const teVaak = wie => { const nu = Date.now(); if (recent.size > 5000) recent.clear(); const t = (recent.get(wie) || []).filter(x => nu - x < 36e5); if (t.length >= PER_BEZOEKER) return true; t.push(nu); recent.set(wie, t); return false; };

export async function GET() {
  try { return json({ lampen: await galerij() }, 200, { ...voorSite, 'cache-control': 'public, max-age=30', 'vercel-cdn-cache-control': 'max-age=60, stale-while-revalidate=3600' }); }
  catch (e) { console.error(e); return json({ fout: 'opslag' }, 503, voorSite); }
}

export async function POST(vraag) {
  const nee = (fout, status) => json({ fout }, status, voorSite);
  if (vraag.headers.get('origin') !== SITE) return nee('herkomst', 403);
  if (+(vraag.headers.get('content-length') || 0) > MAX) return nee('groot', 413);
  let w; try { const t = await vraag.text(); if (t.length > MAX) return nee('groot', 413); w = JSON.parse(t); } catch { return nee('vorm', 400); }
  if (!w || typeof w !== 'object' || w.akkoord !== true || typeof w.naam !== 'string' || typeof w.beeld !== 'string' || w.naam.length > 60) return nee('vorm', 400);
  const wie = naam(w.naam); if (wie === null) return nee('naam', 422);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(w.beeld)) return nee('beeld', 422);
  const beeld = schoneJpeg(Buffer.from(w.beeld, 'base64'), 1280, 640); if (!beeld) return nee('beeld', 422);
  if (teVaak(vraag.headers.get('x-real-ip') || '')) return nee('vol', 429);
  try {
    const dag = new Date().toISOString().slice(0, 10), maand = dag.slice(0, 7);
    const plek = await pasAan('teller.json', {}, t => { const d = t.dag === dag ? t.d : 0, m = t.maand === maand ? t.m : 0; return d >= PER_DAG || m >= PER_MAAND ? null : { dag, d: d + 1, maand, m: m + 1 }; });
    if (!plek) return nee('vol', 429);
    await schrijf(`wacht/${randomUUID().replaceAll('-', '')}.json`, JSON.stringify({ naam: wie, dag, beeld: beeld.toString('base64') }));
    return json({ ok: true }, 201, voorSite);
  } catch (e) { console.error(e); return nee('opslag', 503); }
}
