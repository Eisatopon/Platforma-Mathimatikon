src=open('/tmp/claude-0/s/230882255545/scratchpad/fig46.py').read(); exec(src[:src.index("# The axis leans")])
poly=lambda ps,c,o=.15,dashed='':f'<path d="M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in ps)+f'Z" fill="{c}" fill-opacity="{o}" stroke="{c}" stroke-width="6" stroke-linejoin="round"{dashed}/>'
def ax(c,deg,r):
    t=math.radians(deg); return seg((c[0]-r*math.cos(t),c[1]+r*math.sin(t)),(c[0]+r*math.cos(t),c[1]-r*math.sin(t)),OR,5)
turn=lambda c,r,f,n:[(c[0]+r*math.cos(math.radians(f+360/n*i)),c[1]-r*math.sin(math.radians(f+360/n*i))) for i in range(n)]
b=''
def cap(x,y,l1,l2): return f'<g text-anchor="middle" fill="{N}"><text x="{x}" y="{y}" font-size="30">{l1}</text><text x="{x}" y="{y+40}" font-size="32" font-weight="700">{l2}</text></g>'
b+=poly([(225,60),(305,270),(145,270)],G)+seg((225,25),(225,305),OR,5)+cap(225,350,'δύο ίσες πλευρές','1 άξονας')
c=(675,195); b+=poly(turn(c,130,90,3),G)+''.join(ax(c,d,165) for d in (30,150))+seg((675,30),(675,300),OR,5)+cap(675,395,'τρεις ίσες πλευρές','3 άξονες')
c=(225,620); b+=poly([(85,540),(365,540),(365,700),(85,700)],G)+ax(c,0,180)+ax(c,90,120)+cap(225,790,'ορθογώνιο','2 άξονες')
c=(675,620); b+=poly([(585,530),(765,530),(765,710),(585,710)],G)+''.join(ax(c,d,r) for d,r in ((0,130),(90,130),(45,155),(135,155)))+cap(675,790,'τετράγωνο','4 άξονες')
b=b.replace('y="395"','y="350"').replace('y="435"','y="390"')
open('public/diagrams/shape-axes.svg','w').write(H_.format(h=850,t='Άξονες συμμετρίας γνωστών σχημάτων',d='Τρίγωνο με δύο ίσες πλευρές και έναν άξονα. Τρίγωνο με τρεις ίσες πλευρές και τρεις άξονες. Ορθογώνιο με δύο άξονες. Τετράγωνο με τέσσερις άξονες.',b=b))
# The rectangle ABCD and the image of B in the diagonal AC.
A,B,C,D=(250,430),(650,430),(650,200),(250,200)
def mir(p):
    dx,dy=C[0]-A[0],C[1]-A[1]; k=((p[0]-A[0])*dx+(p[1]-A[1])*dy)/(dx*dx+dy*dy); f=(A[0]+k*dx,A[1]+k*dy); return (2*f[0]-p[0],2*f[1]-p[1])
B2=mir(B); L=math.hypot(400,230); e=(400/L*60,-230/L*60)
dashed=' stroke-dasharray="14 10"'
b=poly([A,B,C,D],G)+poly([A,B2,C],V,.12,dashed)+seg((A[0]-e[0],A[1]-e[1]),(C[0]+e[0],C[1]+e[1]),OR,6)
for p in (A,B,C,D,B2): b+=dot(p)
ti=lambda p,t,c=N,z=36: txt((round(p[0]),round(p[1])+12),t,c,z)
b+=ti((238,474),'A')+ti((672,462),'B')+ti((688,214),'C')+ti((216,196),'D')+ti((B2[0]-14,B2[1]-34),'B′',V)+ti((C[0]+e[0]+24,C[1]+e[1]+18),'ε',OR)
open('public/diagrams/rectangle-diagonal.svg','w').write(H_.format(h=500,t='Η διαγώνιος δεν είναι άξονας του ορθογωνίου',d='Ορθογώνιο ABCD και η ευθεία ε που περνά από τις απέναντι κορυφές A και C. Το συμμετρικό B′ της κορυφής B πέφτει έξω από το ορθογώνιο και όχι στην κορυφή D.',b=b))
