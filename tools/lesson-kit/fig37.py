from math import cos, sin, radians
H = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="{h}" viewBox="0 0 900 {h}" role="img" aria-labelledby="t d"><title id="t">{t}</title><desc id="d">{d}</desc><rect width="900" height="{h}" rx="24" fill="#f5f8fb"/><g font-family="Arial" font-weight="700" text-anchor="middle">{b}</g></svg>\n'
G, OR, N, V = '#0b6b63', '#b4530f', '#29475c', '#6d3fc0'
def pol(o, r, a): return round(o[0] + r * cos(radians(a)), 1), round(o[1] - r * sin(radians(a)), 1)
def ray(o, r, a, c, w=7):
    q = pol(o, r, a); return f'<path d="M{o[0]} {o[1]}L{q[0]} {q[1]}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
def txt(p, s, c=N, z=36, rot=None): return f'<text x="{p[0]}" y="{p[1]}" font-size="{z}" fill="{c}"' + (f' transform="rotate({rot} {p[0]} {p[1]})"' if rot is not None else '') + f'>{s}</text>'
def arc(o, r, a, b, c, w=5):
    p, q = pol(o, r, a), pol(o, r, b); return f'<path d="M{p[0]} {p[1]}A{r} {r} 0 0 0 {q[0]} {q[1]}" fill="none" stroke="{c}" stroke-width="{w}"/>'
o = (430, 440); R = 360
b = f'<path d="M{o[0]+R} {o[1]+18}V{o[1]}A{R} {R} 0 0 0 {o[0]-R} {o[1]}V{o[1]+18}Z" fill="#fdf0cf" stroke="#b07d1c" stroke-width="3"/><path d="M{o[0]-R} {o[1]}H{o[0]+R}" stroke="{N}" stroke-width="2"/>'
for v in range(0, 181, 5):
    p, q = pol(o, R, v), pol(o, R - (12 if v % 10 else 24), v); b += f'<path d="M{p[0]} {p[1]}L{q[0]} {q[1]}" stroke="{N}" stroke-width="{2 if v % 10 else 4}"/>'
late = ''
for v in range(0, 181, 10):
    if v % 20 and v not in (50,): continue
    if v in (40, 60): continue
    hot = v == 50
    for n, r, c in ((180 - v, 296, N), (v, 222, G)):
        p = pol(o, r, v)
        p = (p[0] + (-20 if v == 0 else 20 if v == 180 else 0), p[1] - (10 if v in (0, 180) else 0)) if v in (0, 180) else pol(o, r - 12, v)
        late += txt(p, n, c, 34, 90 - v if v not in (0, 180) else None).replace('<text', '<text stroke="#fdf0cf" stroke-width="9" stroke-linejoin="round" paint-order="stroke"')
b += ray(o, 420, 0, OR) + ray(o, 420, 50, OR) + late + arc(o, 90, 0, 50, V, 6) + txt(pol(o, 134, 20), '50°', V, 38) + f'<circle cx="{o[0]}" cy="{o[1]}" r="10" fill="{OR}"/>'
b += txt((o[0], o[1] + 58), 'O', OR, 40) + txt((866, 432), 'A', OR, 40) + txt((726, 116), 'B', OR, 40)
open('public/diagrams/protractor-reading.svg', 'w').write(H.format(h=520, t='Μέτρηση γωνίας με μοιρογνωμόνιο', d='Το κέντρο του μοιρογνωμονίου είναι στην κορυφή O. Η OA περνά από το 0 και η OB από το 50 της μέσα κλίμακας, που είναι το 130 της έξω.', b=b))
o = (300, 420); L = 340
b = ray(o, L + 60, 0, OR) + ray(o, L, 80, OR) + ray(o, L + 30, 40, V)
b += arc(o, 100, 0, 80, N, 5)
for m in (20, 60):
    p, q = pol(o, 88, m), pol(o, 112, m); b += f'<path d="M{p[0]} {p[1]}L{q[0]} {q[1]}" stroke="{N}" stroke-width="5"/>' + txt((lambda z: (z[0], z[1] + 12))(pol(o, 160, m)), '40°', N, 36)
b += f'<circle cx="{o[0]}" cy="{o[1]}" r="10" fill="{OR}"/>' + txt((268, 446), 'O', OR, 40) + txt((734, 432), 'A', OR, 40) + txt((366, 66), 'B', OR, 40) + txt((610, 176), 'K', V, 40)
open('public/diagrams/angle-bisector.svg', 'w').write(H.format(h=480, t='Διχοτόμος γωνίας', d='Η ημιευθεία OK χωρίζει τη γωνία AOB, που είναι 80 μοίρες, σε δύο ίσες γωνίες των 40 μοιρών.', b=b))
