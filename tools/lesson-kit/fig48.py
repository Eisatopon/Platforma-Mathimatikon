src=open('/tmp/claude-0/s/296683783253/scratchpad/fig46.py').read(); exec(src[:src.index("# The axis leans")])
ti=lambda p,t,c=N,z=36: txt((round(p[0]),round(p[1])+12),t,c,z)
dl=lambda p,q,c,w=5: f'<path d="M{p[0]:.1f} {p[1]:.1f}L{q[0]:.1f} {q[1]:.1f}" stroke="{c}" stroke-width="{w}" stroke-dasharray="12 10"/>'
def tick(p,q,n,c):
    L=math.dist(p,q); u=((q[0]-p[0])/L,(q[1]-p[1])/L); m=((p[0]+q[0])/2,(p[1]+q[1])/2); o=''
    for k in range(n):
        t=(k-(n-1)/2)*12; x,y=m[0]+u[0]*t,m[1]+u[1]*t; o+=f'<path d="M{x-u[1]*15:.1f} {y+u[0]*15:.1f}L{x+u[1]*15:.1f} {y-u[0]*15:.1f}" stroke="{c}" stroke-width="5"/>'
    return o
sqr=lambda p,s=24: f'<path d="M{p[0]} {p[1]-s}H{p[0]+s}V{p[1]}" fill="none" stroke="{N}" stroke-width="4"/>'
def cross(c,p,spread=13):
    r=math.dist(c,p); a=math.degrees(math.atan2(c[1]-p[1],p[0]-c[0])); q1,q2=pol(c,r,a-spread),pol(c,r,a+spread); return f'<path d="M{q1[0]} {q1[1]}A{r:.1f} {r:.1f} 0 0 0 {q2[0]} {q2[1]}" fill="none" stroke="{V}" stroke-width="5"/>'
out=lambda n,h,t,d,b: open(f'public/diagrams/{n}.svg','w').write(H_.format(h=h,t=t,d=d,b=b))
A,B,H0,M=(200,330),(700,330),(450,330),(450,100); P=(290,480); K=(450,480-150*160/410)
b=seg((450,40),(450,560),OR,6)+seg(A,B,N,6)+seg(M,A,G,5)+seg(M,B,G,5)+tick(M,A,2,G)+tick(M,B,2,G)+tick(A,H0,1,N)+tick(H0,B,1,N)+sqr(H0)+dl(P,A,V)+dl(P,B,V)
for p in (A,B,H0,M,P,K): b+=dot(p)
b+=ti((162,330),'A')+ti((738,330),'B')+ti((492,98),'M')+ti((422,358),'H')+ti((262,506),'P',V)+ti((484,452),'K',V)+ti((482,545),'ε',OR)
b+=ti((700,180),'MA = MB',G,34)+ti((690,500),'PA &lt; PB',V,34)
out('perpendicular-bisector-g7',600,'Η μεσοκάθετος του τμήματος AB','Οριζόντιο τμήμα AB και η κατακόρυφη ευθεία ε που είναι κάθετη σε αυτό στο μέσο του H. Το M είναι σημείο της ε και τα MA και MB είναι ίσα. Το P είναι από τη μεριά του A. Το PB κόβει την ε στο K και το PA είναι μικρότερο από το PB.',b)
A,B,K,L,m=(90,320),(370,320),(230,207),(230,433),(230,320)
b=seg((230,120),(230,520),OR,6)+seg(A,B,N,6)+''.join(cross(c,p) for c in (A,B) for p in (K,L))+sqr(m,20)+tick(A,m,1,N)+tick(m,B,1,N)
for p in (A,B,K,L): b+=dot(p)
b+=ti((60,320),'A')+ti((402,320),'B')+ti((276,190),'K')+ti((276,452),'L')+ti((230,64),'Μεσοκάθετος του AB',N,32)+'<path d="M450 30V540" stroke="#cfdbe5" stroke-width="3"/>'
M=(690,150); A,B,Nn=(550.4,320),(829.6,320),(690,433)
b+=seg((500,320),(880,320),G,6)+seg((690,115),(690,520),OR,6)+cross(M,A,10)+cross(M,B,10)+cross(A,Nn)+cross(B,Nn)+sqr((690,320),20)
for p in (M,A,B,Nn): b+=dot(p)
b+=ti((728,146),'M')+ti((524,356),'A')+ti((856,356),'B')+ti((736,452),'N')+ti((880,290),'ε',G)+ti((670,64),'Κάθετη από το M στην ε',N,32)
out('bisector-construction-g7',560,'Κατασκευές με χάρακα και διαβήτη','Αριστερά το τμήμα AB και τόξα με κέντρα τα A και B και ίδιο άνοιγμα, που τέμνονται στα K και L. Η ευθεία KL είναι η μεσοκάθετος. Δεξιά ένα τόξο με κέντρο M κόβει την ευθεία ε στα A και B. Δύο τόξα με κέντρα τα A και B τέμνονται στο N, κάτω από την ε. Η MN είναι κάθετη στην ε.',b)
U=60; g=lambda x,y:(150+x*U,40+(9-y)*U)
b=''.join(f'<path d="M{g(x,0)[0]} {g(x,0)[1]}V{g(x,9)[1]}" stroke="#d5e0e9" stroke-width="2"/>' for x in range(1,11))+''.join(f'<path d="M{g(0,y)[0]} {g(0,y)[1]}H{g(10,y)[0]}" stroke="#d5e0e9" stroke-width="2"/>' for y in range(1,10))
b+=seg(g(0,0),g(10.3,0),N,4)+seg(g(0,0),g(0,9.3),N,4)+''.join(ti((g(x,0)[0],g(x,0)[1]+26),str(x),N,26) for x in range(1,11))+''.join(ti((g(0,y)[0]-26,g(0,y)[1]-3),str(y),N,26) for y in range(1,10))+ti((g(0,0)[0]-22,g(0,0)[1]+24),'0',N,26)
A,B,M=g(2,1),g(8,1),g(5,6)
b+=dl(g(5,0.15),g(5,8.9),OR,6)+seg(g(0.2,8.4),g(10,3.5),G,8)+seg(A,B,N,6)+seg(M,A,V,5)+seg(M,B,V,5)+tick(M,A,2,V)+tick(M,B,2,V)+tick(A,g(5,1),1,N)+tick(g(5,1),B,1,N)+sqr(g(5,1),20)
for p in (A,B,M,g(1,8),g(9,4)): b+=dot(p)
b+=ti((A[0]-30,A[1]-22),'A')+ti((B[0]+30,B[1]-22),'B')+ti((M[0]+34,M[1]-30),'M',V)+ti((g(9.7,3.65)[0],g(9.7,3.65)[1]-34),'δ',G)
out('treasure-map-g7',650,'Ο χάρτης του θησαυρού','Ορθοκανονικό σύστημα με μονάδα 1 cm. Το A είναι στο (2, 1) και το B στο (8, 1). Η ευθεία δ περνά από τα (1, 8) και (9, 4). Η μεσοκάθετος του AB είναι η κατακόρυφη ευθεία από το (5, 1) και τέμνει τη δ στο M, στο (5, 6). Τα MA και MB είναι ίσα.',b)
