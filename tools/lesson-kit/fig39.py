src = open('/tmp/claude-0/s/296683783253/scratchpad/fig37.py').read(); exec(src[:src.index('o = (430, 440)')])
halo = lambda s: s.replace('<text', '<text stroke="#f5f8fb" stroke-width="9" stroke-linejoin="round" paint-order="stroke"')
def wedge(o, r, a, b, c): p, q = pol(o, r, a), pol(o, r, b); return f'<path d="M{o[0]} {o[1]}L{p[0]} {p[1]}A{r} {r} 0 0 0 {q[0]} {q[1]}Z" fill="{c}" fill-opacity=".22"/>'
dot = lambda o: f'<circle cx="{o[0]}" cy="{o[1]}" r="10" fill="{N}"/>'
at = lambda o, r, a: (lambda z: (z[0], z[1] + 14))(pol(o, r, a))
b = ''
for o, A, B, K, title, col in (((190, 420), 12, 62, 128, 'Εφεξής', G), ((590, 420), 10, 98, 55, 'Όχι εφεξής', '#b3261e')):
    lo = lambda p, q: (min(p, q), max(p, q))
    b += wedge(o, 175, *lo(A, B), G) + wedge(o, 135, *lo(B, K), OR) + ray(o, 215, A, N) + ray(o, 215, K, N) + ray(o, 255, B, V, 9) + dot(o)
    b += arc(o, 175, *lo(A, B), G, 5) + arc(o, 135, *lo(B, K), OR, 5)
    b += txt(at(o, 246, A), 'A', N, 40) + txt(at(o, 290, B), 'B', V, 40) + txt(at(o, 248, K), 'K', N, 40) + txt((o[0], o[1] + 52), 'O', N, 40) + txt((o[0] + (35 if o[0] < 300 else 85), 60), title, col, 42)
b += '<path d="M452 30V470" stroke="#cfdbe5" stroke-width="3"/>'
open('public/diagrams/adjacent-angles.svg', 'w').write(H.format(h=500, t='Εφεξής γωνίες και γωνίες που δεν είναι εφεξής', d='Αριστερά οι γωνίες AOB και BOK είναι δίπλα δίπλα, με κοινή πλευρά την OB. Δεξιά η OK είναι στο εσωτερικό της AOB και η μία γωνία σκεπάζει την άλλη.', b=b))
o = (450, 440); s = [11, 54, 112, 169]; b = ''
for (p, q), c, n in zip(zip(s, s[1:]), (G, OR, V), (43, 58, 57)):
    b += wedge(o, 150, p, q, c) + arc(o, 150, p, q, c, 6) + halo(txt(at(o, 198, (p + q) / 2), f'{n}°', c, 40))
for a, n in zip(s, 'ABKM'): b += ray(o, 330, a, N) + txt(at(o, 366, a), n, N, 42)
b += arc(o, 278, s[0], 85, N, 4) + arc(o, 278, 95, s[3], N, 4) + halo(txt(at(o, 278, 90), '158°', N, 40)) + dot(o) + txt((450, 494), 'O', N, 42)
open('public/diagrams/consecutive-angles.svg', 'w').write(H.format(h=520, t='Τρεις διαδοχικές γωνίες', d='Οι γωνίες AOB 43 μοιρών, BOK 58 μοιρών και KOM 57 μοιρών είναι διαδοχικές και αποτελούν μαζί την AOM, 158 μοιρών.', b=b))
