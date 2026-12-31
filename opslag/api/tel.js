/* Telt een bezoek op. Er komt alleen een paginanaam en een soort herkomst binnen. */
import { SITE } from '../lib/kast.js';
import { PAGINAS, BRONNEN, gekoppeld, tel } from '../lib/tel.js';

const leeg = status => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
/* rem per minuut, zodat een script de gratis database niet kan volpompen */
let minuut = 0, aantal = 0;

export async function POST(vraag) {
  if (vraag.headers.get('origin') !== SITE) return leeg(403);
  if (/bot|crawl|spider|preview|headless|lighthouse|facebookexternalhit/i.test(vraag.headers.get('user-agent') || 'bot')) return leeg(204);
  const t = await vraag.text().catch(() => ''); if (t.length > 40) return leeg(400);
  const [pagina, bron = ''] = t.split(' ');
  if (!PAGINAS.includes(pagina) || (bron && !BRONNEN.includes(bron))) return leeg(400);
  const nu = Math.floor(Date.now() / 6e4); if (nu !== minuut) { minuut = nu; aantal = 0; }
  if (++aantal > 200) return leeg(204);
  if (gekoppeld()) try { await tel(pagina, bron); } catch (e) { console.error(e); }
  return leeg(204);
}
