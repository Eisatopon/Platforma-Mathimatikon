src=open('/tmp/claude-0/s/230882255545/scratchpad/fig44.py').read(); exec(src[:src.index("O=(250,255); r=180")])
H_=H
def sq(p,dx,dy,s=16): return f'<path d="M{p[0]+dx*s} {p[1]}V{p[1]+dy*s}H{p[0]}" fill="none" stroke="{N}" stroke-width="4"/>'
r=92; b=''
for cx,d,t1,t2 in ((150,128,'OH > r','Εξωτερική'),(450,92,'OH = r','Εφαπτομένη'),(750,50,'OH &lt; r','Τέμνουσα')):
    O=(cx,140); H=(cx,140+d)
    b+=ring(O,r,G,6)+seg((cx-125,H[1]),(cx+125,H[1]),OR,6)+f'<path d="M{cx} 140V{H[1]}" stroke="{N}" stroke-width="4"/>'+sq(H,1,-1)
    if d<r:
        h=(r*r-d*d)**.5
        for x,n in ((cx-h,'A'),(cx+h,'B')): b+=dot((x,H[1]))+txt((x+(-34 if n=='A' else 34),H[1]-26),n,N,32)
    b+=dot(O)+txt((cx-26,130),'O',N,34)+dot(H)+txt((cx-(24 if d>=r else 0),H[1]+(33 if d!=r else 35)),'H',N,30)+txt((cx+112,H[1]+30),'ε',OR,34)+txt((cx,340),t1,N,34)+txt((cx,388),t2,OR,34)
open('public/diagrams/line-circle-g7.svg','w').write(H_.format(h=430,t='Οι τρεις θέσεις ευθείας και κύκλου',d='Τρεις ίσοι κύκλοι με κέντρο O και μια ευθεία ε. Αριστερά η απόσταση OH είναι μεγαλύτερη από την ακτίνα και δεν υπάρχει κοινό σημείο. Στη μέση είναι ίση με την ακτίνα και το H είναι το μόνο κοινό σημείο. Δεξιά είναι μικρότερη και τα κοινά σημεία είναι δύο, το A και το B.',b=b))
O=(330,230); A=(330,375); B=(330,85); K=(520,375)
b=ring(O,145,G,6)+seg((70,375),(640,375),OR,6)+seg((70,85),(640,85),OR,6)+seg(A,B,N,5)+f'<path d="M330 230L520 375" stroke="{V}" stroke-width="5" stroke-dasharray="12 10"/>'+sq(A,-1,-1,20)+sq(B,-1,1,20)
b+=dot(O)+dot(A)+dot(B)+dot(K)+txt((300,230),'O',N,38)+txt((330,418),'A',N,38)+txt((330,44),'B',N,38)+txt((520,418),'K',N,38)+txt((610,344),'ε',OR,36)+txt((610,124),'ζ',OR,36)
b+=f'<g font-size="32" text-anchor="start" fill="{N}">'+''.join(f'<text x="672" y="{y}">{t}</text>' for y,t in ((150,'OA ⊥ ε'),(200,'OB ⊥ ζ'),(250,'ε ∥ ζ'),(300,'OK > OA')))+'</g>'
open('public/diagrams/tangents-diameter.svg','w').write(H_.format(h=450,t='Εφαπτόμενες στα άκρα μιας διαμέτρου',d='Κύκλος με κέντρο O και διάμετρο AB. Η ευθεία ε εφάπτεται στο A και η ευθεία ζ εφάπτεται στο B. Είναι κάθετες στη διάμετρο, άρα παράλληλες. Το K είναι άλλο σημείο της ε και βρίσκεται έξω από τον κύκλο.',b=b))
