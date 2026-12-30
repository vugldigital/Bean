/* Is dit een gewone JPEG met precies onze maat? Geeft hem terug zonder extra gegevens, of null. */
export function schoneJpeg(b, breed, hoog) {
  if (b.length < 2000 || b.length > 300_000 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const heel = [b.subarray(0, 2)]; let maat = false;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const s = b[i + 1], n = b.readUInt16BE(i + 2), eind = i + 2 + n; if (n < 2 || eind > b.length) return null;
    if (s === 0xda) { const slot = b.indexOf(Buffer.from([0xff, 0xd9]), eind); if (!maat || slot !== b.length - 2) return null; heel.push(b.subarray(i)); return Buffer.concat(heel); }
    if (s === 0xc0 || s === 0xc2) { if (b.readUInt16BE(i + 5) !== hoog || b.readUInt16BE(i + 7) !== breed) return null; maat = true; }
    /* kleurprofiel en tabellen blijven, commentaar en fotogegevens (Safari zet die erin) gaan eruit */
    if ([0xe0, 0xe2, 0xdb, 0xc4, 0xc0, 0xc2, 0xdd].includes(s)) heel.push(b.subarray(i, eind));
    else if (!(s === 0xfe || (s >= 0xe1 && s <= 0xef))) return null;
    i = eind;
  }
  return null;
}
