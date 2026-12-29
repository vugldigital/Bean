import random, json, pathlib, shutil, re
# ---- vul deze drie in en draai opnieuw ----
DOMEIN = "https://jessievanvugt.nl"   # voorlopig, nog niet bevestigd
LINKEDIN = "https://www.linkedin.com/in/jessie-van-vugt-82183b34a"  # volledige profiel-URL
EMAIL = ""
LIJST = ""   # openbare Spotify-playlist voor de knop Luister en lees; leeg = geen knop. De eigen mix 37i9dQZF1EJtDeMCbfdfZa geeft anderen een 404
# -------------------------------------------
R = pathlib.Path(__file__).parent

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

SEO_TITLE = "Jessie van Vugt | Marketing, communicatie en events regio Breda"
DESC = "Jessie van Vugt is vanaf 1 februari 2027 beschikbaar voor marketing, communicatie, projecten en events in de regio Breda, Oosterhout en Waalwijk."
DEEL = "Marketing, communicatie, projecten en events. Beschikbaar vanaf 1 februari 2027, regio Breda. Klei met mij."   # tekst bij delen op LinkedIn en WhatsApp
person_ld = {"@type": "Person", "@id": DOMEIN + "/#jessie", "name": "Jessie van Vugt", "givenName": "Jessie", "familyName": "van Vugt", "url": DOMEIN + "/",
  "description": DESC, "knowsLanguage": "nl",
  "image": DOMEIN + "/jessie-van-vugt.jpg", "jobTitle": "Marketing, communicatie, projecten en events",
  "knowsAbout": ["Marketing", "Communicatie", "Projectcoördinatie", "Evenementen organiseren", "Maatschappelijke impact", "Keramiek", "Schilderen"],
  "seeks": {"@type": "Demand", "name": "Baan in marketing, communicatie, projecten of events met maatschappelijke impact", "availabilityStarts": "2027-02-01",
    "areaServed": [{"@type": "City", "name": n} for n in ("Breda", "Oosterhout", "Waalwijk")]},
  "homeLocation": {"@type": "Place", "name": "Geertruidenberg, Noord-Brabant"},
  "alumniOf": {"@type": "CollegeOrUniversity", "name": "Fontys Academy for the Creative Economy"}}
if LINKEDIN: person_ld["sameAs"] = [LINKEDIN]
ld = {"@context": "https://schema.org", "@type": "ProfilePage", "url": DOMEIN + "/", "name": SEO_TITLE, "inLanguage": "nl",
  "dateCreated": "2026-12-29T18:00:00+01:00", "dateModified": "2026-12-29T18:00:00+01:00", "mainEntity": person_ld}
HEAD = f'''<meta name="description" content="{DESC}">
<link rel="canonical" href="{DOMEIN}/">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#0f0d0d">
<meta property="og:type" content="profile"><meta property="og:locale" content="nl_NL">
<meta property="og:title" content="Jessie van Vugt: alles komt goed"><meta property="og:description" content="{DEEL}"><meta property="og:site_name" content="Jessie van Vugt">
<meta property="og:url" content="{DOMEIN}/"><meta property="og:image" content="{DOMEIN}/og.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Jessie van Vugt, met een getatoeëerde keramieken octopus die een bord met Alles komt goed vasthoudt">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Jessie van Vugt: alles komt goed"><meta name="twitter:description" content="{DEEL}"><meta name="twitter:image" content="{DOMEIN}/og.jpg">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'''
PRE = '<meta name="claude:search" content="Persoonlijk online visitekaartje in het Nederlands van Jessie van Vugt. Zwarte pagina met een getatoeëerde keramieken octopus die een bord, kopjes en een lamp vasthoudt, met het thema Alles komt goed, een bord dat bezoekers zelf kleien en beschilderen, werk met links, beschikbaarheid en contact. Ook wel: portfolio, online cv, sollicitatiepagina.">'
li = LINKEDIN or "https://www.linkedin.com/search/results/people/?keywords=Jessie%20van%20Vugt"
contact = (f'<a class="btn" href="mailto:{EMAIL}">{EMAIL}</a>' if EMAIL else '') + f'<a class="btn" href="{li}" rel="me">Stuur me een bericht op LinkedIn</a>'

def make(out, title, head, end, speler='true'):
    h = (R / "template.html").read_text()
    if not LIJST: h = re.sub(r'<div class="luister".*?</a></div>|\{\n/\* De Spotify-speler.*?\n\}\n', '', h, flags=re.S)
    for k, v in dict(TITLE=title, HEAD=head, SCENE=(R / 'scene.js').read_text(), BORD=(R / 'bord.js').read_text(), LINKEDIN=li, LIJST=LIJST, SPELER=speler, K1=kwast(3), SYMBOLS=(R / 'symbols.svg.txt').read_text(), K2=kwast(11), K3=kwast(8), CONTACT=contact, END=end).items():
        h = h.replace(f'%%{k}%%', v)
    assert '%%' not in h
    out.write_text(h)

S = R / "site"
make(S / "index.html", SEO_TITLE, HEAD, '')
make(R / "preview.html", "Jessie van Vugt", PRE, '', 'false')   # de voorvertoning laat geen Spotify-speler toe, daar is het een gewone link
BOTS = ["OAI-SearchBot", "ChatGPT-User", "GPTBot", "PerplexityBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "Google-Extended"]
(S / "robots.txt").write_text("User-agent: *\nAllow: /\n\n# AI-zoekmachines zijn welkom\n" + "".join(f"User-agent: {x}\n" for x in BOTS) + f"Allow: /\n\nSitemap: {DOMEIN}/sitemap.xml\n")
(S / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{DOMEIN}/</loc><lastmod>2026-12-29</lastmod></url></urlset>\n')
(S / "favicon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0f0d0d"/><path d="M32 55C16 43 8 34 8 23c0-14 19-17 24-4 5-13 24-10 24 4 0 11-8 20-24 32z" fill="#f4efe6"/></svg>')
print(len(SEO_TITLE), len(DESC), (S / "index.html").stat().st_size)
