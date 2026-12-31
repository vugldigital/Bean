/* Bezoeken tellen. Er worden alleen optelsommen per dag bewaard, in een kleine Redis-database (Upstash).
   Geen cookies, geen IP-adressen, geen browsergegevens, niets waarmee je iemand herkent.
   dag:<jjjj-mm-dd> = { p:<pagina>: aantal keer bekeken, b:<herkomst>: aantal bezoeken } */
export const PAGINAS = ['voorpagina', 'galerij', 'keramiekles'];
export const BRONNEN = ['linkedin', 'google', 'zoek', 'ai', 'social', 'app', 'anders', 'direct'];

const env = einde => { const k = Object.keys(process.env).find(n => n.endsWith(einde)); return k && process.env[k]; };
export const gekoppeld = () => !!(env('KV_REST_API_URL') && env('KV_REST_API_TOKEN'));
async function vraag(opdrachten) {
  const r = await fetch(env('KV_REST_API_URL') + '/pipeline', { method: 'POST', headers: { authorization: 'Bearer ' + env('KV_REST_API_TOKEN') }, body: JSON.stringify(opdrachten), signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('teller ' + r.status);
  const w = await r.json(); for (const x of w) if (x.error) throw new Error(x.error);
  return w.map(x => x.result);
}
export const dag = (terug = 0) => { const d = new Date(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date()) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - terug); return d.toISOString().slice(0, 10); };

/* bron is leeg als iemand binnen de site doorklikt: wel een pagina, geen nieuw bezoek */
export function tel(pagina, bron) {
  const k = 'dag:' + dag(), o = [['HINCRBY', k, 'p:' + pagina, 1]];
  if (bron) o.push(['HINCRBY', k, 'b:' + bron, 1]);
  o.push(['EXPIRE', k, 34560000]);
  return vraag(o);
}
export async function overzicht(dagen = 30) {
  const d = Array.from({ length: dagen }, (_, i) => dag(dagen - 1 - i)), r = await vraag(d.map(x => ['HGETALL', 'dag:' + x]));
  return d.map((x, i) => { const v = r[i] || [], uit = { dag: x, p: {}, b: {} }; for (let j = 0; j < v.length; j += 2) uit[v[j][0]][v[j].slice(2)] = +v[j + 1]; return uit; });
}
