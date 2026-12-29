"""Tekent de tattoos (vrij naar Jessies eigen tattoos) als SVG-symbolen."""
import math, random, pathlib
Z, W = '#111', '#fff'
def pt(cx, cy, a, x, y):
    c, s = math.cos(a), math.sin(a); return f'{cx + x*c - y*s:.1f} {cy + x*s + y*c:.1f}'
def blad(cx, cy, deg, l, w, zwart=False, sw=4, arcering=3):
    """Puntig bloemblad vanaf (cx,cy), 0 graden is omhoog."""
    a = math.radians(deg); p = lambda x, y: pt(cx, cy, a, x, y)
    o = f'<path d="M{p(0,0)}C{p(-w,-l*.3)} {p(-w*.75,-l*.72)} {p(0,-l)}C{p(w*.75,-l*.72)} {p(w,-l*.3)} {p(0,0)}z" fill="{Z if zwart else W}" stroke="{Z}" stroke-width="{sw}" stroke-linejoin="round"/>'
    if zwart: return o + f'<path d="M{p(0,-l*.12)}L{p(0,-l*.8)}" stroke="{W}" stroke-width="{sw*.7:.1f}" stroke-linecap="round"/>'
    for i in range(-arcering, arcering + 1):
        k = i / (arcering + .6)
        o += f'<path d="M{p(k*w*.22,-l*.05)}Q{p(k*w*.7,-l*.25)} {p(k*w*.55,-l*(.56-.2*abs(k)))}" stroke="{Z}" stroke-width="{sw*.55:.1f}" fill="none" stroke-linecap="round"/>'
    return o
def roos(cx, cy, deg, l, w, sw=4):
    """Rond, ingekeept pioenblad met arcering."""
    a = math.radians(deg); p = lambda x, y: pt(cx, cy, a, x, y)
    o = f'<path d="M{p(0,0)}C{p(-w*.9,-l*.15)} {p(-w*1.15,-l*.98)} {p(-w*.36,-l)}Q{p(-w*.1,-l*1.02)} {p(0,-l*.86)}Q{p(w*.1,-l*1.02)} {p(w*.36,-l)}C{p(w*1.15,-l*.98)} {p(w*.9,-l*.15)} {p(0,0)}z" fill="{W}" stroke="{Z}" stroke-width="{sw}" stroke-linejoin="round"/>'
    for i in range(-3, 4):
        k = i / 3.4
        o += f'<path d="M{p(k*w*.3,-l*.3)}L{p(k*w*.62,-l*(.72-.12*abs(k)))}" stroke="{Z}" stroke-width="{sw*.6:.1f}" stroke-linecap="round"/>'
    return o
def stip(*ps, r=3.2): return ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{Z}"/>' for x, y in ps)
def spiegel(s): return s + f'<g transform="matrix(-1 0 0 1 200 0)">{s}</g>'

def lotus():
    o = blad(100, 200, 180, 36, 9, True) + spiegel(blad(100, 172, 214, 40, 11, True))
    o += blad(100, 142, 0, 134, 50, arcering=0) + blad(100, 138, 0, 104, 36, arcering=0, sw=5) + blad(100, 134, 0, 74, 23, True)
    for d, l, w in ((78, 66, 19), (54, 78, 22), (30, 76, 22)): o += blad(100, 176, d, l, w) + blad(100, 176, -d, l, w)
    o += blad(100, 186, 0, 82, 25) + blad(100, 186, 0, 40, 11, True)
    return o + stip((100, 236), (60, 40), (140, 40), (48, 62), (152, 62))
def boom():
    r = random.Random(12); o = f'<path d="M98 8h3l9 192h-20z" fill="{Z}"/>'
    y = 22
    while y < 172:
        for s in (-1, 1):
            l = (10 + (y - 14) * .46) * r.uniform(.6, 1.12); dy = r.uniform(2, 18); x2, y2 = 100 + s*l, y + dy
            o += f'<path d="M100 {y}Q{100+s*l*.5:.0f} {y+dy*1.3:.0f} {x2:.0f} {y2-6:.0f}" stroke="{Z}" stroke-width="{r.uniform(2.4,4.4):.1f}" fill="none" stroke-linecap="round"/>'
            for k in (.35, .55, .75, .92):
                q = l*k; h = r.uniform(7, 15)*min(1, .35 + y/110); yy = y + dy*k*.9 - 2
                o += f'<path d="M{100+s*q:.0f} {yy:.0f}l{s*h*.7:.0f} {-h if r.random()<.6 else h*.8:.0f}" stroke="{Z}" stroke-width="2.2" stroke-linecap="round"/>'
        y += r.uniform(7, 10.5)
    for x, yy, q in ((44, 224, 70), (66, 236, 82), (92, 238, 94), (118, 238, 106), (138, 234, 120), (160, 222, 132)):
        o += f'<path d="M100 190Q{q} 206 {x} {yy}" stroke="{Z}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M{(q+x)/2:.0f} {(206+yy)/2+2:.0f}l{(x-100)*.12:.0f} 14" stroke="{Z}" stroke-width="2.6" stroke-linecap="round"/>'
    return o
def bloem(cx, cy, r, off=0):
    o = ''.join(roos(cx, cy, off + k*72, r, r*.62, 3.2) for k in range(5))
    return o + f'<circle cx="{cx}" cy="{cy}" r="{r*.3:.1f}" fill="{Z}"/><circle cx="{cx}" cy="{cy}" r="{r*.13:.1f}" fill="{W}"/>'
def vaasje():
    o = ''.join(f'<path d="M{100+(x-100)*.12:.0f} 128Q{100+(x-100)*.3:.0f} {y+34} {x} {y}" stroke="{Z}" stroke-width="4.4" fill="none"/>' for x, y in ((74, 34), (42, 74), (140, 56), (112, 88), (20, 46), (176, 30), (168, 104)))
    for x, y, d, l in ((62, 92, -38, 36), (92, 74, -14, 40), (126, 88, 24, 34), (152, 58, 42, 40), (28, 66, -30, 36), (156, 112, 78, 34), (52, 118, -80, 34), (88, 112, 6, 36)): o += blad(x, y, d, l, 8, True, 2.6)
    o += bloem(76, 30, 28) + bloem(42, 78, 27, 20) + bloem(144, 62, 28, 40) + bloem(106, 92, 25, 10)
    o += f'<path d="M78 124h44l4 14H74z" fill="{Z}"/>'
    f = ''.join(f'<circle cx="{100-62*math.cos(a):.1f}" cy="{172-46*math.sin(a):.1f}" r="7" fill="{W}" stroke="{Z}" stroke-width="3"/>' for a in [math.radians(k) for k in range(-30, 60, 13)])
    o += spiegel(f) + f'<path d="M66 134C24 146 32 206 74 218h52c42-12 50-72 8-84z" fill="{Z}"/>'
    o += hart(100, 176, 1.3, 3) + ''.join(f'<text x="100" y="{y}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="15" textLength="{w}" lengthAdjust="spacingAndGlyphs" fill="{Z}">{t}</text>' for t, y, w in (('ALLES', 163, 54), ('KOMT', 179, 50), ('GOED', 195, 34)))
    return o + f'<path d="M58 238c0-14 14-22 42-22s42 8 42 22z" fill="{Z}"/>' + ''.join(f'<path d="M{x} 236v-8a4 4 0 0 1 8 0v8z" fill="{W}"/>' for x in (68, 82, 96, 110, 124))
def vogel():
    o = f'<path d="M2 142C-4 104 0 62 20 42 36 24 66 14 92 26c26 10 42 28 56 50 26 12 44 32 48 62 2 26-8 50-20 74-4-14-8-24-18-32-22 0-40-8-62-10-32-2-60 0-84-10-8-4-10-6-10-18z" fill="{W}" stroke="{Z}" stroke-width="5.5" stroke-linejoin="round"/>'
    o += f'<path d="M148 76c26 12 44 32 48 62 2 26-8 50-20 74-4-14-8-24-18-32-6-10-10-22-6-34 8-20 8-44-4-70z" fill="{Z}"/>' + ''.join(f'<path d="M{162+i*6} {98+i*9}q{10-i} 28 {4-i*1.5} {58-i*4}" stroke="{W}" stroke-width="2.8" fill="none" stroke-linecap="round"/>' for i in range(4))
    o += f'<ellipse cx="38" cy="96" rx="30" ry="37" fill="{W}" stroke="{Z}" stroke-width="5"/><ellipse cx="36" cy="97" rx="20" ry="27" fill="{Z}"/><path d="M24 92c2-8 6-12 12-14" stroke="{W}" stroke-width="3.4" fill="none" stroke-linecap="round"/>'
    o += f'<path d="M116 104c4-12 24-12 28 0 0 10-6 16-14 16s-14-6-14-16z" fill="{Z}"/><path d="M82 128c8-14 26-10 30 4 0 10-26 10-30-4z" fill="{Z}"/><path d="M8 150C50 144 110 146 154 166" stroke="{Z}" stroke-width="4.5" fill="none"/><path d="M72 86c18-2 32 0 44 6" stroke="{Z}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    o += ''.join(f'<path d="M{54+i*11} {32+i*1.5:.0f}q8 {12+i} {8+i} {26+i*2}" stroke="{Z}" stroke-width="2.8" fill="none" stroke-linecap="round"/>' for i in range(6))
    return o + ''.join(f'<path d="M{70+i*12} {152+i*.8:.0f}l-4 11" stroke="{Z}" stroke-width="2.8" stroke-linecap="round"/>' for i in range(6))
def pioen():
    o = ''.join(blad(100, 120, d, l, 25, True) for d, l in ((62, 104), (-62, 104), (100, 98), (-100, 98), (150, 112), (-150, 112), (0, 112)))
    for n, l, w, off in ((6, 78, 46, 30), (5, 56, 35, 0), (4, 36, 25, 45)):
        for i in range(n): o += roos(100, 120, off + i*360/n, l, w, 4)
    o += f'<circle cx="100" cy="120" r="12" fill="{Z}"/><path d="M95 122c0-8 10-8 10-1" stroke="{W}" stroke-width="3" fill="none" stroke-linecap="round"/>'
    return o + stip((26, 40), (38, 26), (174, 40), (162, 26), (100, 236), (14, 176), (186, 176))
def veer():
    o = ''
    def sliert(y, f, l, b, z):
        P = [(100, y), (100+f*.1*l, y+.4*l), (100+f*.34*l, y+.82*l), (100+f*.86*l, y+.98*l)]
        L, R = [], []
        for k in range(17):
            t = k/16; m = [(1-t)**3, 3*(1-t)**2*t, 3*(1-t)*t*t, t**3]; n = [-3*(1-t)**2, 3*(1-t)**2-6*(1-t)*t, 6*(1-t)*t-3*t*t, 3*t*t]
            x, yy = (sum(m[i]*P[i][q] for i in range(4)) for q in (0, 1)); dx, dy = (sum(n[i]*P[i][q] for i in range(4)) for q in (0, 1)); h = math.hypot(dx, dy); w = b*math.sin(math.pi*t**.75)
            L.append(f'{x-dy/h*w:.1f} {yy+dx/h*w:.1f}'); R.append(f'{x+dy/h*w:.1f} {yy-dx/h*w:.1f}')
        return f'<path d="M{"L".join(L+R[::-1])}z" fill="{z}" stroke="{Z}" stroke-width="3" stroke-linejoin="round"/>'
    for i, (y, l, g) in enumerate(((14, 44, .7), (30, 66, .95), (50, 84, 1.05), (74, 96, .95), (98, 104, .82), (122, 104, .62), (140, 96, .36))):
        for s in (-1, 1): o += sliert(y + (5 if s > 0 else 0), s*g, l, 5.4, W if (i + (s > 0)) % 3 == 0 else Z)
    return o + f'<path d="M100 2C97 60 103 120 100 236" stroke="{Z}" stroke-width="5" fill="none" stroke-linecap="round"/>' + stip((66, 26), (134, 26), (50, 50), (150, 50), (30, 214), (170, 214))
def schedel():
    o = f'<path d="M100 60C50 60 26 90 28 126c2 16 12 24 18 34 2 12 6 18 18 22l6 36c10 12 20 18 30 18s20-6 30-18l6-36c12-4 16-10 18-22 6-10 16-18 18-34 2-36-22-66-72-66z" fill="{W}" stroke="{Z}" stroke-width="5.5" stroke-linejoin="round"/>'
    h = f'<path d="M46 134c6-14 38-10 44 8 2 14-8 22-20 22S42 152 46 134z" fill="{Z}"/><path d="M100 160c-7 5-12 12-9 19 4 3 7 0 9-3z" fill="{Z}"/>'
    h += ''.join(f'<path d="M{50+i*5} {168+i*2}l5 10" stroke="{Z}" stroke-width="2.8" stroke-linecap="round"/>' for i in range(4))
    o += spiegel(h) + f'<path d="M70 192q30 9 60 0M72 214q28 9 56 0M70 203q30 9 60 0" stroke="{Z}" stroke-width="3.4" fill="none"/>' + ''.join(f'<path d="M{x} 194v24" stroke="{Z}" stroke-width="3" stroke-linecap="round"/>' for x in (77, 87, 96, 104, 113, 123))
    for k in range(12): o += blad(100, 70, k*30+15, 68, 17, False, 3.2, 1)
    for k in range(6): o += blad(100, 70, k*60, 60, 19, True, 3)
    for k in range(6): o += blad(100, 70, k*60+30, 42, 12, False, 3, 1)
    for k in range(6): o += blad(100, 70, k*60, 26, 7, False, 2.4, 0)
    return o + f'<path d="M22 104L100 134 178 104V113L100 144 22 113z" fill="{W}" stroke="{Z}" stroke-width="3.6" stroke-linejoin="round"/>'
def hart(cx, cy, s, sw):
    q = lambda x, y: f'{cx+x*s:.1f} {cy+y*s:.1f}'
    return f'<path d="M{q(0,30)}C{q(-46,-2)} {q(-34,-36)} {q(-12,-32)}C{q(-2,-30)} {q(0,-20)} {q(0,-14)}C{q(0,-20)} {q(2,-30)} {q(12,-32)}C{q(34,-36)} {q(46,-2)} {q(0,30)}z" fill="{W}" stroke="{Z}" stroke-width="{sw}" stroke-linejoin="round"/>'
def rand():
    """Schubben met harten, zoals het mandalapatroon; loopt naadloos door."""
    o = f'<path d="M0 176h256v62H0z" fill="{Z}"/>'
    for cx in (0, 128, 256):
        for r, w in ((64, 5), (47, 4)): o += f'<path d="M{cx-r} 186V100a{r} {r} 0 0 1 {2*r} 0V186" fill="{W}" stroke="{Z}" stroke-width="{w}"/>'
        for i in range(9):
            a = math.pi*i/8; o += f'<circle cx="{cx-55.5*math.cos(a):.1f}" cy="{100-55.5*math.sin(a):.1f}" r="5.4" fill="{Z}"/>'
        for y in (117, 134, 151, 168): o += stip((cx-55.5, y), (cx+55.5, y), r=5.4)
        o += hart(cx, 116, 1.08, 5) + hart(cx, 113, .56, 4) + blad(cx, 184, 0, 32, 10, True)
        o += f'<circle cx="{cx+64}" cy="24" r="6" fill="{Z}"/>'
    return o
def kraag():
    o = f'<path d="M0 12h256M0 62h256" stroke="{Z}" stroke-width="5"/>'
    for i in range(9): o += f'<path d="M{i*32-16} 62a16 16 0 0 1 32 0z" fill="{Z if i%2 else W}" stroke="{Z}" stroke-width="4"/><circle cx="{i*32}" cy="28" r="6" fill="{Z}"/>'
    return o
S = dict(vaasje=vaasje(), lotus=lotus(), schedel=schedel(), veer=veer(), vogel=vogel(), boom=boom(), pioen=pioen())
out = ''.join(f'<symbol id="{k}" viewBox="0 0 200 240">{v}</symbol>\n' for k, v in S.items())
out += f'<symbol id="rand" viewBox="0 0 256 238">{rand()}</symbol>\n<symbol id="kraag" viewBox="0 0 256 74">{kraag()}</symbol>\n<symbol id="ruit" viewBox="0 0 40 60"><path d="M20 4l12 18-12 18L8 22z" fill="{Z}"/>{stip((20, 54), r=4)}</symbol>\n'
p = pathlib.Path(__file__).parent; (p / 'symbols.svg.txt').write_text(out)
(p / 'proef.html').write_text('<body style="margin:0;background:#f4efe6">' + '<svg width="0" height="0">' + out + '</svg>' + ''.join(f'<svg width="330" height="396"><use href="#{k}"/></svg>' for k in S) + '<br><svg width="512" height="238"><use href="#rand" width="256"/><use href="#rand" x="256" width="256"/></svg><svg width="256" height="74"><use href="#kraag"/></svg>')
print(len(out))
