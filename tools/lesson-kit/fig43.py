src=open('/tmp/claude-0/s/230882255545/scratchpad/fig42.py').read(); exec(src[:src.index("b=''; t=8;")])
def ring(c,r,col,w=7,fill='none',d=''): return f'<circle cx="{c[0]}" cy="{c[1]}" r="{r}" fill="{fill}" stroke="{col}" stroke-width="{w}"{d}/>'
O=(245,255); r=185; b=ring(O,r,G)
A=pol(O,r,60); B,K=pol(O,r,165),pol(O,r,-15); M,E=pol(O,r,208),pol(O,r,318); m=pol(O,r,263)
b+=f'<path d="M{M[0]} {M[1]}A{r} {r} 0 0 0 {E[0]} {E[1]}" fill="none" stroke="{OR}" stroke-width="13" stroke-linecap="round"/>'
b+=seg(B,K,N,6)+seg(O,A,V,8)+seg(M,E,'#1d6fb8',7)
for p,a,n in ((A,60,'A'),(B,165,'B'),(K,-15,'K'),(M,208,'M'),(E,318,'N')): b+=dot(p)+txt(at(p,36,a),n,N,38)
b+=dot(O)+txt((O[0]-6,O[1]+50),'O',N,38)
L=500
for i,(c,t1) in enumerate(((V,'ακτίνα OA'),(N,'διάμετρος BK'),('#1d6fb8','χορδή MN'),(OR,'τόξο με άκρα M, N'))):
    y=118+i*95; b+=f'<path d="M{L} {y}H{L+56}" stroke="{c}" stroke-width="{13 if i==3 else 8}" stroke-linecap="round"/><text x="{L+78}" y="{y+11}" font-size="33" text-anchor="start" fill="{N}">{t1}</text>'
open('public/diagrams/circle-elements-g7.svg','w').write(H.format(h=510,t='Στοιχεία του κύκλου',d='Κύκλος με κέντρο O. Η ακτίνα OA, η διάμετρος BK, η χορδή MN που δεν περνά από το κέντρο και το μικρό τόξο με άκρα M και N.',b=b))
u=62; A=(330,290); B=(330+5*u,290); x=3.2*u; y=2.4*u; K=(A[0]+x,A[1]-y); M=(A[0]+x,A[1]+y)
b=ring(A,4*u,G)+ring(B,3*u,OR)+seg(A,B,N,5)
for p in (K,M): b+=seg(A,p,V,6)+seg(B,p,V,6)
b+=dot(A)+dot(B)+dot(K)+dot(M)+txt((A[0]-32,A[1]+12),'A',N,38)+txt((B[0]+34,B[1]+12),'B',N,38)+txt((K[0]+4,K[1]-42),'K',N,38)+txt((M[0]+4,M[1]+44+20),'M',N,38)
b+=halo(txt((A[0]+x/2-22,A[1]-y/2-12),'4',V,34))+halo(txt((B[0]-(5*u-x)/2+26,A[1]-y/2-10),'3',V,34))+halo(txt((A[0]+2.5*u,A[1]+42),'5',N,34))
open('public/diagrams/circle-two-distances.svg','w').write(H.format(h=580,t='Σημεία με δύο αποστάσεις',d='Κύκλος με κέντρο A και ακτίνα 4 cm και κύκλος με κέντρο B και ακτίνα 3 cm, με AB ίσο με 5 cm. Τα κοινά τους σημεία K και M απέχουν 4 cm από το A και 3 cm από το B.',b=b))
