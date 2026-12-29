"""Zet de letterplaat van Daan om in een echt lettertype (AllesKomtGoed).
Gebruik: python3 maak_font.py letterplaat.jpeg uitvoer.woff2
Nodig: pip install fonttools brotli opencv-python-headless potracer"""
import sys, cv2, numpy as np, potrace
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
im = cv2.imread(sys.argv[1], 0); UIT = sys.argv[2]; F = 8
HK, HO = 9.86, 12.2          # schaal hoofdletters en onderkast: op de plaat staan die op verschillende maten
# (bovenkant, onderkant, basislijn, schaal, tekens)
RIJEN = [(255,352,339.5,HK,'ABCDEFGHI'),(358,455,441.5,HK,'JKLMNOPQR'),(460,555,543,HK,'STUVWXYZ'),
         (585,672,649,HO,'abcdefghijklmn'),(674,755,729,HO,'opqrstuvwxyz'),(772,850,839,HO,'0123456789'),(860,940,926,HO,'!?&.,-*@#')]
paden = {}                   # teken -> lijst contouren in fontmaten, linkerkant op 0
def spoor(mask_grijs, x0, y0, basis, s):
    g = cv2.GaussianBlur(cv2.resize(mask_grijs, None, fx=F, fy=F, interpolation=cv2.INTER_CUBIC), (0,0), F*.62)
    cur = potrace.Bitmap(g >= 128).trace(turdsize=150, alphamax=1.15, opttolerance=.9)
    p = lambda q: ((q.x/F + x0)*s, (basis - y0 - q.y/F)*s)
    uit = []
    for c in cur:
        segs = []
        for t in c.segments:
            if t.is_corner: segs += [('l', p(t.c)), ('l', p(t.end_point))]
            else: segs.append(('c', p(t.c1), p(t.c2), p(t.end_point)))
        uit.append((p(c.start_point), segs))
    return uit
def grenzen(cs):
    P = [q for st, sg in cs for q in [st]+[x[-1] for x in sg]]
    xs, ys = zip(*P); return min(xs), min(ys), max(xs), max(ys)
def schuif(cs, dx, dy=0, k=1):
    m = lambda q: (q[0]*k+dx, q[1]*k+dy)
    return [(m(st), [(t[0], *map(m, t[1:])) for t in sg]) for st, sg in cs]
for y0,y1,basis,s,tekens in RIJEN:
    rij = im[y0:y1, 80:785]
    n, lab, st, _ = cv2.connectedComponentsWithStats((rij < 128).astype('uint8'))
    delen = sorted([[int(st[i][0]), int(st[i][0]+st[i][2]), [i]] for i in range(1,n) if st[i][4] > 8])
    vak = []
    for a,b,i in delen:      # punten horen bij hun letter
        if vak and a < vak[-1][1]-2: vak[-1][1] = max(b, vak[-1][1]); vak[-1][2] += i
        else: vak.append([a,b,i])
    assert len(vak) == len(tekens), (tekens, len(vak))
    for (a,b,i), ch in zip(vak, tekens):
        a, b = max(0,a-4), b+4
        eigen = cv2.dilate(np.isin(lab[:,a:b], i).astype('uint8'), np.ones((5,5)))
        cs = spoor(np.where(eigen, rij[:,a:b], 255).astype('uint8'), 0, y0, basis, s)
        paden[ch] = schuif(cs, -grenzen(cs)[0])
# tekens die niet op de plaat staan, opgebouwd uit wat er wel staat
hoogste = lambda ch: grenzen(paden[ch])[3]
def stapel(basis, delen):
    x0,_,x1,_ = grenzen(paden[basis]); uit = list(paden[basis])
    for d, dx, dy in delen:
        a = grenzen(d); uit += schuif(d, (x0+x1)/2+dx-(a[0]+a[2])/2, dy-a[1])
    return uit
punt = paden['.']; pt = schuif(punt, 0, 0, .82)
def lijn(P):                 # recht streepje als contour (met de klok mee)
    return [(P[0], [('l', q) for q in P[1:]+P[:1]])]
scherp = lijn([(0,0),(60,150),(165,150),(62,0)]); plat = lijn([(165,0),(103,0),(0,150),(105,150)])
paden['ı'] = [c for c in paden['i'] if grenzen([c])[1] < 300]
for l, bron in dict(ë='e', ö='o', ü='u', ï='ı', ä='a', Ë='E', Ö='O', Ü='U', Ï='I').items():
    paden[l] = stapel(bron, [(pt,-82,hoogste(bron)+75),(pt,82,hoogste(bron)+75)])
for l, bron, t in [('é','e',scherp),('è','e',plat),('á','a',scherp),('ó','o',scherp),('í','ı',scherp),('ú','u',scherp),('à','a',plat),('É','E',scherp)]:
    paden[l] = stapel(bron, [(t,0,hoogste(bron)+60)])
komma = paden[',']; k = grenzen(komma); op = 700-k[3]
paden['’'] = paden["'"] = schuif(komma, 0, op)
draai = [((k[2]-st[0], 700-(st[1]-k[1])), [(t[0], *[(k[2]-q[0], 700-(q[1]-k[1])) for q in t[1:]]) for t in sg]) for st, sg in komma]
paden['‘'] = draai
dub = lambda c: c + schuif(c, k[2]+45)
paden['”'] = paden['"'] = dub(paden['’']); paden['“'] = dub(draai)
paden[':'] = punt + schuif(punt, 0, 330); paden[';'] = komma + schuif(punt, 0, 330)
paden['·'] = schuif(punt, 0, 250)
b = grenzen(paden['-']); paden['–'] = lijn([(0,b[1]),(0,b[3]),(520,b[3]),(520,b[1])]); paden['—'] = lijn([(0,b[1]),(0,b[3]),(820,b[3]),(820,b[1])])
paden['/'] = lijn([(0,-60),(270,760),(360,760),(90,-60)]); paden['|'] = lijn([(0,-100),(0,780),(80,780),(80,-100)])
paden['('] = [((250,780),[('c',(40,560),(40,120),(250,-100)),('l',(160,-100)),('c',(-60,120),(-60,560),(160,780)),('l',(250,780))])]
paden[')'] = [((0,780),[('l',(90,780)),('c',(310,560),(310,120),(90,-100)),('l',(0,-100)),('c',(210,120),(210,560),(0,780))])]
# afstand: gemiddelde lucht tussen twee letters gelijk trekken
def profiel(ch):
    g = np.zeros((1000, 1300), 'uint8'); lijnen = []
    for st, sg in paden[ch]:
        P = [st]; cur = st
        for t in sg:
            if t[0]=='l': P.append(t[1])
            else: P += [tuple((1-u)**3*np.array(cur)+3*u*(1-u)**2*np.array(t[1])+3*u*u*(1-u)*np.array(t[2])+u**3*np.array(t[3])) for u in np.linspace(.15,1,7)]
            cur = t[-1]
        lijnen.append(np.array([(int(x), int(y+200)) for x,y in P]))
    cv2.fillPoly(g, lijnen, 1); br = int(grenzen(paden[ch])[2])
    L = np.where(g.any(1), g.argmax(1), 9999); Rr = np.where(g.any(1), br-(1299-g[:, ::-1].argmax(1)), 9999)
    return L, Rr
prof = {c: profiel(c) for c in paden}
def lucht(a, b):             # gemiddelde ruimte bij aanraking, diepe inhammen tellen beperkt mee
    band = slice(200, 900) if a.isupper() and b.isupper() else slice(200, 680)
    r = np.minimum(prof[a][1][band], 130); l = np.minimum(prof[b][0][band], 130); som = r + l
    return som.mean(), (prof[a][1]+prof[b][0]).min()
RUST = 34
naam = lambda c: f'u{ord(c):04X}'
volgorde = ['.notdef','space']+[naam(c) for c in paden]
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(volgorde)
fb.setupCharacterMap({32:'space', 160:'space', **{ord(c): naam(c) for c in paden}})
gl, hm = {'.notdef': TTGlyphPen(None).glyph(), 'space': TTGlyphPen(None).glyph()}, {'.notdef':(500,0),'space':(270,0)}
for c, cs in paden.items():
    tp = TTGlyphPen(None); pen = Cu2QuPen(tp, 1.2, reverse_direction=False)
    for st, sg in schuif(cs, RUST):
        pen.moveTo(st)
        for t in sg[:-1] if sg[-1][0]=='l' else sg:
            pen.lineTo(t[1]) if t[0]=='l' else pen.curveTo(*t[1:])
        pen.closePath()
    gl[naam(c)] = tp.glyph(); hm[naam(c)] = (round(grenzen(cs)[2])+2*RUST, RUST)
fb.setupGlyf(gl); 
for g in volgorde: hm[g] = (hm[g][0], getattr(fb.font['glyf'][g], 'xMin', 0) or 0)
fb.setupHorizontalMetrics(hm); fb.setupHorizontalHeader(ascent=880, descent=-240)
fb.setupNameTable(dict(familyName='Alles Komt Goed', styleName='Regular')); fb.setupOS2(sTypoAscender=880, sTypoDescender=-240, usWinAscent=1000, usWinDescent=260, sCapHeight=700, sxHeight=470); fb.setupPost()
letters = [c for c in paden if c.isalpha()]; kern = []
for a in letters:
    for bb in letters:
        if a.islower() and bb.isupper(): continue
        m, raak = lucht(a, bb); doel = 128
        w = round(doel - m); w = max(w, 38-int(raak)); w = min(w, 120) - 2*RUST
        if abs(w) > 7: kern.append(f'pos {naam(a)} {naam(bb)} {w};')
addOpenTypeFeaturesFromString(fb.font, 'feature kern {\n'+'\n'.join(kern)+'\n} kern;')
fb.save(UIT.replace('.woff2','.ttf')); fb.font.flavor='woff2'; fb.font.save(UIT); print(len(paden), 'tekens,', len(kern), 'paren')
