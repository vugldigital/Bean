/* Alles wat bewaard wordt, in een afgesloten Vercel Blob-opslag:
   wacht/<id>.json  ingestuurd, nog niet bekeken (naam + afbeelding)
   lamp/<id>.jpg    goedgekeurd
   galerij.json     de lijst die iedereen mag zien
   teller.json      hoeveel er vandaag en deze maand is ingestuurd
   Er worden geen IP-adressen, e-mailadressen of andere gegevens bewaard. */
import { put, get, del, list, BlobPreconditionFailedError } from '@vercel/blob';

export const SITE = process.env.SITE || 'https://bean.vugldigital.nl';
export const ID = /^[0-9a-f]{32}$/;
const dicht = { access: 'private' };

export const json = (inhoud, status = 200, extra = {}) => new Response(JSON.stringify(inhoud), { status, headers: {
  'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
export const voorSite = { 'access-control-allow-origin': SITE, vary: 'origin' };

export async function lees(pad) {
  const r = await get(pad, { ...dicht, useCache: false });
  return r ? { w: await new Response(r.stream).json(), etag: r.blob.etag } : null;
}
export const schrijf = (pad, inhoud, soort = 'application/json', opties = {}) =>
  put(pad, inhoud, { ...dicht, contentType: soort, addRandomSuffix: false, ...opties });
export const weg = pad => del(pad);
export async function bytes(pad) { const r = await get(pad, dicht); return r ? new Uint8Array(await new Response(r.stream).arrayBuffer()) : null; }
export async function wachtend() { const r = await list({ prefix: 'wacht/', limit: 100 }); return r.blobs.sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt)).map(b => b.pathname.slice(6, -5)); }

/* aanpassen zonder dat twee mensen tegelijk elkaars wijziging wissen */
export async function pasAan(pad, begin, doe) {
  for (let i = 0; ; i++) {
    const oud = await lees(pad), nieuw = doe(oud ? oud.w : begin);
    if (nieuw === null) return null;
    try { await schrijf(pad, JSON.stringify(nieuw), 'application/json', oud ? { ifMatch: oud.etag, allowOverwrite: true } : { allowOverwrite: false }); return nieuw; }
    catch (e) { if (i > 3 || (oud && !(e instanceof BlobPreconditionFailedError))) throw e; await new Promise(k => setTimeout(k, 60 + Math.random() * 200)); }
  }
}

/* de lijst een minuut onthouden, zodat veel bezoek de gratis opslag niet opmaakt */
let lijst = null, tot = 0;
export async function galerij(vers) {
  if (vers || !lijst || Date.now() > tot) { lijst = (await lees('galerij.json'))?.w.lampen || []; tot = Date.now() + 6e4; }
  return lijst;
}
export const vergeet = () => { lijst = null; };
