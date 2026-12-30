src=open('/tmp/claude-0/s/230882255545/scratchpad/fig43.py').read(); exec(src[:src.index("O=(245,255)")])
def cur(c,r,a,b,col,w,dash=''):
    p,q=pol(c,r,a),pol(c,r,b); return f'<path d="M{p[0]} {p[1]}A{r} {r} 0 {1 if b-a>180 else 0} 0 {q[0]} {q[1]}" fill="none" stroke="{col}" stroke-width="{w}"{dash}/>'
def key(L,y,c,t,w=10): return f'<path d="M{L} {y}H{L+56}" stroke="{c}" stroke-width="{w}"/><text x="{L+76}" y="{y+11}" font-size="32" text-anchor="start" fill="{N}">{t}</text>'
O=(250,255); r=180; a,c=20,130
b=cur(O,r,c,360+a,G,8)+cur(O,r,a,c,OR,15)+cur(O,52,a,c,V,6)+seg(O,pol(O,r,a),N,6)+seg(O,pol(O,r,c),N,6)
b+=txt(at(O,88,75),'110°',V,32)+dot(O)+txt(at(O,40,255),'O',N,38)
for x,n in ((a,'A'),(c,'B'),(285,'K')): b+=dot(pol(O,r,x))+txt(at(O,r+36,x),n,N,38)
b+=key(505,120,V,'γωνία AOB: 110°',6)+key(505,215,OR,'μικρό τόξο AB: 110°',14)+key(505,310,G,'μεγάλο τόξο AKB:',9)+f'<text x="581" y="361" font-size="32" text-anchor="start" fill="{N}">360° − 110° = 250°</text>'
open('public/diagrams/central-angle-g7.svg','w').write(H.format(h=510,t='Επίκεντρη γωνία και τα δύο τόξα',d='Κύκλος με κέντρο O. Η κυρτή επίκεντρη γωνία AOB είναι 110 μοίρες. Το μικρό τόξο AB είναι 110 μοίρες και το μεγάλο τόξο AKB είναι 250 μοίρες.',b=b))
O=(250,255); a,c=15,80
b=ring(O,105,G,5)+ring(O,205,G,5)+seg(O,pol(O,205,a),N,5)+seg(O,pol(O,205,c),N,5)+cur(O,105,a,c,OR,14)+cur(O,205,a,c,OR,14)+cur(O,42,a,c,V,5)+txt(at(O,70,47.5),'65°',V,30)+dot(O)+txt(at(O,38,227),'O',N,38)
for R_,x,n,k in ((105,a,'A',-1),(105,c,'B',1),(205,a,'M',0),(205,c,'P',0)):
    p=pol(O,R_,x); b+=dot(p); q=at(O,R_+32,x) if k==0 else at(p,32,x-62) if k<0 else at(p,42,128); b+=halo(txt(q,n,N,34))
b+=f'<g font-size="32" text-anchor="start" fill="{N}">'+''.join(f'<text x="520" y="{y}">{t}</text>' for y,t in ((150,'Τόξο AB: 65°'),(200,'Τόξο MP: 65°'),(290,'Ίδιο μέτρο,'),(335,'διαφορετικό μήκος')))+'</g>'
open('public/diagrams/arcs-two-circles.svg','w').write(H.format(h=510,t='Ίδιο μέτρο, διαφορετικό μήκος',d='Δύο κύκλοι με το ίδιο κέντρο O. Η ίδια επίκεντρη γωνία των 65 μοιρών ορίζει το τόξο AB στον μικρό κύκλο και το τόξο MP στον μεγάλο. Τα δύο τόξα έχουν το ίδιο μέτρο, αλλά το MP είναι μακρύτερο.',b=b))
