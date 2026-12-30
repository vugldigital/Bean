/* De afbeelding van een goedgekeurde lamp: links met het licht uit, rechts met het licht aan. */
import { ID, bytes, galerij, json } from '../lib/kast.js';

/* net geplaatst en hier nog niet bekend? dan hooguit eens per tien seconden opnieuw kijken */
let keek = 0;
const kent = async id => { const heeft = l => l.some(x => x.id === id); if (heeft(await galerij())) return true; if (Date.now() - keek < 1e4) return false; keek = Date.now(); return heeft(await galerij(true)); };

export async function GET(vraag) {
  const id = new URL(vraag.url).searchParams.get('id') || '';
  try {
    if (!ID.test(id) || !(await kent(id))) return json({ fout: 'weg' }, 404);
    const b = await bytes(`lamp/${id}.jpg`); if (!b) return json({ fout: 'weg' }, 404);
    return new Response(b, { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'", 'cross-origin-resource-policy': 'cross-origin', 'cache-control': 'public, max-age=86400', 'vercel-cdn-cache-control': 'max-age=259200' } });
  } catch (e) { console.error(e); return json({ fout: 'opslag' }, 503); }
}
