src = open('/tmp/claude-0/s/296683783253/scratchpad/fig41.py').read(); exec(src[:src.index("o=(205,290)")])
def seg(p,q,c,w=7,d=''): return f'<path d="M{p[0]} {p[1]}L{q[0]} {q[1]}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"{d}/>'
D=' stroke-dasharray="14 12"'
b=''; t=8; H0=(190,370); A=pol(H0,235,t+90); K=pol(H0,150,t); L=pol(H0,-105,t)
b+=ln(H0,t,160,215,OR)+seg(A,K,'#7f93a6',5)+seg(A,L,'#7f93a6',5)+seg(A,H0,V,9)+sq(H0,t)+dot(A)+dot(H0)+dot(K)+dot(L)
b+=txt((A[0]-38,A[1]+6),'A',N,40)+txt(at(H0,48,t-90),'H',N,40)+txt(at(K,48,t-90),'K',N,40)+txt(at(L,48,t-90),'B',N,40)+txt(at(pol(H0,205,t),32,t+90),'ε',OR,42)+txt((215,56),'Απόσταση: το AH',N,34)
b+='<path d="M450 30V570" stroke="#cfdbe5" stroke-width="3"/>'
H1=(625,310); A=pol(H1,185,t+90); B=pol(H1,185,t-90); K=pol(H1,140,t)
b+=ln(H1,t,150,240,OR)+seg(A,H1,V,9)+seg(H1,B,V,6,D)+seg(A,K,G,7)+seg(K,B,G,6,D)+sq(H1,t)+dot(A)+dot(B)+dot(H1)+dot(K)
b+=txt((A[0]-38,A[1]+6),'A',N,40)+txt((B[0]-46,B[1]+20),'A΄',N,40)+txt((H1[0]-32,H1[1]+52),'H',N,40)+txt((K[0]+30,K[1]+50),'K',N,40)+txt(at(pol(H1,232,t),32,t+90),'ε',OR,42)+txt((675,56),'Διπλώνω πάνω στην ε',N,34)
open('public/diagrams/point-line-distance-g7.svg','w').write(H.format(h=600,t='Απόσταση σημείου από ευθεία',d='Αριστερά το AH είναι κάθετο στην ευθεία ε και είναι πιο σύντομο από τα AK και AB. Δεξιά, με δίπλωμα πάνω στην ε, το A πέφτει στο A΄. Το AA΄ είναι πιο σύντομο από τη διαδρομή AKA΄.',b=b))
b=''; t=7; E=(130,430); u=280; F=pol(E,u,t+90); m=pol(E,u/2,t+90)
b+=ln(E,t,70,720,OR)+ln(F,t,30,760,G)+f'<path d="M{pol(m,-50,t)[0]} {pol(m,-50,t)[1]}L{pol(m,740,t)[0]} {pol(m,740,t)[1]}" stroke="#7f93a6" stroke-width="5"{D}/>'
for x in (110,400):
    p,q=pol(E,x,t),pol(F,x,t); b+=seg(p,q,V,8)+sq(p,t)+sq(q,t-90)+dot(p)+dot(q)
    for k in (.25,.75):
        c=pol(p,u*k,t+90); b+=seg(pol(c,14,t),pol(c,-14,t),V,5)
P=pol(F,240,t); Q=pol(E,640,t); P=pol(F,520,t); b+=seg(P,Q,'#7f93a6',5)+dot(P)+dot(Q)
for (x,n1,n2) in ((110,'A','B'),(400,'K','M')): b+=txt(at(pol(F,x,t),36,t+90),n1,N,38)+txt(at(pol(E,x,t),44,t-90),n2,N,38)
b+=txt(at(P,36,t+90),'P',N,38)+txt(at(Q,44,t-90),'T',N,38)+txt(at(pol(F,725,t),34,t+90),'ε',G,42)+txt(at(pol(E,715,t),40,t-90),'ζ',OR,42)+halo(txt(at(pol(m,705,t),32,t+90),'μ',N,40))
open('public/diagrams/parallel-distance.svg','w').write(H.format(h=520,t='Απόσταση παράλληλων ευθειών',d='Τα κάθετα τμήματα AB και KM ανάμεσα στις παράλληλες ε και ζ είναι ίσα. Το πλάγιο τμήμα PT είναι μεγαλύτερο. Η διακεκομμένη μ είναι η μεσοπαράλληλη.',b=b))
