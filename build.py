import random, json, pathlib, shutil, re
# ---- vul deze drie in en draai opnieuw ----
DOMEIN = "https://bean.vugldigital.nl"
LINKEDIN = "https://www.linkedin.com/in/jessie-van-vugt-82183b34a"  # volledige profiel-URL
EMAIL = ""
LIJST = "https://open.spotify.com/track/6YV41nvBKsBGBkrl5U7QYm"   # nummer of openbare playlist achter Luister en lees; leeg = geen knop
# -------------------------------------------
R = pathlib.Path(__file__).parent

# de datum van de laatste update: vanzelf de dag waarop de site gebouwd wordt (tekst, sitemap en zoekmachinegegevens)
from datetime import datetime
from zoneinfo import ZoneInfo
_nu = datetime.now(ZoneInfo("Europe/Amsterdam")); VANDAAG = _nu.strftime("%Y-%m-%d")
VANDAAG_TEKST = f"{_nu.day} {'januari februari maart april mei juni juli augustus september oktober november december'.split()[_nu.month - 1]} {_nu.year}"

def kwast(seed):
    """Droge kwaststreek: ongelijke haren langs de bovenrand."""
    r = random.Random(seed); x = 0.0; h = 34; doel = 30; d = 'M0 84'
    while x < 1440:
        if r.random() < .05: doel = r.uniform(10, 52)
        h += (doel - h) * .12
        w = r.uniform(1.5, 6); top = max(1, h + r.gauss(0, 3.2))
        if r.random() < .1: top = min(78, h + r.uniform(12, 36))      # uitgelopen haar
        elif r.random() < .05: top = max(0, h - r.uniform(6, 14))      # spetter omhoog
        d += f'L{x:.1f} {top:.1f}L{min(1440, x + w):.1f} {top + r.uniform(-1.5, 1.5):.1f}'
        x += w
    return d + 'L1440 84z'

# Waar de lampen van bezoekers bewaard worden (map opslag/, draait op Vercel). Leeg = geen knop, geen galerij, geen links ernaartoe.
import os
OPSLAG = os.environ.get('OPSLAG', 'https://bean-galerij.vercel.app')
SEO_TITLE = "Jessie van Vugt | Marketing, communicatie en events regio Breda"
DESC = "Jessie van Vugt zoekt vanaf 1 februari 2027 een baan in marketing, communicatie, projecten of events in de regio Breda, Oosterhout en Waalwijk."
DEEL = "Marketing, communicatie, projecten en events. Beschikbaar vanaf 1 februari 2027, regio Breda. Klei met mij."   # tekst bij delen op LinkedIn en WhatsApp
person_ld = {"@type": "Person", "@id": DOMEIN + "/#jessie", "name": "Jessie van Vugt", "givenName": "Jessie", "familyName": "van Vugt", "url": DOMEIN + "/",
  "description": DESC, "knowsLanguage": "nl",
  "image": [DOMEIN + "/jessie-van-vugt.jpg", DOMEIN + "/jessie-polaroid.webp"], "jobTitle": "Marketing, communicatie, projecten en events",
  "knowsAbout": ["Marketing", "Communicatie", "Projectcoördinatie", "Evenementen organiseren", "Maatschappelijke impact", "Keramiek", "Schilderen"],
  "seeks": {"@type": "Demand", "name": "Op zoek naar een nieuwe baan in marketing, communicatie, projecten of events met maatschappelijke impact", "availabilityStarts": "2027-02-01",
    "areaServed": [{"@type": "City", "name": n} for n in ("Breda", "Oosterhout", "Waalwijk")]},
  "homeLocation": {"@type": "Place", "name": "Geertruidenberg, Noord-Brabant"},
  "alumniOf": {"@type": "CollegeOrUniversity", "name": "Fontys Academy for the Creative Economy"}}
if LINKEDIN: person_ld["sameAs"] = [LINKEDIN]
ld = {"@context": "https://schema.org", "@type": "ProfilePage", "url": DOMEIN + "/", "name": SEO_TITLE, "inLanguage": "nl",
  "dateCreated": "2026-12-29T18:00:00+01:00", "dateModified": _nu.isoformat(timespec="minutes"), "mainEntity": person_ld}
HEAD = f'''<meta name="description" content="{DESC}">
<link rel="canonical" href="{DOMEIN}/">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#0f0d0d">
<meta property="og:type" content="profile"><meta property="og:locale" content="nl_NL">
<meta property="og:title" content="Jessie van Vugt: alles komt goed"><meta property="og:description" content="{DEEL}"><meta property="og:site_name" content="Jessie van Vugt">
<meta property="og:url" content="{DOMEIN}/"><meta property="og:image" content="{DOMEIN}/og.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Portret van Jessie van Vugt op een polaroid, met haar groene keramieken octopus ervoor">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Jessie van Vugt: alles komt goed"><meta name="twitter:description" content="{DEEL}"><meta name="twitter:image" content="{DOMEIN}/og.jpg">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''
PRE = '<meta name="claude:search" content="Persoonlijk online visitekaartje in het Nederlands van Jessie van Vugt. Zwarte pagina met haar eigen keramiek in 3D, het thema Alles komt goed, een lamp die bezoekers zelf kleien en glazuren, werk met links, beschikbaarheid en contact. Ook wel: portfolio, online cv, sollicitatiepagina.">'
li = LINKEDIN or "https://www.linkedin.com/search/results/people/?keywords=Jessie%20van%20Vugt"
contact = (f'<a class="btn" href="mailto:{EMAIL}">{EMAIL}</a>' if EMAIL else '') + f'<a class="btn" href="{li}" rel="me">Stuur me een bericht op LinkedIn</a>'

def tattoolijn(lijn, vulling, b=300, h=100, r=34):
    """Knoprand als een met de hand gezette tattoolijn: zacht, met wisselende dikte. Voor border-image."""
    from math import sin, cos, pi, hypot
    P = []; m = 9
    def recht(a, c, n): P.extend((a[0]+(c[0]-a[0])*i/n, a[1]+(c[1]-a[1])*i/n) for i in range(n))
    def hoek(x, y, a0, n=9): P.extend((x+r*cos(a0+pi/2*i/n), y+r*sin(a0+pi/2*i/n)) for i in range(n))
    recht((m+r, m), (b-m-r, m), 14); hoek(b-m-r, m+r, -pi/2); recht((b-m, m+r), (b-m, h-m-r), 4); hoek(b-m-r, h-m-r, 0)
    recht((b-m-r, h-m), (m+r, h-m), 14); hoek(m+r, h-m-r, pi/2); recht((m, h-m-r), (m, m+r), 4); hoek(m+r, m+r, pi)
    n = len(P); W = []
    for i, (x, y) in enumerate(P):
        (x0, y0), (x1, y1) = P[i-1], P[(i+1) % n]; l = hypot(x1-x0, y1-y0) or 1; t = 2*pi*i/n
        w = .9*sin(3*t+1)+.6*sin(7*t); d = 2.5+1.05*sin(2*t+.6)+.6*sin(5*t+2)
        nx, ny = (y1-y0)/l, -(x1-x0)/l; W.append(((x+nx*(w+d), y+ny*(w+d)), (x+nx*(w-d), y+ny*(w-d)), (x+nx*w, y+ny*w)))
    def pad(k, om=False):
        q = [z[k] for z in W][::-1 if om else 1]; mid = lambda a, c: f'{(a[0]+c[0])/2:.1f} {(a[1]+c[1])/2:.1f}'
        return 'M' + mid(q[-1], q[0]) + ''.join(f'Q{q[i][0]:.1f} {q[i][1]:.1f} {mid(q[i], q[(i+1) % n])}' for i in range(n)) + 'Z'
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {b} {h}" width="{b}" height="{h}">' + (f'<path d="{pad(2)}" fill="{vulling}"/>' if vulling else '') + f'<path d="{pad(0)}{pad(1, True)}" fill="{lijn}"/></svg>'
    return 'url("data:image/svg+xml,' + s.replace('"', "'").replace('#', '%23').replace('<', '%3C').replace('>', '%3E') + '")'
LIJNEN = dict(RAND_BOT_VOL=tattoolijn('#f4efe6', '#f4efe6'), RAND_BOT=tattoolijn('#f4efe6', ''), RAND_ZWART_VOL=tattoolijn('#0f0d0d', '#0f0d0d'), RAND_ZWART=tattoolijn('#0f0d0d', ''))

def naamdata(regel, spatie=30):
    """Letteromtrekken van de naam als korte bochten, zodat ze soepel kunnen buigen (naam.js)."""
    import uharfbuzz as hb
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    pad = R / 'font/zachttattoo.ttf'; f = TTFont(pad); gs = f.getGlyphSet(); orde = f.getGlyphOrder()
    font = hb.Font(hb.Face(hb.Blob.from_file_path(str(pad)))); buf = hb.Buffer(); buf.add_str(regel); buf.guess_segment_properties(); hb.shape(font, buf)
    x, uit = 0, []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        pen = DecomposingRecordingPen(gs); gs[orde[info.codepoint]].draw(pen); c = cur = start = None
        def bocht(a, b, d):
            n = max(1, round(((a[0]-d[0])**2 + (a[1]-d[1])**2) ** .5 / 130)); P = lambda t: tuple((1-t)**2*a[i] + 2*t*(1-t)*b[i] + t*t*d[i] for i in (0, 1))
            for k in range(n):
                p, q, m = P(k/n), P((k+1)/n), P((k+.5)/n); s = tuple(2*m[i] - (p[i]+q[i])/2 for i in (0, 1))
                c.extend([round(s[0]+x), round(-s[1]), round(q[0]+x), round(-q[1])])
        for op, a in pen.value:
            if op == 'moveTo': cur = start = a[0]; c = [round(cur[0]+x), round(-cur[1])]; uit.append(c)
            elif op == 'lineTo': bocht(cur, ((cur[0]+a[0][0])/2, (cur[1]+a[0][1])/2), a[0]); cur = a[0]
            elif op == 'qCurveTo':
                for i, b in enumerate(a[:-1]):
                    d = a[-1] if i == len(a)-2 else tuple((b[k]+a[i+1][k])/2 for k in (0, 1)); bocht(cur, b, d); cur = d
            elif op == 'closePath' and cur != start: bocht(cur, ((cur[0]+start[0])/2, (cur[1]+start[1])/2), start)
        x += pos.x_advance + spatie
    return dict(w=x, c=uit)
NAAM = json.dumps([naamdata('JESSIE'), naamdata('VAN VUGT', 49)], separators=(',', ':'))   # nodig: pip install fonttools uharfbuzz

def make(out, title, head, end, speler='true'):
    h = (R / "template.html").read_text()
    lamp = (R / 'lamp.js').read_text(); mag = OPSLAG and speler == 'true'   # de voorvertoning mag niets versturen
    if not mag: h = re.sub(r'<!--galerij-->.*?<!--/galerij-->', '', h, flags=re.S); h, lamp = (re.sub(r'/\*galerij.*?/\*einde galerij\*/\n?', '', x, flags=re.S) for x in (h, lamp))
    h = re.sub('<!--/?galerij-->', '', h); lamp = lamp.replace('%%OPSLAG%%', OPSLAG)
    if not LIJST: h = re.sub(r'<div class="luister".*?</a></div>|\{\n/\* De Spotify-speler.*?\n\}\n', '', h, flags=re.S)
    for k, v in dict(LIJNEN, TITLE=title, HEAD=head, SCENE=(R / 'scene.js').read_text(), BAL=(R / 'bal.js').read_text(), LAMP=lamp, LINKEDIN=li, NAAM=(R / 'naam.js').read_text(), NAAMDATA=NAAM, LIJST=LIJST, SPELER=speler, K1=kwast(3), SYMBOLS=(R / 'symbols.svg.txt').read_text(), K2=kwast(11), K3=kwast(8), VANDAAG=VANDAAG, VANDAAG_TEKST=VANDAAG_TEKST, CONTACT=contact, END=end).items():
        h = h.replace(f'%%{k}%%', v)
    assert '%%' not in h
    h = re.sub(r'<a (?![^>]*target=)(?=[^>]*href="https?:)', '<a target="_blank" rel="noopener" ', h)   # links naar buiten: altijd een nieuw tabblad
    out.write_text(h)

def slot(pad):
    """Beveiliging: alleen onze eigen scripts en bestanden, plus de Spotify-speler, mogen draaien."""
    import hashlib, base64
    h = pad.read_text()
    if OPSLAG:   # de bezoekersteller, op elke pagina hetzelfde
        naam = dict(index='voorpagina').get(pad.stem, pad.stem)
        h = h.replace('</body>', '<script>' + (R / 'tel.js').read_text().replace('%%OPSLAG%%', OPSLAG).replace('%%PAGINA%%', naam) + '</script>\n</body>', 1)
    s = [x for a, x in re.findall(r'<script([^>]*)>(.*?)</script>', h, re.S) if 'ld+json' not in a]
    som = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(x.encode()).digest()).decode() + "'" for x in s)
    regel = f"default-src 'none'; script-src {som}; style-src 'unsafe-inline'; img-src 'self' data: blob:{' ' + OPSLAG if OPSLAG and pad.stem == 'galerij' else ''}; font-src 'self'; connect-src 'self'{' ' + OPSLAG if OPSLAG else ''}; frame-src https://open.spotify.com; base-uri 'none'; form-action 'none'"
    pad.write_text(re.sub(r'(<meta charset[^>]*>)', lambda m: m[1] + f'<meta http-equiv="Content-Security-Policy" content="{regel}"><meta name="referrer" content="strict-origin-when-cross-origin">', h, count=1))

S = R / "site"
make(S / "index.html", SEO_TITLE, HEAD, '')
slot(S / "index.html")
def les():
    """De inschrijfpagina voor de keramiekles, in de stijl van de onepager: /keramiekles"""
    t = (R / "template.html").read_text(); js = (R / 'lamp.js').read_text(); h = (R / "les.html").read_text()
    basis = t[t.index('@font-face'):t.index('.btn.lijn{')]
    for k, v in LIJNEN.items(): basis = basis.replace(f'%%{k}%%', v)
    titel, zin, adres = "Keramiekles met Jessie van Vugt", "Samen met Jessie iets van klei maken? Zet je naam in de klei en schrijf je in.", DOMEIN + "/keramiekles"
    head = f'<meta name="description" content="{zin}">\n<link rel="canonical" href="{adres}">\n<link rel="icon" href="favicon.svg" type="image/svg+xml">\n<meta name="theme-color" content="#0f0d0d">\n<meta property="og:type" content="website"><meta property="og:locale" content="nl_NL"><meta property="og:title" content="{titel}"><meta property="og:description" content="{zin}"><meta property="og:url" content="{adres}"><meta property="og:image" content="{DOMEIN}/og-les.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Een plak klei met Keramiekles Jessie erin gedrukt"><meta name="twitter:card" content="summary_large_image">'
    keuzes = ''.join(f'<label><input type="radio" name="maak" value="{w}"{" checked" if w == "verras" else ""}><span>{n}</span></label>' for w, n in dict(kopje='Kopje', bord='Bord', lamp='Lamp', octopus='Octopus', verras='Weet ik nog niet').items())
    for k, v in dict(TITLE=titel, HEAD=head, BASIS=basis, KEUZES=keuzes, K3=kwast(8), LINKEDIN=li, LES=(R / 'les.js').read_text().replace('%%FILTER%%', js[js.index('const geheim='):js.index('const keur=')])).items(): h = h.replace(f'%%{k}%%', v)
    assert '%%' not in h
    (S / "keramiekles.html").write_text(re.sub(r'<a (?![^>]*target=)(?=[^>]*href="https?:)', '<a target="_blank" rel="noopener" ', h))
    slot(S / "keramiekles.html")
les()

def galerij():
    """De lampen van bezoekers: /galerij. De lijst komt uit de opslag, de pagina zelf is gewoon een bestand."""
    js = (R / 'lamp.js').read_text(); f = js[js.index('const naam='):js.index('const keur=')]; doos = R / 'opslag'
    # het naamfilter van de site geldt ook in de opslag, zodat niemand er omheen kan
    (doos / 'lib/naam.js').write_text('/* gemaakt door build.py uit lamp.js, niet hier aanpassen */\n' + js[js.index('const geheim='):js.index('const naam=')] + 'export ' + f.replace("const naam=()=>{const n=$('naam').value.", "const naam=s=>{const n=s."))
    uit = S / 'galerij.html'
    if not OPSLAG: uit.unlink(missing_ok=True); return
    t = (R / 'template.html').read_text(); h = (R / 'galerij.html').read_text(); basis = t[t.index('@font-face'):t.index('.btn.lijn{')]
    for k, v in LIJNEN.items(): basis = basis.replace(f'%%{k}%%', v)
    titel, zin, adres = 'Lampen gemaakt door bezoekers | Jessie van Vugt', 'Lampen die bezoekers op deze site kleiden, glazuurden en bakten. Tik er een aan en het licht gaat aan.', DOMEIN + '/galerij'
    head = f'<meta name="description" content="{zin}">\n<link rel="canonical" href="{adres}">\n<link rel="icon" href="favicon.svg" type="image/svg+xml">\n<meta name="theme-color" content="#0f0d0d">\n<meta property="og:type" content="website"><meta property="og:locale" content="nl_NL"><meta property="og:title" content="Lampen gemaakt door bezoekers"><meta property="og:description" content="{zin}"><meta property="og:url" content="{adres}"><meta property="og:image" content="{DOMEIN}/og.jpg"><meta name="twitter:card" content="summary_large_image">'
    for k, v in dict(TITLE=titel, HEAD=head, BASIS=basis, LINKEDIN=li, OPSLAG=OPSLAG).items(): h = h.replace(f'%%{k}%%', v)
    assert '%%' not in h
    uit.write_text(re.sub(r'<a (?![^>]*target=)(?=[^>]*href="https?:)', '<a target="_blank" rel="noopener" ', h)); slot(uit)
galerij()
import base64
b64 = lambda n: base64.b64encode((S / n).read_bytes()).decode()
make(R / "preview.html", "Jessie van Vugt", PRE + f'<script>self.KERAMIEK="{b64("keramiek.bin")}";self.GLAZUUR="data:image/webp;base64,{b64("keramiek.webp")}"</script>', '', 'false')   # de voorvertoning laat geen Spotify-speler toe, daar is het een gewone link
BOTS = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "Google-Extended"]
(S / "robots.txt").write_text("User-agent: *\nAllow: /\n\n# AI-zoekmachines zijn welkom\n" + "".join(f"User-agent: {x}\n" for x in BOTS) + f"Allow: /\n\nSitemap: {DOMEIN}/sitemap.xml\n")
(S / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>{DOMEIN}/</loc><lastmod>{VANDAAG}</lastmod>{"".join(f"<image:image><image:loc>{DOMEIN}/{b}</image:loc></image:image>" for b in ("jessie-van-vugt.jpg", "jessie-van-vugt-druk.webp", "jessie-polaroid.webp", "keramiek-octopus.webp", "keramiek-tegel.webp", "keramiek-controller.webp", "keramiek-lijst.webp", "keramiek-schaal.webp"))}</url><url><loc>{DOMEIN}/keramiekles</loc><lastmod>{VANDAAG}</lastmod></url>{f'<url><loc>{DOMEIN}/galerij</loc></url>' if OPSLAG else ''}</urlset>\n')
(S / "favicon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0f0d0d"/><path d="M32 55C16 43 8 34 8 23c0-14 19-17 24-4 5-13 24-10 24 4 0 11-8 20-24 32z" fill="#f4efe6"/></svg>')
print(len(SEO_TITLE), len(DESC), (S / "index.html").stat().st_size)
