src=open('/tmp/claude-0/s/230882255545/scratchpad/fig45.py').read(); exec(src[:src.index("r=92; b=''")])
import math
def dash(p,q): return f'<path d="M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}" stroke="{N}" stroke-width="4" stroke-dasharray="12 10"/>'
# The axis leans 70 degrees; n is the unit normal to it.
a=math.radians(70); u=(math.cos(a),-math.sin(a)); n=(math.sin(a),math.cos(a))
Hf=(330,250); P=lambda t,s:(Hf[0]+t*u[0]+s*n[0],Hf[1]+t*u[1]+s*n[1])
A,A2=P(0,-190),P(0,190); K=P(-150,0)
b=seg(P(-205,0),P(225,0),OR,6)+dash(A,A2)
q=[P(20,0),P(20,20),P(0,20)]; b+=f'<path d="M{q[0][0]:.1f} {q[0][1]:.1f}L{q[1][0]:.1f} {q[1][1]:.1f}L{q[2][0]:.1f} {q[2][1]:.1f}" fill="none" stroke="{N}" stroke-width="4"/>'
for s in (-95,95): b+=seg(P(-13,s),P(13,s),V,5)
b+=dot(A)+dot(A2)+dot(Hf)+dot(K)
ti=lambda p,t,c=N,z=36: txt((round(p[0]),round(p[1])+12),t,c,z)
b+=ti(P(0,-222),'A')+ti(P(4,226),'A′',V)+ti(P(-30,-26),'H')+ti(P(-150,-32),'K')+ti(P(205,30),'ε',OR)
b+=f'<g font-size="32" text-anchor="start" fill="{N}">'+''.join(f'<text x="640" y="{y}">{t}</text>' for y,t in ((170,'AA′ ⊥ ε'),(225,'HA = HA′'),(280,'AA′ = 2 · AH'),(335,'K′ = K')))+'</g>'
open('public/diagrams/symmetric-point.svg','w').write(H_.format(h=490,t='Συμμετρικά σημεία ως προς ευθεία',d='Μια πλάγια ευθεία ε και τα συμμετρικά σημεία A και A′. Το τμήμα AA′ είναι κάθετο στην ε και η ε περνά από το μέσο του H. Το K είναι σημείο της ε και είναι συμμetρικό του εαυτού του.'.replace('et','ετ'),b=b))
A,B,C=(150,110),(230,340),(450,250); m=lambda p:(900-p[0],p[1])
poly=lambda ps,c:f'<path d="M'+'L'.join(f'{x} {y}' for x,y in ps)+f'Z" fill="{c}" fill-opacity=".15" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
b=dash(A,m(A))+dash(B,m(B))+poly((A,B,C),G)+poly((m(A),m(B),C),V)+seg((450,25),(450,425),OR,6)+sq((450,110),1,1,18)+sq((450,340),1,-1,18)
for p in (A,B,C,m(A),m(B)): b+=dot(p)
b+=ti((116,110),'A')+ti((784,110),'A′',V)+ti((210,378),'B')+ti((694,378),'B′',V)+ti((495,250),'C')+ti((480,48),'ε',OR)
open('public/diagrams/symmetric-triangles.svg','w').write(H_.format(h=450,t='Συμμετρικά τρίγωνα ως προς ευθεία',d='Το τρίγωνο ABC αριστερά και το συμμετρικό του A′B′C δεξιά από την κατακόρυφη ευθεία ε. Η κορυφή C είναι πάνω στην ε και μένει στη θέση της. Τα τμήματα AA′ και BB′ είναι κάθετα στην ε και η ε περνά από τα μέσα τους.',b=b))
