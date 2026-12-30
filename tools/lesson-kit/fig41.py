src = open('/tmp/claude-0/s/296683783253/scratchpad/fig39.py').read(); exec(src[:src.index("b = ''\nfor o, A, B, K, title")])
b = ''

def ln(p,a,l,r,c,w=7): x,y=pol(p,l,a+180),pol(p,r,a); return f'<path d="M{x[0]} {x[1]}L{y[0]} {y[1]}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
def sq(p,a,z=26): x=pol(p,z,a); y=pol(x,z,a+90); w=pol(p,z,a+90); return f'<path d="M{x[0]} {x[1]}L{y[0]} {y[1]}L{w[0]} {w[1]}" fill="none" stroke="{N}" stroke-width="4"/>'
o=(205,290)
b+=ln(o,25,165,165,G)+ln(o,-35,165,165,OR)+dot(o)+txt((o[0],o[1]+62),'A',N,40)+txt(at(pol(o,140,25),36,115),'ε',G,40)+txt(at(pol(o,140,-35),36,55),'ζ',OR,40)+txt((205,62),'Τεμνόμενες',N,38)+txt((205,480),'ένα κοινό σημείο',N,32)
b+='<path d="M420 30V490" stroke="#cfdbe5" stroke-width="3"/>'
A=(560,300); t=12; B=pol(A,190,t)
b+=ln(A,t,95,300,V)+ln(A,t+90,125,165,G)+ln(B,t+90,125,165,OR)+sq(A,t)+sq(B,t)
b+=txt(at(pol(A,140,t+90),34,t),'ε',G,40)+txt(at(pol(B,140,t+90),34,t),'ζ',OR,40)+txt(at(pol(A,275,t),36,t-90),'η',V,40)+txt((660,62),'Παράλληλες',N,38)+txt((660,480),'κανένα κοινό σημείο',N,32)
open('public/diagrams/line-positions-g7.svg','w').write(H.format(h=510,t='Τεμνόμενες και παράλληλες ευθείες',d='Αριστερά οι ευθείες ε και ζ τέμνονται στο A. Δεξιά οι ευθείες ε και ζ είναι κάθετες στην η και δεν έχουν κοινό σημείο.',b=b))
b=''
def poly(ps,fill,st,extra=''): return '<path d="M'+'L'.join(f'{p[0]} {p[1]}' for p in ps)+f'Z{extra}" fill="{fill}" fill-rule="evenodd" stroke="{st}" stroke-width="4" stroke-linejoin="round"/>'
def tri(p,a,o=1):
    i=pol(pol(p,36,a),34,a+90); h=[i,pol(i,96,a),pol(i,66,a+90)]
    return f'<g opacity="{o}">'+poly([p,pol(p,230,a),pol(p,160,a+90)],'#cdeae5',G,'M'+'L'.join(f'{q[0]} {q[1]}' for q in h)+'Z')+sq(p,a,20)+'</g>'
t=10; o=(300,470); T=pol(o,200,t+90); r0,r1=pol(o,55,t-90),pol(o,400,t+90)
b+=poly([r0,r1,pol(r1,56,t+180),pol(r0,56,t+180)],'#fdf0cf','#b07d1c')
for k in range(0,440,20):
    p=pol(r0,k+8,t+90); q=pol(p,14 if k%100 else 26,t+180); b+=f'<path d="M{p[0]} {p[1]}L{q[0]} {q[1]}" stroke="#b07d1c" stroke-width="2.5"/>'
b+=tri(o,t,.45)+tri(T,t)+ln(o,t,250,540,OR)+ln(T,t,250,540,V)
M=pol(T,170,t); p,q=pol(o,350,t),pol(T,350,t); p2,q2=pol(p,40,t+90),pol(q,40,t-90)
b+=f'<path d="M{p2[0]} {p2[1]}L{q2[0]} {q2[1]}" stroke="{N}" stroke-width="6"/>'+poly([q2,pol(pol(q2,20,t-90),12,t),pol(pol(q2,20,t-90),12,t+180)],N,N)
b+=dot(M)+txt((440,296),'M',N,42)+txt(at(pol(o,490,t),40,t-90),'ε',OR,44)+txt(at(pol(T,490,t),36,t+90),'ζ',V,44)+halo(txt((95,130),'χάρακας','#7a5512',34))+txt((465,135),'γνώμονας',G,34)
open('public/diagrams/parallel-set-square.svg','w').write(H.format(h=560,t='Παράλληλη με χάρακα και γνώμονα',d='Ο γνώμονας ξεκινά από την ευθεία ε και γλιστρά κατά μήκος του ακίνητου χάρακα, ώσπου η πλευρά του να περάσει από το M. Εκεί σχεδιάζεται η ζ, παράλληλη στην ε.',b=b))
