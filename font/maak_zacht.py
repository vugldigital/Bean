"""Lettertype "Zacht Tattoo": de zachte hoofdletters onderaan Daans letterplaat, nagetekend als lijnen met dikte.
Breedtes en dikte zijn opgemeten op de plaat. B H J Q R V X Z, de meeste cijfers en leestekens zijn erbij ontworpen.
Gebruik: python3 maak_zacht.py uitvoer.woff2    Nodig: pip install fonttools brotli opencv-python-headless potracer shapely"""
import sys, re, cv2, numpy as np, potrace
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union
from shapely.affinity import translate, scale
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
D, R, K = 106, 30, 13                  # lijndikte, ronding buitenhoek, ronding binnenhoek
def ov(cx, cy, rx, ry, a=0, b=360, n=2.18):   # iets vierkante ovaal, graden, 0 = rechts, tegen de klok in
    t = np.radians(np.linspace(a, b, 90)); c, s = np.cos(t), np.sin(t)
    return list(zip(cx+rx*np.sign(c)*abs(c)**(2/n), cy+ry*np.sign(s)*abs(s)**(2/n)))
def pad(s):
    uit = []; deel = re.findall(r'([MLC])([^MLC]*)', s)
    for o, r in deel:
        v = [float(x) for x in r.split()]; P = list(zip(v[::2], v[1::2]))
        if o == 'M': uit.append(P)
        elif o == 'L': uit[-1] += P
        else:
            for i in range(0, len(P), 3):
                a, (b, c, d) = np.array(uit[-1][-1]), map(np.array, P[i:i+3])
                uit[-1] += [tuple((1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d) for t in np.linspace(.04, 1, 25)]
    return uit
S = lambda *d: [q for x in d for q in (pad(x) if isinstance(x, str) else [x])]
B, T = 57, 643                         # hartlijn onder en boven
L = {                                  # teken: (lijnen, afsnijden op grond- en kaplijn)
'A': (S('M 30 0 L 286 672 L 542 0','M 125 200 L 447 200'),1), 'B': (S('M 57 57 L 57 643 L 235 643 C 335 643 385 580 385 503 C 385 420 330 365 235 365 L 57 365','M 235 365 C 350 365 413 305 413 212 C 413 115 345 57 235 57 L 57 57'),0),
'C': (S(ov(300,350,243,303,42,318)),0), 'D': (S('M 57 57 L 57 643 L 200 643 C 375 643 473 530 473 350 C 473 170 375 57 200 57 L 57 57'),0),
'E': (S('M 428 643 L 57 643 L 57 57 L 428 57','M 57 357 L 392 357'),0), 'F': (S('M 57 0 L 57 643 L 410 643','M 57 345 L 375 345'),0),
'G': (S(ov(300,350,243,303,44,300),'M 312 318 L 500 318 L 500 0'),0), 'H': (S('M 57 0 L 57 700','M 463 0 L 463 700','M 57 357 L 463 357'),0),
'I': (S('M 57 0 L 57 700'),0), 'J': (S('M 330 700 L 330 230 C 330 110 270 47 180 47 C 100 47 50 95 32 170'),0),
'K': (S('M 57 0 L 57 700','M 520 760 L 57 262','M 215 432 L 520 -60'),1), 'L': (S('M 57 700 L 57 57 L 410 57'),0),
'M': (S('M 57 0 L 57 643 L 327 175 L 598 643 L 598 0'),2), 'N': (S('M 57 0 L 57 643 L 475 57 L 475 700'),2),
'O': (S(ov(296,350,239,303)),0), 'P': (S('M 57 0 L 57 643 L 235 643 C 345 643 413 575 413 465 C 413 355 345 287 235 287 L 57 287'),0),
'Q': (S(ov(296,350,239,303),'M 330 200 L 520 -20'),0), 'R': (S('M 57 0 L 57 643 L 240 643 C 350 643 413 580 413 475 C 413 370 350 307 240 307 L 57 307','M 250 307 L 455 -60'),1),
'S': (S('M 408 548 C 378 618 318 653 245 653 C 140 653 73 594 73 507 C 73 412 160 382 245 350 C 342 314 423 282 423 188 C 423 102 347 47 245 47 C 150 47 82 92 52 172'),0),
'T': (S('M 0 643 L 495 643','M 247 643 L 247 0'),0), 'U': (S('M 57 700 L 57 265 C 57 115 135 47 256 47 C 377 47 455 115 455 265 L 455 700'),0),
'V': (S('M 28 700 L 275 28 L 522 700'),1), 'W': (S('M 30 700 L 212 28 L 400 672 L 588 28 L 770 700'),1), 'X': (S('M 28 760 L 512 -60','M 512 760 L 28 -60'),1),
'Y': (S('M 10 760 L 276 325 L 542 760','M 276 325 L 276 0'),1), 'Z': (S('M 45 643 L 425 643 L 57 57 L 448 57'),2),
'0': (S(ov(240,350,183,303)),0), '1': (S('M 45 540 L 205 643 L 205 0'),0), '2': (S('M 58 500 C 70 595 140 653 230 653 C 330 653 392 590 392 500 C 392 400 330 330 72 57 L 450 57'),0),
'3': (S('M 62 560 C 95 620 150 653 225 653 C 325 653 383 595 383 515 C 383 425 315 370 190 370','M 190 370 C 330 370 408 305 408 207 C 408 110 335 47 225 47 C 135 47 70 90 45 160'),0),
'4': (S('M 375 0 L 375 643 L 57 200 L 506 200'),0), '5': (S('M 400 643 L 105 643 L 80 370 C 130 405 175 420 230 420 C 340 420 410 345 410 238 C 410 125 335 47 220 47 C 135 47 75 85 45 150'),0),
'6': (S(ov(245,235,185,188),'M 62 250 C 62 450 170 600 345 660'),0), '7': (S('M 30 643 L 415 643 L 150 -50'),1),
'8': (S(ov(240,503,150,150),ov(240,212,185,165)),0), '9': (S(ov(240,465,185,188),'M 423 450 C 423 250 315 100 140 40'),0),
'&': (S('M 560 330 C 530 160 420 47 260 47 C 140 47 62 110 62 205 C 62 370 375 390 375 535 C 375 610 325 653 255 653 C 185 653 135 610 135 535 C 135 420 330 250 545 20'),0),
'?': (S('M 50 520 C 65 605 130 653 215 653 C 315 653 375 595 375 510 C 375 390 215 375 215 215 L 215 200'),0), '!': (S('M 57 700 L 57 215'),0),
'-': (S('M 0 300 L 260 300'),0), '–': (S('M 0 300 L 460 300'),0), '—': (S('M 0 300 L 760 300'),0), '/': (S('M 0 -60 L 290 760'),0), '|': (S('M 57 -100 L 57 780'),0), '+': (S('M 0 330 L 420 330','M 210 120 L 210 540'),0),
'(': (S('M 230 790 C 20 560 20 140 230 -90'),0), ')': (S('M 0 790 C 210 560 210 140 0 -90'),0),
'#': (S('M 150 40 L 215 660','M 345 40 L 410 660','M 20 460 L 560 460','M 0 240 L 540 240'),0), '*': (S('M 150 680 L 150 400','M 30 610 L 270 470','M 30 470 L 270 610'),0),
'@': (S(ov(420,300,125,140),'M 545 440 L 545 260 C 545 190 600 160 655 175 C 745 200 770 290 765 360 C 750 560 610 670 425 670 C 200 670 60 510 60 300 C 60 80 210 -70 430 -70 C 520 -70 600 -45 660 0'),0)}
def vorm(lijnen, snij):
    d = D/2 - R; dun = unary_union([LineString(p).buffer(d, cap_style='flat', join_style='mitre', mitre_limit=8) for p in lijnen])
    if snij or any(y in (0, 700) for p in lijnen for _, y in p): dun = dun.intersection(box(-999, R, 1999, 700-R))
    # vrije uiteinden zijn ook afgerond: de ronding komt er aan alle kanten weer bij
    return dun.buffer(R).buffer(K).buffer(-K)
G = {c: vorm(*v) for c, v in L.items()}
G['*'] = unary_union([LineString(p).buffer(30) for p in pad('M 130 690 L 130 450 M 26 630 L 234 510 M 26 510 L 234 630')])
stip = Point(0,0).buffer(68); komma = unary_union([stip, LineString([(18,0),(-28,-125)]).buffer(33)])
onder = lambda g: translate(g, 0, -g.bounds[1]); st = onder(stip)
G['.'] = st; G[','] = translate(komma, 0, 68); G[':'] = st.union(translate(st, 0, 360)); G[';'] = G[','].union(translate(st, 0, 360)); G['•'] = G['·'] = translate(stip, 0, 350)
G['?'] = G['?'].union(translate(st, 215, 0)); G['!'] = G['!'].union(translate(st, 57, 0))
q = translate(komma, 0, 632); q6 = scale(q, -1, -1, origin=(0, 600)); G['’'] = G["'"] = q; G['‘'] = q6; G['”'] = G['"'] = q.union(translate(q, 190)); G['“'] = q6.union(translate(q6, 190))
p = scale(stip, .8, .8); mid = lambda c: {'I':57}.get(c, (G[c].bounds[0]+G[c].bounds[2])/2)
for c, b in zip('ËÖÜÏÄ', 'EOUIA'): G[c] = unary_union([G[b], translate(p, mid(b)-95, 825), translate(p, mid(b)+95, 825)])
for c, b, k in [*zip('ÉÁÓÍÚ','EAOIU',[1]*5), *zip('ÈÀ','EA',[-1]*2)]: G[c] = G[b].union(LineString([(mid(b)-45*k, 775), (mid(b)+50*k, 890)]).buffer(42))
F, OX, OY = 2, 100, 300
def raster(g):
    m = np.zeros((1300*F, 1300*F), 'uint8')
    for pl in getattr(g, 'geoms', [g]):
        for k, ring in enumerate([pl.exterior, *pl.interiors]):
            cv2.fillPoly(m, [np.array([((x+OX)*F*16, (y+OY)*F*16) for x, y in ring.coords]).round().astype('int32')], 0 if k else 255, shift=4)
    return m
paden, prof = {}, {}
for c, g in G.items():
    g = translate(g, -g.bounds[0]); m = raster(g); f = lambda q: (q.x/F-OX, q.y/F-OY); cs = []
    for k in potrace.Bitmap(m < 128).trace(turdsize=20, alphamax=1.2, opttolerance=.6):
        sg = []
        for t in k.segments: sg += [('l', f(t.c)), ('l', f(t.end_point))] if t.is_corner else [('c', f(t.c1), f(t.c2), f(t.end_point))]
        cs.append((f(k.start_point), sg))
    paden[c] = (cs, g.bounds[2]); b = m[::F, ::F] > 128; w = int(g.bounds[2])+OX
    prof[c] = (np.where(b.any(1), b.argmax(1)-OX, 9999), np.where(b.any(1), w-(b.shape[1]-1-b[:, ::-1].argmax(1)), 9999))
RUST = 45; naam = lambda c: f'u{ord(c):04X}'; orde = ['.notdef','space']+[naam(c) for c in paden]
fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(orde)
cm = {32:'space', 160:'space'}
for c in paden: cm[ord(c)] = naam(c); cm.setdefault(ord(c.lower()), naam(c))   # alleen hoofdletters, net als op de plaat
fb.setupCharacterMap(cm); gl = {'.notdef': TTGlyphPen(None).glyph(), 'space': TTGlyphPen(None).glyph()}; hm = {'.notdef':(500,0),'space':(290,0)}
for c, (cs, w) in paden.items():
    tp = TTGlyphPen(None); pen = Cu2QuPen(tp, 1)
    v = lambda q: (q[0]+RUST, q[1])
    for s0, sg in cs:
        pen.moveTo(v(s0))
        for t in sg[:-1] if sg[-1][0] == 'l' else sg: pen.lineTo(v(t[1])) if t[0] == 'l' else pen.curveTo(*map(v, t[1:]))
        pen.closePath()
    gl[naam(c)] = tp.glyph(); hm[naam(c)] = (round(w)+2*RUST, RUST)
fb.setupGlyf(gl)
for g in orde: hm[g] = (hm[g][0], getattr(fb.font['glyf'][g], 'xMin', 0) or 0)
fb.setupHorizontalMetrics(hm); fb.setupHorizontalHeader(ascent=900, descent=-220); fb.setupNameTable(dict(familyName='Zacht Tattoo', styleName='Regular'))
fb.setupOS2(sTypoAscender=900, sTypoDescender=-220, usWinAscent=1000, usWinDescent=260, sCapHeight=700, sxHeight=700); fb.setupPost()
kern = []; al = [c for c in paden if c.isalpha()]; band = slice(OY, OY+700)
for a in al:
    for b in al:
        r, l = np.minimum(prof[a][1][band], 150), np.minimum(prof[b][0][band], 150); raak = int((prof[a][1]+prof[b][0]).min())
        k = min(max(round(150-(r+l).mean()), 50-raak), 115)-2*RUST
        if abs(k) > 6: kern.append(f'pos {naam(a)} {naam(b)} {k};')
addOpenTypeFeaturesFromString(fb.font, 'feature kern {\n'+'\n'.join(kern)+'\n} kern;')
fb.save(sys.argv[1].replace('.woff2','.ttf')); fb.font.flavor = 'woff2'; fb.font.save(sys.argv[1]); print(len(paden), 'tekens,', len(kern), 'paren')
